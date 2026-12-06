from datetime import UTC, datetime

import pytest
from sqlalchemy.exc import IntegrityError

from app.models import CollectionRun, Decision, Offer, Product, Publication


@pytest.fixture
def oferta(db) -> Offer:
    produto = Product(
        source="simulado",
        external_product_id="2365210",
        name="Fone TWS com estojo de carga",
        original_url="https://shopee.com.br/product/38291/2365210",
        normalized_url="shopee.com.br/product/38291/2365210",
    )
    oferta = Offer(product=produto, current_price_cents=6990, original_url=produto.original_url, source="simulado")
    db.add(oferta)
    db.commit()
    return oferta


def nova_publicacao(oferta: Offer, **campos) -> Publication:
    dados = {
        "offer": oferta,
        "sub_id": f"pub-{len(oferta.publications) + 1:06d}",
        "publication_text": "Fone TWS por R$ 69,90",
        "price_cents": 6990,
        "affiliate_url": "https://s.shopee.com.br/abc",
        "telegram_channel_id": "-1001874339201",
    }
    dados.update(campos)
    return Publication(**dados)


def gravar_e_esperar_erro(db, *objetos) -> None:
    db.add_all(objetos)
    with pytest.raises(IntegrityError):
        db.commit()
    db.rollback()


def test_historico_guarda_as_decisoes_em_ordem(db, oferta):
    db.add_all([
        Decision(offer=oferta, action="texto_editado"),
        Decision(offer=oferta, action="recusada", rejection_reason="Preço acima do histórico", note="Vi mais barato"),
        Decision(offer=oferta, action="recuperada"),
        Decision(offer=oferta, action="aprovada"),
    ])
    db.commit()

    assert [d.action for d in oferta.decisions] == ["texto_editado", "recusada", "recuperada", "aprovada"]
    assert oferta.decisions[1].rejection_reason == "Preço acima do histórico"
    assert all(d.created_at is not None for d in oferta.decisions)


def test_recusa_sem_motivo_e_permitida(db, oferta):
    db.add(Decision(offer=oferta, action="recusada"))
    db.commit()


@pytest.mark.parametrize("campos", [
    {"action": "apagada"},
    {"action": "recusada", "rejection_reason": "Motivo inventado"},
    {"action": "aprovada", "rejection_reason": "Produto duplicado"},
])
def test_decisao_invalida_e_recusada_pelo_banco(db, oferta, campos):
    gravar_e_esperar_erro(db, Decision(offer=oferta, **campos))


def test_decisao_de_oferta_inexistente_e_recusada(db):
    gravar_e_esperar_erro(db, Decision(offer_id=999, action="aprovada"))


def test_publicacao_comeca_enviando_na_tentativa_1(db, oferta):
    publicacao = nova_publicacao(oferta)
    db.add(publicacao)
    db.commit()

    assert publicacao.status == "enviando"
    assert publicacao.attempt == 1
    assert publicacao.telegram_message_id is None


def test_enviada_exige_confirmacao_do_telegram(db, oferta):
    gravar_e_esperar_erro(db, nova_publicacao(oferta, status="enviada"))
    gravar_e_esperar_erro(db, nova_publicacao(oferta, status="enviada", telegram_message_id=4807))

    publicacao = nova_publicacao(oferta, status="enviada", telegram_message_id=4807, published_at=datetime.now(UTC))
    db.add(publicacao)
    db.commit()


def test_so_uma_publicacao_enviada_por_oferta(db, oferta):
    agora = datetime.now(UTC)
    db.add_all([
        nova_publicacao(oferta, sub_id="pub-000001", status="falhou", error_message="403 Forbidden"),
        nova_publicacao(oferta, sub_id="pub-000002", status="falhou", error_message="429 Too Many Requests", attempt=2),
        nova_publicacao(oferta, sub_id="pub-000003", status="enviada", telegram_message_id=4807, published_at=agora,
                        attempt=3),
    ])
    db.commit()

    gravar_e_esperar_erro(db, nova_publicacao(oferta, sub_id="pub-000004", status="enviada",
                                              telegram_message_id=4808, published_at=agora))


def test_sub_id_nao_se_repete(db, oferta):
    db.add(nova_publicacao(oferta, sub_id="pub-000001"))
    db.commit()

    gravar_e_esperar_erro(db, nova_publicacao(oferta, sub_id="pub-000001"))


@pytest.mark.parametrize("campos", [
    {"sub_id": "  "},
    {"status": "talvez"},
    {"price_cents": 0},
    {"attempt": 0},
    {"affiliate_url": "http://s.shopee.com.br/abc"},
])
def test_publicacao_invalida_e_recusada_pelo_banco(db, oferta, campos):
    gravar_e_esperar_erro(db, nova_publicacao(oferta, **campos))


def test_oferta_aponta_para_a_coleta_que_a_encontrou(db, oferta):
    coleta = CollectionRun(source="simulado")
    oferta.collection_run = coleta
    db.commit()

    assert coleta.status == "rodando"
    assert coleta.products_found == 0
    assert coleta.started_at is not None
    assert oferta.collection_run_id == coleta.id


def test_oferta_cadastrada_a_mao_nao_precisa_de_coleta(oferta):
    assert oferta.collection_run_id is None


@pytest.mark.parametrize("campos", [
    {"status": "pausada"},
    {"products_found": -1},
    {"products_found": 1, "products_processed": 2},
])
def test_coleta_invalida_e_recusada_pelo_banco(db, campos):
    gravar_e_esperar_erro(db, CollectionRun(source="simulado", **campos))
