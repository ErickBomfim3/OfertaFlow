from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect, text

from app.database.connection import ligar_chaves_estrangeiras


def configuracao_do_alembic(url: str) -> Config:
    config = Config("alembic.ini")
    config.attributes["database_url"] = url
    config.attributes["configurar_logs"] = False
    return config


def test_upgrade_head_roda_num_banco_vazio(tmp_path):
    url = f"sqlite:///{tmp_path / 'teste.db'}"

    command.upgrade(configuracao_do_alembic(url), "head")

    assert "alembic_version" in inspect(create_engine(url)).get_table_names()


def test_chaves_estrangeiras_ficam_ligadas_no_sqlite(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'teste.db'}")
    ligar_chaves_estrangeiras(engine)

    with engine.connect() as conexao:
        assert conexao.execute(text("PRAGMA foreign_keys")).scalar() == 1


def test_sem_ligar_o_sqlite_deixa_chaves_estrangeiras_desligadas(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'teste.db'}")

    with engine.connect() as conexao:
        assert conexao.execute(text("PRAGMA foreign_keys")).scalar() == 0
