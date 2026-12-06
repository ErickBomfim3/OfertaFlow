from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base
from app.models.comum import agora_utc, valores_permitidos

STATUS_DA_PUBLICACAO = ("enviando", "enviada", "falhou")


class Publication(Base):
    __tablename__ = "publications"
    __table_args__ = (
        CheckConstraint(valores_permitidos("status", STATUS_DA_PUBLICACAO), name="status"),
        CheckConstraint(
            "status != 'enviada' OR (telegram_message_id IS NOT NULL AND published_at IS NOT NULL)",
            name="enviada_so_com_confirmacao",
        ),
        CheckConstraint("price_cents > 0", name="preco_positivo"),
        CheckConstraint("attempt >= 1", name="tentativa_a_partir_de_1"),
        CheckConstraint("affiliate_url LIKE 'https://%'", name="affiliate_url_https"),
        CheckConstraint("length(trim(sub_id)) > 0", name="sub_id_nao_vazio"),
        Index(
            "uq_publications_uma_enviada_por_oferta",
            "offer_id",
            unique=True,
            sqlite_where=text("status = 'enviada'"),
            postgresql_where=text("status = 'enviada'"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    offer_id: Mapped[int] = mapped_column(ForeignKey("offers.id", ondelete="RESTRICT"), index=True)
    status: Mapped[str] = mapped_column(String(20), default="enviando")
    sub_id: Mapped[str] = mapped_column(String(50), unique=True)
    publication_text: Mapped[str] = mapped_column(Text)
    price_cents: Mapped[int]
    affiliate_url: Mapped[str] = mapped_column(String(500))
    telegram_channel_id: Mapped[str] = mapped_column(String(64))
    telegram_message_id: Mapped[int | None]
    attempt: Mapped[int] = mapped_column(default=1)
    error_message: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    offer: Mapped["Offer"] = relationship(back_populates="publications")
