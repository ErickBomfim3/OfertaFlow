from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

RAIZ_DO_PROJETO = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=RAIZ_DO_PROJETO / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Central de Ofertas"

    database_url: str = f"sqlite:///{(RAIZ_DO_PROJETO / 'backend' / 'central_de_ofertas.db').as_posix()}"

    admin_email: str = ""
    admin_password_hash: SecretStr = SecretStr("")
    session_secret: SecretStr = SecretStr("")
    session_max_age_horas: int = 12
    manter_conectado_dias: int = 30
    cookie_somente_https: bool = False

    shopee_app_id: str = ""
    shopee_secret: SecretStr = SecretStr("")
    shopee_api_url: str = ""

    telegram_bot_token: SecretStr = SecretStr("")
    telegram_channel_id: str = ""


settings = Settings()
