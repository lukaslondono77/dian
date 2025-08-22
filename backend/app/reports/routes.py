from __future__ import annotations

from datetime import date
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.deps import get_db
from app.common.exports import export_xlsx
from app.common.pdf import export_pdf
from app.reports.service import (
    query_libro_diario,
    query_libro_mayor,
    query_balance_prueba,
    query_auxiliar_tercero,
    get_unique_values,
)
from fastapi.responses import StreamingResponse
from io import BytesIO


router = APIRouter(prefix="/api/v1/reports", tags=["reports"])


@router.get("/libro-diario")
def libro_diario(
    from_date: date | None = None,
    to_date: date | None = None,
    voucher: str | None = None,
    account: str | None = None,
    tercero_nit: str | None = None,
    download: str | None = Query(default=None, pattern="^(xlsx|pdf)$"),
    db: Session = Depends(get_db),
):
    # Use the demo organization ID (3) for now
    # In a real app, this would come from authentication/authorization
    demo_org_id = 3
    
    rows = query_libro_diario(db, org_id=demo_org_id, from_date=from_date, to_date=to_date, voucher=voucher, account=account, tercero_nit=tercero_nit)
    headers = ["Fecha", "Comprobante", "Cuenta", "Nombre", "Tercero NIT", "Tercero", "Débito", "Crédito", "Descripción"]
    body = [
        [r.date.isoformat(), r.voucher, r.account_code, r.account_name, r.tercero_nit or "", r.tercero_name or "", float(r.debit), float(r.credit), r.description or ""]
        for r in rows
    ]
    if download == "xlsx":
        payload = export_xlsx(
            headers,
            body,
            title="Libro Diario",
        )
        return StreamingResponse(BytesIO(payload), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    if download == "pdf":
        payload = export_pdf(headers, body, title="Libro Diario")
        return StreamingResponse(BytesIO(payload), media_type="application/pdf")
    return rows


@router.get("/libro-mayor")
def libro_mayor(from_date: date | None = None, to_date: date | None = None, download: str | None = Query(default=None, pattern="^(xlsx|pdf)$"), db: Session = Depends(get_db)):
    # Use the demo organization ID (3) for now
    # In a real app, this would come from authentication/authorization
    demo_org_id = 3
    
    result = query_libro_mayor(db, org_id=demo_org_id, from_date=from_date, to_date=to_date)
    rows = [{"account_code": r[0], "account_name": r[1], "debit": float(r[2] or 0), "credit": float(r[3] or 0)} for r in result]
    if download:
        headers = ["Cuenta", "Nombre", "Débito", "Crédito"]
        body = [[r["account_code"], r["account_name"], r["debit"], r["credit"]] for r in rows]
        if download == 'xlsx':
            payload = export_xlsx(headers, body, title="Libro Mayor")
            return StreamingResponse(BytesIO(payload), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        else:
            payload = export_pdf(headers, body, title="Libro Mayor")
            return StreamingResponse(BytesIO(payload), media_type="application/pdf")
    return rows


@router.get("/balance-prueba")
def balance_prueba(level: int = 4, from_date: date | None = None, to_date: date | None = None, download: str | None = Query(default=None, pattern="^(xlsx|pdf)$"), db: Session = Depends(get_db)):
    # Use the demo organization ID (3) for now
    # In a real app, this would come from authentication/authorization
    demo_org_id = 3
    
    result = query_balance_prueba(db, org_id=demo_org_id, level=level, from_date=from_date, to_date=to_date)
    rows = [{"code": r[0], "name": r[1], "debit": float(r[2] or 0), "credit": float(r[3] or 0)} for r in result]
    if download:
        headers = ["Código", "Nombre", "Débito", "Crédito"]
        body = [[r["code"], r["name"], r["debit"], r["credit"]] for r in rows]
        if download == 'xlsx':
            payload = export_xlsx(headers, body, title="Balance de Prueba")
            return StreamingResponse(BytesIO(payload), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        else:
            payload = export_pdf(headers, body, title="Balance de Prueba")
            return StreamingResponse(BytesIO(payload), media_type="application/pdf")
    return rows


@router.get("/auxiliar-tercero")
def auxiliar_tercero(account: str | None = None, tercero_nit: str | None = None, from_date: date | None = None, to_date: date | None = None, download: str | None = Query(default=None, pattern="^(xlsx|pdf)$"), db: Session = Depends(get_db)):
    # Use the demo organization ID (3) for now
    # In a real app, this would come from authentication/authorization
    demo_org_id = 3
    
    result = query_auxiliar_tercero(db, org_id=demo_org_id, account=account, tercero_nit=tercero_nit, from_date=from_date, to_date=to_date)
    rows = [{"account_code": r[0], "tercero_nit": r[1], "debit": float(r[2] or 0), "credit": float(r[3] or 0)} for r in result]
    if download:
        headers = ["Cuenta", "NIT", "Débito", "Crédito"]
        body = [[r["account_code"], r["tercero_nit"] or "", r["debit"], r["credit"]] for r in rows]
        if download == 'xlsx':
            payload = export_xlsx(headers, body, title="Auxiliar por Tercero")
            return StreamingResponse(BytesIO(payload), media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        else:
                    payload = export_pdf(headers, body, title="Auxiliar por Tercero")
        return StreamingResponse(BytesIO(payload), media_type="application/pdf")
    return rows


@router.get("/filters")
def get_filters(db: Session = Depends(get_db)):
    """Get unique values for all filterable fields"""
    # Use the demo organization ID (3) for now
    demo_org_id = 3
    
    return get_unique_values(db, org_id=demo_org_id)


