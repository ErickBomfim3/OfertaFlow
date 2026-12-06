import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from app.auth.limite import limite_de_login
from app.auth.senha import gerar_hash
from app.config import settings
from app.main import app

EMAIL_DE_TESTE = "dono@exemplo.com"
SENHA_DE_TESTE = "senha-de-teste-123"
HASH_DE_TESTE = gerar_hash(SENHA_DE_TESTE)


@pytest.fixture(autouse=True)
def senha_configurada(monkeypatch):
    monkeypatch.setattr(settings, "admin_email", EMAIL_DE_TESTE)
    monkeypatch.setattr(settings, "admin_password_hash", SecretStr(HASH_DE_TESTE))
    limite_de_login.limpar_tudo()
    yield
    limite_de_login.limpar_tudo()


@pytest.fixture
def client():
    return TestClient(app)
