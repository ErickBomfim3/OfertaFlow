import pytest
from sqlalchemy.exc import IntegrityError

from app.models import Offer, Product


def novo_produto(**campos) -> Product:
    dados = {
        "source": "simulado",
        "external_product_id": "2365210",
        "name": "Fone TWS com estojo de carga",
        "original_url": "https://shopee.com.br/product/38291/2365210",
        "normalized_url": "shopee.com.br/product/38291/2365210",
    }
    dados.update(campos)
    return Product(**dados)


def nova_oferta(produto: Product, **campos) -> Offer:
    dados = {
        "product": produto,
        "current_price_cents": 6990,
        "original_url": produto.original_url,
        "source": produto.source,
    }
    dados.update(campos)
    return Offer(**dados)


def gravar_e_esperar_erro(db, *objetos) -> None:
    db.add_all(objetos)
    with pytest.raises(IntegrityError):
        db.commit()
    db.rollback()


def test_cria_produto_e_oferta_com_valores_padrao(db):
    produto = novo_produto()
    oferta = nova_oferta(produto, previous_price_cents=11990)
    db.add(oferta)
    db.commit()

    assert oferta.id is not None
    assert oferta.product_id == produto.id
    assert oferta.status == "pendente"
    assert oferta.affiliate_status == "pendente"
    assert oferta.availability_status == "desconhecido"
    assert oferta.affiliate_url is None
    assert oferta.discount_percentage is None
    assert oferta.discovered_at is not None
    assert produto.created_at is not None
    assert produto.offers == [oferta]


def test_um_produto_pode_ter_varias_ofertas(db):
    produto = novo_produto()
    db.add_all([nova_oferta(produto, current_price_cents=8990), nova_oferta(produto, current_price_cents=5990)])
    db.commit()

    assert len(produto.offers) == 2


def test_mesmo_produto_da_mesma_fonte_e_recusado(db):
    db.add(novo_produto())
    db.commit()

    gravar_e_esperar_erro(db, novo_produto(normalized_url="outra-url"))


def test_mesmo_id_em_fontes_diferentes_e_permitido(db):
    db.add_all([novo_produto(), novo_produto(source="manual", normalized_url="outra-url")])
    db.commit()


def test_produtos_sem_id_externo_nao_contam_como_repetidos(db):
    db.add_all([
        novo_produto(source="manual", external_product_id=None, normalized_url="url-a"),
        novo_produto(source="manual", external_product_id=None, normalized_url="url-b"),
    ])
    db.commit()


def test_mesma_url_normalizada_e_recusada(db):
    db.add(novo_produto())
    db.commit()

    gravar_e_esperar_erro(db, novo_produto(external_product_id="outro-id"))


@pytest.mark.parametrize("campos", [
    {"source": "inventada"},
    {"name": "   "},
    {"original_url": "http://shopee.com.br/product/1/2"},
    {"image_url": "ftp://imagem.jpg"},
])
def test_produto_invalido_e_recusado_pelo_banco(db, campos):
    gravar_e_esperar_erro(db, novo_produto(**campos))


@pytest.mark.parametrize("campos", [
    {"current_price_cents": 0},
    {"current_price_cents": -100},
    {"previous_price_cents": 0},
    {"commission_cents": -1},
    {"status": "publicada_sem_aprovacao"},
    {"affiliate_status": "talvez"},
    {"availability_status": "sim"},
    {"source": "inventada"},
    {"original_url": "shopee.com.br/sem-https"},
])
def test_oferta_invalida_e_recusada_pelo_banco(db, campos):
    gravar_e_esperar_erro(db, nova_oferta(novo_produto(), **campos))


def test_link_de_afiliado_so_existe_depois_de_convertido(db):
    produto = novo_produto()
    gravar_e_esperar_erro(db, nova_oferta(produto, affiliate_url="https://s.shopee.com.br/abc"))

    oferta = nova_oferta(novo_produto(), affiliate_url="https://s.shopee.com.br/abc", affiliate_status="convertido")
    db.add(oferta)
    db.commit()

    assert oferta.affiliate_url == "https://s.shopee.com.br/abc"


def test_oferta_de_produto_inexistente_e_recusada(db):
    gravar_e_esperar_erro(db, Offer(product_id=999, current_price_cents=6990,
                                    original_url="https://shopee.com.br/x", source="simulado"))


def test_produto_com_ofertas_nao_pode_ser_apagado(db):
    produto = novo_produto()
    db.add(nova_oferta(produto))
    db.commit()

    db.delete(produto)
    with pytest.raises(IntegrityError):
        db.commit()
