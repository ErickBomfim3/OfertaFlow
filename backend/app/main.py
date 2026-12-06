import logging
import secrets

from fastapi import FastAPI
from starlette.middleware.sessions import SessionMiddleware

from app.api import auth
from app.config import settings

logger = logging.getLogger(__name__)

app = FastAPI(title=settings.app_name)

chave_da_sessao = settings.session_secret.get_secret_value()
if not chave_da_sessao:
    logger.warning("SESSION_SECRET não definido no .env; usando uma chave temporária.")
    chave_da_sessao = secrets.token_urlsafe(32)

app.add_middleware(
    SessionMiddleware,
    secret_key=chave_da_sessao,
    session_cookie="sessao_painel",
    max_age=settings.manter_conectado_dias * 24 * 60 * 60,
    same_site="lax",
    https_only=settings.cookie_somente_https,
)

app.include_router(auth.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
