from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base
from app.models.comum import agora_utc, valores_permitidos

ACOES = ("aprovada", "recusada", "recuperada", "texto_editado")
MOTIVOS_DE_RECUSA = (
    "Desconto pouco atrativo",
    "Preço acima do histórico",
    "Vendedor com baixa avaliação",
    "Fora do público do canal",
    "Produto duplicado",
)


class Decision(Base):
    __tablename__ = "decisions"
    __table_args__ = (
        CheckConstraint(valores_permitidos("action", ACOES), name="action"),
        CheckConstraint(
            f"rejection_reason IS NULL OR {valores_permitidos('rejection_reason', MOTIVOS_DE_RECUSA)}",
            name="rejection_reason",
        ),
        CheckConstraint("rejection_reason IS NULL OR action = 'recusada'", name="motivo_so_na_recusa"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    offer_id: Mapped[int] = mapped_column(ForeignKey("offers.id", ondelete="RESTRICT"), index=True)
    action: Mapped[str] = mapped_column(String(20))
    rejection_reason: Mapped[str | None] = mapped_column(String(50))
    note: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc, index=True)

    offer: Mapped["Offer"] = relationship(back_populates="decisions")
