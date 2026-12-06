from alembic import command
from sqlalchemy import create_engine, inspect, text

from app.database.connection import ligar_chaves_estrangeiras
from tests.conftest import configuracao_do_alembic


def test_upgrade_head_roda_num_banco_vazio(tmp_path):
    url = f"sqlite:///{tmp_path / 'teste.db'}"

    command.upgrade(configuracao_do_alembic(url), "head")

    assert {"alembic_version", "products", "offers", "decisions", "publications", "collection_runs"} <= set(inspect(create_engine(url)).get_table_names())


def test_downgrade_desfaz_tudo(tmp_path):
    url = f"sqlite:///{tmp_path / 'teste.db'}"
    config = configuracao_do_alembic(url)

    command.upgrade(config, "head")
    command.downgrade(config, "base")

    assert set(inspect(create_engine(url)).get_table_names()) == {"alembic_version"}


def test_modelos_e_migracoes_estao_iguais(tmp_path):
    config = configuracao_do_alembic(f"sqlite:///{tmp_path / 'teste.db'}")
    command.upgrade(config, "head")

    command.check(config)


def test_chaves_estrangeiras_ficam_ligadas_no_sqlite(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'teste.db'}")
    ligar_chaves_estrangeiras(engine)

    with engine.connect() as conexao:
        assert conexao.execute(text("PRAGMA foreign_keys")).scalar() == 1


def test_sem_ligar_o_sqlite_deixa_chaves_estrangeiras_desligadas(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'teste.db'}")

    with engine.connect() as conexao:
        assert conexao.execute(text("PRAGMA foreign_keys")).scalar() == 0
