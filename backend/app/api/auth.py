import time

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel

from app.auth.dependencias import esta_logado
from app.auth.limite import limite_de_login
from app.auth.senha import verificar_senha
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["login"])


class DadosDeLogin(BaseModel):
    email: str
    senha: str
    manter_conectado: bool = False


class EstadoDoLogin(BaseModel):
    logado: bool


def _ip_de(request: Request) -> str:
    return request.client.host if request.client else "desconhecido"


def _email_confere(email_digitado: str) -> bool:
    email_do_env = settings.admin_email.strip().lower()
    return bool(email_do_env) and email_digitado.strip().lower() == email_do_env


@router.post("/login")
def login(dados: DadosDeLogin, request: Request) -> EstadoDoLogin:
    ip = _ip_de(request)

    if limite_de_login.esta_bloqueado(ip):
        espera = limite_de_login.segundos_ate_liberar(ip)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={
                "mensagem": f"Muitas tentativas erradas. Tente de novo em {espera // 60 + 1} minuto(s).",
                "tentativas_restantes": 0,
            },
            headers={"Retry-After": str(espera)},
        )

    hash_guardado = settings.admin_password_hash.get_secret_value()
    senha_ok = verificar_senha(dados.senha, hash_guardado)
    if not (_email_confere(dados.email) and senha_ok):
        limite_de_login.registrar_falha(ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "mensagem": "E-mail ou senha incorretos.",
                "tentativas_restantes": limite_de_login.tentativas_restantes(ip),
            },
        )

    limite_de_login.limpar(ip)
    duracao = (
        settings.manter_conectado_dias * 24 * 60 * 60
        if dados.manter_conectado
        else settings.session_max_age_horas * 60 * 60
    )
    request.session.clear()
    request.session["logado"] = True
    request.session["expira_em"] = int(time.time()) + duracao
    return EstadoDoLogin(logado=True)


@router.post("/logout")
def logout(request: Request) -> EstadoDoLogin:
    request.session.clear()
    return EstadoDoLogin(logado=False)


@router.get("/me")
def me(request: Request) -> EstadoDoLogin:
    return EstadoDoLogin(logado=esta_logado(request))
