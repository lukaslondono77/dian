from alembic import op

revision = "0002_indexes"
down_revision = "0001_init"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_index("ix_ledger_org_date", "ledger_entries", ["org_id", "date"], unique=False)
    op.create_index("ix_ledger_org_account", "ledger_entries", ["org_id", "account_code"], unique=False)
    op.create_index("ix_ledger_org_nit", "ledger_entries", ["org_id", "tercero_nit"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_ledger_org_nit", table_name="ledger_entries")
    op.drop_index("ix_ledger_org_account", table_name="ledger_entries")
    op.drop_index("ix_ledger_org_date", table_name="ledger_entries")


