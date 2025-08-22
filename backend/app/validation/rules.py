from __future__ import annotations

from datetime import date, timedelta
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models import LedgerEntry, ValidationResult, Account
from app.validation.nit import validate_nit_mod11


def validate_puc_existence_and_nature(db: Session, org_id: int, upload_id: int) -> int:
    count = 0
    entries = db.execute(select(LedgerEntry.account_code, LedgerEntry.debit, LedgerEntry.credit).where(LedgerEntry.org_id == org_id)).all()
    account_map = {a.account_code: a for a in db.execute(select(Account).where(Account.org_id == org_id)).scalars()}
    for code, debit, credit in entries:
        acct = account_map.get(code)
        if not acct:
            db.add(ValidationResult(upload_id=upload_id, rule_code="PUC_EXIST", rule_version="1", level="error", message=f"Cuenta {code} no existe", row_num=None))
            count += 1
            continue
        if acct.nature == "D" and float(credit or 0) < 0:
            db.add(ValidationResult(upload_id=upload_id, rule_code="PUC_NATURE", rule_version="1", level="warn", message=f"Cuenta {code} naturaleza D con crédito negativo", row_num=None))
            count += 1
        if acct.nature == "C" and float(debit or 0) < 0:
            db.add(ValidationResult(upload_id=upload_id, rule_code="PUC_NATURE", rule_version="1", level="warn", message=f"Cuenta {code} naturaleza C con débito negativo", row_num=None))
            count += 1
    db.commit()
    return count


def validate_ledger_balanced(db: Session, org_id: int, upload_id: int) -> int:
    count = 0
    stmt = select(LedgerEntry.voucher, LedgerEntry.date, func.sum(LedgerEntry.debit).label("d"), func.sum(LedgerEntry.credit).label("c")).where(LedgerEntry.org_id == org_id).group_by(LedgerEntry.voucher, LedgerEntry.date)
    for voucher, dt, d, c in db.execute(stmt):
        if round(float(d or 0) - float(c or 0), 2) != 0:
            db.add(ValidationResult(upload_id=upload_id, rule_code="BALANCE", rule_version="1", level="error", message=f"Descuadre en comprobante {voucher} fecha {dt}", row_num=None))
            count += 1
    db.commit()
    return count


def validate_duplicate_voucher(db: Session, org_id: int, upload_id: int) -> int:
    count = 0
    stmt = select(LedgerEntry.voucher, LedgerEntry.period, func.count()).where(LedgerEntry.org_id == org_id).group_by(LedgerEntry.voucher, LedgerEntry.period).having(func.count() > 1000)
    # Placeholder: business-specific duplicate rules; keeping minimal here
    for voucher, period, n in db.execute(stmt):
        if n > 10000:
            db.add(ValidationResult(upload_id=upload_id, rule_code="DUP_VOUCHER", rule_version="1", level="warn", message=f"Comprobante {voucher} repetido en periodo {period}", row_num=None))
            count += 1
    db.commit()
    return count


def validate_date_sanity(db: Session, org_id: int, upload_id: int, max_future_days: int = 30) -> int:
    count = 0
    future_limit = date.today() + timedelta(days=max_future_days)
    stmt = select(LedgerEntry.id, LedgerEntry.date).where(LedgerEntry.org_id == org_id)
    for _id, dt in db.execute(stmt):
        if dt > future_limit:
            db.add(ValidationResult(upload_id=upload_id, rule_code="DATE_SANITY", rule_version="1", level="warn", message=f"Fecha futura {_id} {dt}", row_num=None))
            count += 1
    db.commit()
    return count


def validate_nit_fields(db: Session, org_id: int, upload_id: int) -> int:
    count = 0
    stmt = select(LedgerEntry.tercero_nit).where(LedgerEntry.org_id == org_id).distinct()
    for (nit,) in db.execute(stmt):
        if nit and not validate_nit_mod11(nit):
            db.add(ValidationResult(upload_id=upload_id, rule_code="NIT_MOD11", rule_version="1", level="warn", message=f"NIT invalido {nit}", row_num=None))
            count += 1
    db.commit()
    return count


