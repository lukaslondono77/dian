from __future__ import annotations

from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import select
from io import BytesIO

from app.models import LedgerEntry


def generate_1001_rows(db: Session, org_id: int, from_date: date, to_date: date) -> list[list[str]]:
    stmt = (
        select(
            LedgerEntry.tercero_nit,
            LedgerEntry.account_code,
            LedgerEntry.account_name,
            LedgerEntry.debit,
            LedgerEntry.credit,
        )
        .where(LedgerEntry.org_id == org_id)
        .where(LedgerEntry.date >= from_date)
        .where(LedgerEntry.date <= to_date)
    )
    rows = []
    for nit, acct, name, debit, credit in db.execute(stmt):
        valor = float(debit or 0) - float(credit or 0)
        rows.append([
            str(nit or "0"),  # NIT
            acct,              # Concepto (account code here as placeholder)
            f"{valor:.2f}",   # Valor
        ])
    return rows


def to_txt(rows: list[list[str]]) -> bytes:
    # DIAN TXT typically pipe- or fixed-width. We'll use pipe-separated for now.
    buf = "\n".join("|".join(cols) for cols in rows) + "\n"
    return buf.encode("utf-8")


