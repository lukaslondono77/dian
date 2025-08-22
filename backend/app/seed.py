from __future__ import annotations

from sqlalchemy.orm import Session

from app.common.settings import settings
from app.db import SessionLocal
from app.models import Organization, User, Account
from app.auth.security import hash_password
from app.parsers.csv_generic import parse_ledger_csv
from app.normalization.loader import load_ledger_entries


def seed() -> None:
    db: Session = SessionLocal()
    try:
        org = db.query(Organization).filter(Organization.nit == settings.demo_org_nit).first()
        if not org:
            org = Organization(name=settings.demo_org_name, nit=settings.demo_org_nit)
            db.add(org)
            db.flush()

        admin = db.query(User).filter(User.email == settings.demo_admin_email).first()
        if not admin:
            admin = User(
                org_id=org.id,
                email=settings.demo_admin_email,
                hashed_password=hash_password(settings.demo_admin_password),
                role="admin",
            )
            db.add(admin)

        existing_accounts = db.query(Account).filter(Account.org_id == org.id).count()
        if existing_accounts == 0:
            import csv
            from pathlib import Path
            # Use files under backend/seed/data packaged with the app image
            puc_path = Path(__file__).resolve().parents[1] / 'seed' / 'data' / 'puc_seed.csv'
            with puc_path.open('r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    db.add(Account(org_id=org.id, account_code=row['account_code'], name=row['name'], level=int(row['level']), nature=row['nature'], parent_code=row.get('parent_code') or None))

        db.commit()
        # Seed sample ledger entries
        from pathlib import Path
        sample_path = Path(__file__).resolve().parents[1] / 'seed' / 'data' / 'sample_ledger.csv'
        with sample_path.open('rb') as f:
            rows = parse_ledger_csv(f.read())
            load_ledger_entries(db, org_id=org.id, upload_id=None, rows=rows)
        print("Seed complete")
    finally:
        db.close()


if __name__ == "__main__":
    seed()


