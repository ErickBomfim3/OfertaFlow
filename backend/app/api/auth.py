"""Rotas de login do painel: entrar, sair e "estou logado?".

Quando o e-mail e a senha conferem, guardamos na sessão que a pessoa está
logada e até quando. A sessão é um cookie assinado com o SESSION_SECRET (veja
app/main.py): o navegador guarda o cookie e o devolve em cada pedido, e o
backend confere a assinatura. Se alguém alterar o cookie, a assinatura deixa
de bater e ele é ignorado.
"""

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
    # Marcado: o login dura MANTER_CONECTADO_DIAS. Desmarcado: SESSION_MAX_AGE_HORAS.
    manter_conectado: bool = False


class EstadoDoLogin(BaseModel):
    logado: bool


def _ip_de(request: Request) -> str:
    return request.client.host if request.client else "desconhecido"


def _email_confere(email_digitado: str) -> bool:
    """Compara sem diferenciar maiúsculas e ignorando espaços nas pontas.

    Se o .env não tiver ADMIN_EMAIL, nenhum e-mail confere.
    """
    email_do_env = settings.admin_email.strip().lower()
    return bool(email_do_env) and email_digitado.strip().lower() == email_do_env


@router.post("/login")
def login(dados: DadosDeLogin, request: Request) -> EstadoDoLogin:
    ip = _ip_de(request)

    # 1) Muitas tentativas erradas? Recusa sem nem conferir os dados.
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

    # 2) Confere e-mail e senha. A senha é conferida sempre, mesmo com o
    #    e-mail errado: assim a resposta demora o mesmo tempo nos dois casos
    #    e não dá para descobrir o e-mail pelo tempo de resposta.
    hash_guardado = settings.admin_password_hash.get_secret_value()
    senha_ok = verificar_senha(dados.senha, hash_guardado)
    if not (_email_confere(dados.email) and senha_ok):
        limite_de_login.registrar_falha(ip)
        # A mensagem não diz qual dos dois errou, de propósito.
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={
                "mensagem": "E-mail ou senha incorretos.",
                "tentativas_restantes": limite_de_login.tentativas_restantes(ip),
            },
        )

    # 3) Tudo certo: zera as falhas e começa uma sessão nova.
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
    # Esvaziar a sessão faz o backend mandar o navegador apagar o cookie.
    request.session.clear()
    return EstadoDoLogin(logado=False)


@router.get("/me")
def me(request: Request) -> EstadoDoLogin:
    """Diz se quem fez o pedido está logado. O frontend usa ao abrir o painel."""
    return EstadoDoLogin(logado=esta_logado(request))
