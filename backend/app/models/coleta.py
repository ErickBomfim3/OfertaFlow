from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base
from app.models.comum import FONTES, agora_utc, valores_permitidos

STATUS_DA_COLETA = ("rodando", "concluida", "falhou")


class CollectionRun(Base):
    __tablename__ = "collection_runs"
    __table_args__ = (
        CheckConstraint(valores_permitidos("source", FONTES), name="source"),
        CheckConstraint(valores_permitidos("status", STATUS_DA_COLETA), name="status"),
        CheckConstraint("products_found >= 0", name="encontrados_nao_negativo"),
        CheckConstraint(
            "products_processed >= 0 AND products_processed <= products_found", name="processados_ate_encontrados"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    source: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(20), default="rodando")
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    products_found: Mapped[int] = mapped_column(default=0)
    products_processed: Mapped[int] = mapped_column(default=0)
    error_message: Mapped[str | None] = mapped_column(Text)
