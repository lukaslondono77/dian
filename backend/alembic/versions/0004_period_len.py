from alembic import op
import sqlalchemy as sa

revision = "0004_period_len"
down_revision = "0003_pipeline_models"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column("ledger_entries", "period", type_=sa.String(length=7))


def downgrade() -> None:
    op.alter_column("ledger_entries", "period", type_=sa.String(length=6))


