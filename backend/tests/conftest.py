import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from pydantic import SecretStr
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.auth.limite import limite_de_login
from app.auth.senha import gerar_hash
from app.config import settings
from app.database.connection import ligar_chaves_estrangeiras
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


def configuracao_do_alembic(url: str) -> Config:
    config = Config("alembic.ini")
    config.attributes["database_url"] = url
    config.attributes["configurar_logs"] = False
    return config


@pytest.fixture
def db(tmp_path):
    url = f"sqlite:///{tmp_path / 'teste.db'}"
    command.upgrade(configuracao_do_alembic(url), "head")

    engine = create_engine(url)
    ligar_chaves_estrangeiras(engine)
    sessao = sessionmaker(bind=engine, autoflush=False)()
    yield sessao
    sessao.close()
    engine.dispose()
