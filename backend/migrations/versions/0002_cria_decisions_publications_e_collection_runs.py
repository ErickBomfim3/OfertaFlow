"""cria decisions, publications e collection_runs

Revision ID: 0002
Revises: 0001
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op


revision: str = '0002'
down_revision: str | None = '0001'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table('collection_runs',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('source', sa.String(length=20), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('finished_at', sa.DateTime(timezone=True), nullable=True),
    sa.Column('products_found', sa.Integer(), nullable=False),
    sa.Column('products_processed', sa.Integer(), nullable=False),
    sa.Column('error_message', sa.Text(), nullable=True),
    sa.CheckConstraint("source IN ('simulado', 'shopee', 'manual')", name=op.f('ck_collection_runs_source')),
    sa.CheckConstraint("status IN ('rodando', 'concluida', 'falhou')", name=op.f('ck_collection_runs_status')),
    sa.CheckConstraint('products_found >= 0', name=op.f('ck_collection_runs_encontrados_nao_negativo')),
    sa.CheckConstraint('products_processed >= 0 AND products_processed <= products_found', name=op.f('ck_collection_runs_processados_ate_encontrados')),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_collection_runs'))
    )
    op.create_table('decisions',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('offer_id', sa.Integer(), nullable=False),
    sa.Column('action', sa.String(length=20), nullable=False),
    sa.Column('rejection_reason', sa.String(length=50), nullable=True),
    sa.Column('note', sa.Text(), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.CheckConstraint("action IN ('aprovada', 'recusada', 'recuperada', 'texto_editado')", name=op.f('ck_decisions_action')),
    sa.CheckConstraint("rejection_reason IS NULL OR action = 'recusada'", name=op.f('ck_decisions_motivo_so_na_recusa')),
    sa.CheckConstraint("rejection_reason IS NULL OR rejection_reason IN ('Desconto pouco atrativo', 'Preço acima do histórico', 'Vendedor com baixa avaliação', 'Fora do público do canal', 'Produto duplicado')", name=op.f('ck_decisions_rejection_reason')),
    sa.ForeignKeyConstraint(['offer_id'], ['offers.id'], name=op.f('fk_decisions_offer_id_offers'), ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_decisions'))
    )
    with op.batch_alter_table('decisions', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_decisions_created_at'), ['created_at'], unique=False)
        batch_op.create_index(batch_op.f('ix_decisions_offer_id'), ['offer_id'], unique=False)

    op.create_table('publications',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('offer_id', sa.Integer(), nullable=False),
    sa.Column('status', sa.String(length=20), nullable=False),
    sa.Column('sub_id', sa.String(length=50), nullable=False),
    sa.Column('publication_text', sa.Text(), nullable=False),
    sa.Column('price_cents', sa.Integer(), nullable=False),
    sa.Column('affiliate_url', sa.String(length=500), nullable=False),
    sa.Column('telegram_channel_id', sa.String(length=64), nullable=False),
    sa.Column('telegram_message_id', sa.Integer(), nullable=True),
    sa.Column('attempt', sa.Integer(), nullable=False),
    sa.Column('error_message', sa.Text(), nullable=True),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('published_at', sa.DateTime(timezone=True), nullable=True),
    sa.CheckConstraint("affiliate_url LIKE 'https://%'", name=op.f('ck_publications_affiliate_url_https')),
    sa.CheckConstraint("status != 'enviada' OR (telegram_message_id IS NOT NULL AND published_at IS NOT NULL)", name=op.f('ck_publications_enviada_so_com_confirmacao')),
    sa.CheckConstraint("status IN ('enviando', 'enviada', 'falhou')", name=op.f('ck_publications_status')),
    sa.CheckConstraint('attempt >= 1', name=op.f('ck_publications_tentativa_a_partir_de_1')),
    sa.CheckConstraint('length(trim(sub_id)) > 0', name=op.f('ck_publications_sub_id_nao_vazio')),
    sa.CheckConstraint('price_cents > 0', name=op.f('ck_publications_preco_positivo')),
    sa.ForeignKeyConstraint(['offer_id'], ['offers.id'], name=op.f('fk_publications_offer_id_offers'), ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id', name=op.f('pk_publications')),
    sa.UniqueConstraint('sub_id', name=op.f('uq_publications_sub_id'))
    )
    with op.batch_alter_table('publications', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_publications_offer_id'), ['offer_id'], unique=False)
        batch_op.create_index('uq_publications_uma_enviada_por_oferta', ['offer_id'], unique=True, sqlite_where=sa.text("status = 'enviada'"), postgresql_where=sa.text("status = 'enviada'"))

    with op.batch_alter_table('offers', schema=None) as batch_op:
        batch_op.add_column(sa.Column('collection_run_id', sa.Integer(), nullable=True))
        batch_op.create_index(batch_op.f('ix_offers_collection_run_id'), ['collection_run_id'], unique=False)
        batch_op.create_foreign_key(batch_op.f('fk_offers_collection_run_id_collection_runs'), 'collection_runs', ['collection_run_id'], ['id'], ondelete='RESTRICT')



def downgrade() -> None:
    with op.batch_alter_table('offers', schema=None) as batch_op:
        batch_op.drop_constraint(batch_op.f('fk_offers_collection_run_id_collection_runs'), type_='foreignkey')
        batch_op.drop_index(batch_op.f('ix_offers_collection_run_id'))
        batch_op.drop_column('collection_run_id')

    with op.batch_alter_table('publications', schema=None) as batch_op:
        batch_op.drop_index('uq_publications_uma_enviada_por_oferta', sqlite_where=sa.text("status = 'enviada'"), postgresql_where=sa.text("status = 'enviada'"))
        batch_op.drop_index(batch_op.f('ix_publications_offer_id'))

    op.drop_table('publications')
    with op.batch_alter_table('decisions', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_decisions_offer_id'))
        batch_op.drop_index(batch_op.f('ix_decisions_created_at'))

    op.drop_table('decisions')
    op.drop_table('collection_runs')
