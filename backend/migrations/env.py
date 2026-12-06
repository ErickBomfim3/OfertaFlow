from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine

from app.config import settings
from app.database.connection import ligar_chaves_estrangeiras
from app.models import Base

config = context.config

if config.config_file_name is not None and config.attributes.get("configurar_logs", True):
    fileConfig(config.config_file_name)

URL_DO_BANCO = config.attributes.get("database_url", settings.database_url)


def rodar_sem_conexao() -> None:
    context.configure(
        url=URL_DO_BANCO,
        target_metadata=Base.metadata,
        literal_binds=True,
        render_as_batch=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def rodar_com_conexao() -> None:
    engine = create_engine(URL_DO_BANCO)
    ligar_chaves_estrangeiras(engine)
    with engine.connect() as conexao:
        context.configure(
            connection=conexao,
            target_metadata=Base.metadata,
            render_as_batch=True,
        )
        with context.begin_transaction():
            context.run_migrations()
    engine.dispose()


if context.is_offline_mode():
    rodar_sem_conexao()
else:
    rodar_com_conexao()
