from alembic import op
import sqlalchemy as sa

revision = "0003_pipeline_models"
down_revision = "0002_indexes"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "upload_batches",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("org_id", sa.BigInteger(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("created_by", sa.BigInteger(), sa.ForeignKey("users.id", ondelete="SET NULL")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.add_column("uploads", sa.Column("batch_id", sa.BigInteger(), sa.ForeignKey("upload_batches.id", ondelete="SET NULL")))
    op.add_column("compliance_files", sa.Column("meta_json", sa.Text(), nullable=True))
    op.create_table(
        "report_files",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("org_id", sa.BigInteger(), sa.ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("upload_id", sa.BigInteger(), sa.ForeignKey("uploads.id", ondelete="SET NULL")),
        sa.Column("report_type", sa.String(length=32), nullable=False),
        sa.Column("storage_key", sa.String(length=512), nullable=False),
        sa.Column("bytes", sa.BigInteger(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("report_files")
    op.drop_column("compliance_files", "meta_json")
    op.drop_column("uploads", "batch_id")
    op.drop_table("upload_batches")


