"""Testes das rotas de login: /api/auth/login, /logout e /me."""

import time

from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.auth.limite import MAX_TENTATIVAS
from app.config import settings
from app.main import app
from tests.conftest import EMAIL_DE_TESTE, SENHA_DE_TESTE


def entrar(client, email=EMAIL_DE_TESTE, senha=SENHA_DE_TESTE, manter_conectado=False):
    return client.post(
        "/api/auth/login",
        json={"email": email, "senha": senha, "manter_conectado": manter_conectado},
    )


def test_sem_login_me_diz_que_nao_esta_logado(client):
    resposta = client.get("/api/auth/me")

    assert resposta.status_code == 200
    assert resposta.json() == {"logado": False}


def test_email_e_senha_certos_fazem_login(client):
    resposta = entrar(client)

    assert resposta.status_code == 200
    assert resposta.json() == {"logado": True}
    assert client.get("/api/auth/me").json() == {"logado": True}


def test_email_ignora_maiusculas_e_espacos(client):
    assert entrar(client, email="  Dono@Exemplo.COM ").status_code == 200


def test_senha_errada_e_recusada_com_tentativas_restantes(client):
    resposta = entrar(client, senha="senha-errada")

    assert resposta.status_code == 401
    assert resposta.json()["detail"] == {
        "mensagem": "E-mail ou senha incorretos.",
        "tentativas_restantes": MAX_TENTATIVAS - 1,
    }
    assert client.get("/api/auth/me").json() == {"logado": False}


def test_email_errado_e_recusado_com_a_mesma_mensagem(client):
    errado_email = entrar(client, email="outro@exemplo.com")
    errada_senha = entrar(client, senha="senha-errada")

    assert errado_email.status_code == 401
    # A mensagem não revela qual dos dois estava errado.
    assert errado_email.json()["detail"]["mensagem"] == errada_senha.json()["detail"]["mensagem"]


def test_cookie_de_sessao_e_httponly_e_samesite(client):
    resposta = entrar(client)
    cookie = resposta.headers["set-cookie"].lower()

    assert cookie.startswith("sessao_painel=")
    assert "httponly" in cookie  # o JavaScript da página não consegue ler
    assert "samesite=lax" in cookie


def test_cookie_nao_contem_a_senha(client):
    resposta = entrar(client)

    assert SENHA_DE_TESTE not in resposta.headers["set-cookie"]


def test_logout_encerra_a_sessao(client):
    entrar(client)

    resposta = client.post("/api/auth/logout")

    assert resposta.status_code == 200
    assert client.get("/api/auth/me").json() == {"logado": False}


def test_cookie_alterado_e_ignorado(client):
    entrar(client)
    valor = client.cookies.get("sessao_painel")
    # Simula alguém mexendo no cookie: troca o primeiro caractere, que faz
    # parte dos dados assinados. Um navegador novo recebe só o cookie alterado.
    alterado = ("f" if valor[0] != "f" else "g") + valor[1:]
    outro = TestClient(app, cookies={"sessao_painel": alterado})
    sem_mexer = TestClient(app, cookies={"sessao_painel": valor})

    assert sem_mexer.get("/api/auth/me").json() == {"logado": True}
    assert outro.get("/api/auth/me").json() == {"logado": False}


def test_login_expira_depois_do_prazo(client, monkeypatch):
    entrar(client)
    assert client.get("/api/auth/me").json() == {"logado": True}

    # Avança o relógio 12 horas e 1 segundo, em vez de esperar de verdade.
    agora = time.time()
    monkeypatch.setattr(time, "time", lambda: agora + 12 * 60 * 60 + 1)

    assert client.get("/api/auth/me").json() == {"logado": False}


def test_manter_conectado_dura_mais(client, monkeypatch):
    entrar(client, manter_conectado=True)

    agora = time.time()
    monkeypatch.setattr(time, "time", lambda: agora + 13 * 60 * 60)  # 13 horas depois
    assert client.get("/api/auth/me").json() == {"logado": True}

    monkeypatch.setattr(time, "time", lambda: agora + 31 * 24 * 60 * 60)  # 31 dias depois
    assert client.get("/api/auth/me").json() == {"logado": False}


def test_sem_email_ou_hash_no_env_ninguem_entra(client, monkeypatch):
    monkeypatch.setattr(settings, "admin_email", "")
    assert entrar(client).status_code == 401
    assert entrar(client, email="").status_code == 401

    monkeypatch.setattr(settings, "admin_email", EMAIL_DE_TESTE)
    monkeypatch.setattr(settings, "admin_password_hash", SecretStr(""))
    assert entrar(client).status_code == 401


def test_muitas_tentativas_erradas_bloqueiam_o_login(client):
    for _ in range(MAX_TENTATIVAS):
        assert entrar(client, senha="senha-errada").status_code == 401

    # Bloqueado: nem a senha certa entra agora.
    resposta = entrar(client)

    assert resposta.status_code == 429
    assert resposta.json()["detail"]["tentativas_restantes"] == 0
    assert int(resposta.headers["retry-after"]) > 0
    assert client.get("/api/auth/me").json() == {"logado": False}


def test_login_certo_zera_as_tentativas_erradas(client):
    for _ in range(MAX_TENTATIVAS - 1):
        entrar(client, senha="senha-errada")

    assert entrar(client).status_code == 200

    # A contagem recomeçou: mais uma senha errada não bloqueia.
    assert entrar(client, senha="senha-errada").status_code == 401
    assert entrar(client).status_code == 200


def test_login_sem_campos_e_invalido(client):
    assert client.post("/api/auth/login", json={}).status_code == 422
    assert client.post("/api/auth/login", json={"senha": SENHA_DE_TESTE}).status_code == 422
