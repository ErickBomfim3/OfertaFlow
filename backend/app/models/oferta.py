from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base
from app.models.comum import FONTES, agora_utc, valores_permitidos
from app.models.coleta import CollectionRun
from app.models.decisao import Decision
from app.models.produto import Product
from app.models.publicacao import Publication

STATUS_DA_OFERTA = ("pendente", "aprovada", "publicada", "recusada")
STATUS_DO_LINK_DE_AFILIADO = ("pendente", "convertido", "falhou")
DISPONIBILIDADES = ("disponivel", "esgotado", "desconhecido")


class Offer(Base):
    __tablename__ = "offers"
    __table_args__ = (
        CheckConstraint(valores_permitidos("status", STATUS_DA_OFERTA), name="status"),
        CheckConstraint(
            valores_permitidos("affiliate_status", STATUS_DO_LINK_DE_AFILIADO), name="affiliate_status"
        ),
        CheckConstraint(
            valores_permitidos("availability_status", DISPONIBILIDADES), name="availability_status"
        ),
        CheckConstraint(valores_permitidos("source", FONTES), name="source"),
        CheckConstraint("current_price_cents > 0", name="preco_atual_positivo"),
        CheckConstraint(
            "previous_price_cents IS NULL OR previous_price_cents > 0", name="preco_anterior_positivo"
        ),
        CheckConstraint("commission_cents IS NULL OR commission_cents >= 0", name="comissao_nao_negativa"),
        CheckConstraint(
            "affiliate_url IS NULL OR affiliate_status = 'convertido'", name="link_so_se_convertido"
        ),
        CheckConstraint("original_url LIKE 'https://%'", name="original_url_https"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id", ondelete="RESTRICT"), index=True)
    collection_run_id: Mapped[int | None] = mapped_column(
        ForeignKey("collection_runs.id", ondelete="RESTRICT"), index=True
    )
    status: Mapped[str] = mapped_column(String(20), default="pendente", index=True)
    current_price_cents: Mapped[int]
    previous_price_cents: Mapped[int | None]
    discount_percentage: Mapped[float | None] = mapped_column(Numeric(5, 2, asdecimal=False), index=True)
    commission_cents: Mapped[int | None]
    affiliate_url: Mapped[str | None] = mapped_column(String(500))
    affiliate_status: Mapped[str] = mapped_column(String(20), default="pendente")
    original_url: Mapped[str] = mapped_column(String(500))
    source: Mapped[str] = mapped_column(String(20))
    message_original: Mapped[str | None] = mapped_column(Text)
    message_text: Mapped[str | None] = mapped_column(Text)
    availability_status: Mapped[str] = mapped_column(String(20), default="desconhecido")
    discovered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc, index=True)
    last_checked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc, onupdate=agora_utc)

    product: Mapped[Product] = relationship(back_populates="offers")
    collection_run: Mapped[CollectionRun | None] = relationship()
    decisions: Mapped[list[Decision]] = relationship(back_populates="offer", order_by=Decision.id)
    publications: Mapped[list[Publication]] = relationship(back_populates="offer", order_by=Publication.id)
