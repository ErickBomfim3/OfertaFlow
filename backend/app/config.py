"""Configurações da aplicação.

Os valores vêm de variáveis de ambiente ou do arquivo .env na raiz do
projeto. Assim nenhuma senha ou token fica escrito no código.
"""

from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

# Pasta raiz do projeto (dois níveis acima de backend/app/).
RAIZ_DO_PROJETO = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=RAIZ_DO_PROJETO / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Geral
    app_name: str = "Central de Ofertas"

    # Banco de dados (usado a partir da etapa 1.5)
    database_url: str = "sqlite:///./central_de_ofertas.db"

    # Shopee (preenchidos quando o acesso à API for liberado)
    shopee_app_id: str = ""
    shopee_secret: SecretStr = SecretStr("")
    shopee_api_url: str = ""

    # Telegram (preenchidos na fase do Telegram)
    telegram_bot_token: SecretStr = SecretStr("")
    telegram_channel_id: str = ""


settings = Settings()
