from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base
from app.models.comum import FONTES, agora_utc, valores_permitidos


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (
        UniqueConstraint("source", "external_product_id", name="uq_products_source_external_product_id"),
        CheckConstraint(valores_permitidos("source", FONTES), name="source"),
        CheckConstraint("length(trim(name)) > 0", name="name_nao_vazio"),
        CheckConstraint("original_url LIKE 'https://%'", name="original_url_https"),
        CheckConstraint("image_url IS NULL OR image_url LIKE 'https://%'", name="image_url_https"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    source: Mapped[str] = mapped_column(String(20))
    external_product_id: Mapped[str | None] = mapped_column(String(64))
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(String(500))
    category: Mapped[str | None] = mapped_column(String(80), index=True)
    seller_name: Mapped[str | None] = mapped_column(String(255))
    original_url: Mapped[str] = mapped_column(String(500))
    normalized_url: Mapped[str] = mapped_column(String(500), unique=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=agora_utc, onupdate=agora_utc)

    offers: Mapped[list["Offer"]] = relationship(back_populates="product")
