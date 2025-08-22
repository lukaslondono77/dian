from __future__ import annotations

from datetime import date
from typing import Iterable, Optional
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models import LedgerEntry


def query_libro_diario(db: Session, org_id: int, from_date: Optional[date], to_date: Optional[date], voucher: Optional[str], account: Optional[str], tercero_nit: Optional[str]):
    stmt = select(LedgerEntry).where(LedgerEntry.org_id == org_id)
    if from_date:
        stmt = stmt.where(LedgerEntry.date >= from_date)
    if to_date:
        stmt = stmt.where(LedgerEntry.date <= to_date)
    if voucher:
        stmt = stmt.where(LedgerEntry.voucher == voucher)
    if account:
        stmt = stmt.where(LedgerEntry.account_code.like(f"{account}%"))
    if tercero_nit:
        stmt = stmt.where(LedgerEntry.tercero_nit == tercero_nit)
    stmt = stmt.order_by(LedgerEntry.date.asc(), LedgerEntry.voucher.asc())
    return db.execute(stmt).scalars().all()


def query_libro_mayor(db: Session, org_id: int, from_date: Optional[date], to_date: Optional[date]):
    stmt = (
        select(
            LedgerEntry.account_code,
            LedgerEntry.account_name,
            func.sum(LedgerEntry.debit).label("debit"),
            func.sum(LedgerEntry.credit).label("credit"),
        )
        .where(LedgerEntry.org_id == org_id)
        .group_by(LedgerEntry.account_code, LedgerEntry.account_name)
        .order_by(LedgerEntry.account_code)
    )
    if from_date:
        stmt = stmt.where(LedgerEntry.date >= from_date)
    if to_date:
        stmt = stmt.where(LedgerEntry.date <= to_date)
    return db.execute(stmt).all()


def query_balance_prueba(db: Session, org_id: int, level: int, from_date: Optional[date], to_date: Optional[date]):
    stmt = (
        select(
            func.substr(LedgerEntry.account_code, 1, level).label("code"),
            func.min(LedgerEntry.account_name).label("name"),
            func.sum(LedgerEntry.debit).label("debit"),
            func.sum(LedgerEntry.credit).label("credit"),
        )
        .where(LedgerEntry.org_id == org_id)
        .group_by(func.substr(LedgerEntry.account_code, 1, level))
        .order_by("code")
    )
    if from_date:
        stmt = stmt.where(LedgerEntry.date >= from_date)
    if to_date:
        stmt = stmt.where(LedgerEntry.date <= to_date)
    return db.execute(stmt).all()


def query_auxiliar_tercero(db: Session, org_id: int, account: str | None, tercero_nit: str | None, from_date: Optional[date], to_date: Optional[date]):
    stmt = (
        select(
            LedgerEntry.account_code,
            LedgerEntry.tercero_nit,
            func.sum(LedgerEntry.debit).label("debit"),
            func.sum(LedgerEntry.credit).label("credit"),
        )
        .where(LedgerEntry.org_id == org_id)
        .group_by(LedgerEntry.account_code, LedgerEntry.tercero_nit)
        .order_by(LedgerEntry.account_code, LedgerEntry.tercero_nit)
    )
    if account:
        stmt = stmt.where(LedgerEntry.account_code.like(f"{account}%"))
    if tercero_nit:
        stmt = stmt.where(LedgerEntry.tercero_nit == tercero_nit)
    if from_date:
        stmt = stmt.where(LedgerEntry.date >= from_date)
    if to_date:
        stmt = stmt.where(LedgerEntry.date <= to_date)
    return db.execute(stmt).all()


def get_unique_values(db: Session, org_id: int):
    """Get unique values for all filterable fields"""
    # Get unique dates
    dates = db.execute(
        select(LedgerEntry.date)
        .where(LedgerEntry.org_id == org_id)
        .distinct()
        .order_by(LedgerEntry.date)
    ).scalars().all()
    
    # Get unique account codes
    account_codes = db.execute(
        select(LedgerEntry.account_code)
        .where(LedgerEntry.org_id == org_id)
        .distinct()
        .order_by(LedgerEntry.account_code)
        .limit(100)  # Limit to avoid too many options
    ).scalars().all()
    
    # Get unique account names
    account_names = db.execute(
        select(LedgerEntry.account_name)
        .where(LedgerEntry.org_id == org_id)
        .distinct()
        .order_by(LedgerEntry.account_name)
        .limit(100)  # Limit to avoid too many options
    ).scalars().all()
    
    # Get unique tercero NITs
    tercero_nits = db.execute(
        select(LedgerEntry.tercero_nit)
        .where(LedgerEntry.org_id == org_id)
        .where(LedgerEntry.tercero_nit.isnot(None))
        .distinct()
        .order_by(LedgerEntry.tercero_nit)
        .limit(100)  # Limit to avoid too many options
    ).scalars().all()
    
    # Get unique tercero names
    tercero_names = db.execute(
        select(LedgerEntry.tercero_name)
        .where(LedgerEntry.org_id == org_id)
        .where(LedgerEntry.tercero_name.isnot(None))
        .distinct()
        .order_by(LedgerEntry.tercero_name)
        .limit(100)  # Limit to avoid too many options
    ).scalars().all()
    
    # Get unique vouchers
    vouchers = db.execute(
        select(LedgerEntry.voucher)
        .where(LedgerEntry.org_id == org_id)
        .distinct()
        .order_by(LedgerEntry.voucher)
        .limit(100)  # Limit to avoid too many options
    ).scalars().all()
    
    # Get unique periods
    periods = db.execute(
        select(LedgerEntry.period)
        .where(LedgerEntry.org_id == org_id)
        .where(LedgerEntry.period != "")
        .distinct()
        .order_by(LedgerEntry.period)
        .limit(100)  # Limit to avoid too many options
    ).scalars().all()
    
    return {
        "dates": [d.isoformat() for d in dates],
        "account_codes": list(account_codes),
        "account_names": list(account_names),
        "tercero_nits": list(tercero_nits),
        "tercero_names": list(tercero_names),
        "vouchers": list(vouchers),
        "periods": list(periods)
    }


