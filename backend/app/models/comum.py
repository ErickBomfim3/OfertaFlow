from datetime import UTC, datetime

FONTES = ("simulado", "shopee", "manual")


def agora_utc() -> datetime:
    return datetime.now(UTC)


def valores_permitidos(coluna: str, valores: tuple[str, ...]) -> str:
    lista = ", ".join(f"'{valor}'" for valor in valores)
    return f"{coluna} IN ({lista})"
