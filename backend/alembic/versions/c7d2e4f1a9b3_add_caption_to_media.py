"""add caption to media

Revision ID: c7d2e4f1a9b3
Revises: f3a9e1c72b84
Create Date: 2026-03-31 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'c7d2e4f1a9b3'
down_revision: Union[str, Sequence[str], None] = 'f3a9e1c72b84'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('media', sa.Column('caption', sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column('media', 'caption')
