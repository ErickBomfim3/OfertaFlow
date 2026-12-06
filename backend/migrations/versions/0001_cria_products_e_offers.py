"""cria products e offers

Revision ID: 0001
Revises: 
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = '0001'
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table('products',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('source', sa.String(length=20), nullable=False),
    sa.Column('external_product_id', sa.String(length=64), nullable=True),
    sa.Column('name', sa.String(length=255), nullable=False),
    sa.Column('description', sa.Text(), nullable=True),
    sa.Column('image_url', sa.String(length=500), nullable=True),
    sa.Column('category', sa.String(length=80), nullable=True),
    sa.Column('seller_name', sa.String(length=255), nullable=True),
    sa.Column('original_url', sa.String(length=500), nullable=False),
    sa.Column('normalized_url', sa.String(length=500), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
    sa.CheckConstraint("image_url IS NULL OR image_url LIKE 'https://%'", name=op.f('ck_products_image_url_https')),
    sa.CheckConstraint("original_url LIKE 'https://%'", name=op.f('ck_products_original_url_https')),
    sa.CheckConstraint("source IN ('simulado', 'shopee', 'manual')", name=op.f('ck_products_source')),
    sa.CheckConstraint('length(trim(name)) > 0', name=op.f('ck_products_name_nao_vazio')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_products')),
    sa.UniqueConstraint('normalized_url', name=op.f('uq_products_normalized_url')),
    sa.UniqueConstraint('source', 'external_product_id', name='uq_products_source_external_product_id')
    )
    with op.batch_alter_table('products', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_products_category'), ['category'], unique=False)

    op.create_table('offers',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('product_id', sa.Integer(), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('current_price_cents', sa.Integer(), nullable=False),
    sa.Column('previous_price_cents', sa.Integer(), nullable=True),
    sa.Column('discount_percentage', sa.Numeric(precision=5, scale=2, asdecimal=False), nullable=True),
    sa.Column('commission_cents', sa.Integer(), nullable=True),
    sa.Column('affiliate_url', sa.String(length=500), nullable=True),
    sa.Column('affiliate_status', sa.String(length=20), nullable=False),
    sa.Column('original_url', sa.String(length=500), nullable=False),
    sa.Column('source', sa.String(length=20), nullable=False),
    sa.Column('message_original', sa.Text(), nullable=True),
    sa.Column('message_text', sa.Text(), nullable=True),
    sa.Column('availability_status', sa.String(length=20), nullable=False),
    sa.Column('discovered_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('last_checked_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
    sa.CheckConstraint("affiliate_status IN ('pendente', 'convertido', 'falhou')", name=op.f('ck_offers_affiliate_status')),
    sa.CheckConstraint("affiliate_url IS NULL OR affiliate_status = 'convertido'", name=op.f('ck_offers_link_so_se_convertido')),
    sa.CheckConstraint("availability_status IN ('disponivel', 'esgotado', 'desconhecido')", name=op.f('ck_offers_availability_status')),
    sa.CheckConstraint("original_url LIKE 'https://%'", name=op.f('ck_offers_original_url_https')),
    sa.CheckConstraint("source IN ('simulado', 'shopee', 'manual')", name=op.f('ck_offers_source')),
    sa.CheckConstraint("status IN ('pendente', 'aprovada', 'publicada', 'recusada')", name=op.f('ck_offers_status')),
    sa.CheckConstraint('commission_cents IS NULL OR commission_cents >= 0', name=op.f('ck_offers_comissao_nao_negativa')),
    sa.CheckConstraint('current_price_cents > 0', name=op.f('ck_offers_preco_atual_positivo')),
    sa.CheckConstraint('previous_price_cents IS NULL OR previous_price_cents > 0', name=op.f('ck_offers_preco_anterior_positivo')),
    sa.ForeignKeyConstraint(['product_id'], ['products.id'], name=op.f('fk_offers_product_id_products'), ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_offers'))
    )
    with op.batch_alter_table('offers', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_offers_discount_percentage'), ['discount_percentage'], unique=False)
        batch_op.create_index(batch_op.f('ix_offers_discovered_at'), ['discovered_at'], unique=False)
        batch_op.create_index(batch_op.f('ix_offers_product_id'), ['product_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_offers_status'), ['status'], unique=False)


def downgrade() -> None:
    with op.batch_alter_table('offers', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_offers_status'))
        batch_op.drop_index(batch_op.f('ix_offers_product_id'))
        batch_op.drop_index(batch_op.f('ix_offers_discovered_at'))
        batch_op.drop_index(batch_op.f('ix_offers_discount_percentage'))

    op.drop_table('offers')
    with op.batch_alter_table('products', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_products_category'))

    op.drop_table('products')
