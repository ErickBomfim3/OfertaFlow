"""Ponto de entrada do backend da Central de Ofertas.

Aqui criamos a aplicação FastAPI. Por enquanto ela só tem a rota /health,
que serve para confirmar que o servidor está no ar.
"""

from fastapi import FastAPI

app = FastAPI(title="Central de Ofertas")


@app.get("/health")
def health() -> dict[str, str]:
    """Responde se o servidor está funcionando."""
    return {"status": "ok"}
