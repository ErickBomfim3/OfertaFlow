"""Conexão com o banco de dados (SQLite por enquanto).

Usamos o SQLAlchemy, que conversa com o banco por nós. Para trocar de
SQLite para PostgreSQL no futuro, basta mudar a DATABASE_URL no .env.
"""

from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings

# O "engine" é o ponto de contato com o banco: sabe onde ele está e como abrir conexões.
engine = create_engine(
    settings.database_url,
    # Necessário só no SQLite: deixa o FastAPI usar a conexão em mais de uma thread.
    connect_args={"check_same_thread": False},
)

# Fábrica de sessões. Cada sessão é uma "conversa" com o banco.
SessionLocal = sessionmaker(bind=engine, autoflush=False)


class Base(DeclarativeBase):
    """Classe base das tabelas. Os modelos da Fase 3 vão herdar dela."""


def get_db() -> Iterator[Session]:
    """Abre uma sessão para uma requisição e garante que ela seja fechada no fim."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
