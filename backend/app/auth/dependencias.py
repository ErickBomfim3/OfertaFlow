import time

from fastapi import HTTPException, Request, status


def esta_logado(request: Request) -> bool:
    expira_em = request.session.get("expira_em")
    return (
        request.session.get("logado") is True
        and isinstance(expira_em, int)
        and time.time() < expira_em
    )


def exigir_login(request: Request) -> None:
    if not esta_logado(request):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Faça login para continuar.",
        )
