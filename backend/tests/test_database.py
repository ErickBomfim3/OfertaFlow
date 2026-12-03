"""Testes da conexão com o banco de dados."""

from sqlalchemy import text

from app.database.connection import get_db


def test_banco_responde_a_uma_consulta_simples():
    # get_db() é um gerador: next() pega a sessão que ele entrega.
    db = next(get_db())
    try:
        resultado = db.execute(text("SELECT 1")).scalar()
    finally:
        db.close()

    assert resultado == 1
