from __future__ import annotations

from datetime import date
from typing import List
from sqlalchemy.orm import Session

from app.worker.celery_app import celery_app
from app.db import SessionLocal
from app.parsers.csv_generic import parse_ledger_csv
from app.normalization.loader import load_ledger_entries
from app.validation.rules import (
    validate_puc_existence_and_nature,
    validate_ledger_balanced,
    validate_duplicate_voucher,
    validate_date_sanity,
    validate_nit_fields,
)
from app.common.storage import get_s3_client
from app.models import Upload, LedgerEntry, ReportFile, ComplianceFile
from app.common.storage import get_s3_client, generate_presigned_url, put_object
from app.reports.service import (
    query_libro_diario,
    query_libro_mayor,
    query_balance_prueba,
    query_auxiliar_tercero,
)
from app.common.exports import export_xlsx
from app.compliance.f1001 import generate_1001_rows, to_txt


def _db() -> Session:
    return SessionLocal()


@celery_app.task(name="app.worker.tasks.process_upload")
def process_upload(upload_id: int) -> None:
    db = _db()
    try:
        upload = db.get(Upload, upload_id)
        if not upload:
            return
        upload.status = "processing"
        db.commit()

        # Parse CSV/Excel and load ledger entries
        s3 = get_s3_client()
        obj = s3.get_object(Bucket="monodian", Key=upload.storage_key)
        content = obj["Body"].read()
        rows = parse_ledger_csv(content, upload.filename)
        load_ledger_entries(db, org_id=upload.org_id, upload_id=upload.id, rows=rows)

        # Validation placeholder (rules would insert ValidationResult rows)
        # Validation
        org_id = upload.org_id
        validate_puc_existence_and_nature(db, org_id, upload.id)
        validate_ledger_balanced(db, org_id, upload.id)
        validate_duplicate_voucher(db, org_id, upload.id)
        validate_date_sanity(db, org_id, upload.id)
        validate_nit_fields(db, org_id, upload.id)
        upload.status = "validated"
        db.commit()

        # Auto-compute and export reports
        from_date = None
        to_date = None

        diario_rows = query_libro_diario(db, org_id, from_date, to_date, None, None, None)
        diario_payload = export_xlsx(
            ["Fecha", "Comprobante", "Cuenta", "Nombre", "Tercero NIT", "Tercero", "Débito", "Crédito", "Descripción"],
            [
                [r.date.isoformat(), r.voucher, r.account_code, r.account_name, r.tercero_nit or "", r.tercero_name or "", float(r.debit), float(r.credit), r.description or ""]
                for r in diario_rows
            ],
            title="Libro Diario",
        )
        key = f"reports/{org_id}/{upload_id}/libro_diario.xlsx"
        put_object(key, diario_payload, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        db.add(ReportFile(org_id=org_id, upload_id=upload_id, report_type="diario", storage_key=key, bytes=len(diario_payload)))

        mayor_rows = query_libro_mayor(db, org_id, from_date, to_date)
        mayor_payload = export_xlsx(["Cuenta", "Nombre", "Débito", "Crédito"], [[r[0], r[1], float(r[2] or 0), float(r[3] or 0)] for r in mayor_rows], title="Libro Mayor")
        key = f"reports/{org_id}/{upload_id}/libro_mayor.xlsx"
        put_object(key, mayor_payload, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        db.add(ReportFile(org_id=org_id, upload_id=upload_id, report_type="mayor", storage_key=key, bytes=len(mayor_payload)))

        balance_rows = query_balance_prueba(db, org_id, 4, from_date, to_date)
        balance_payload = export_xlsx(["Código", "Nombre", "Débito", "Crédito"], [[r[0], r[1], float(r[2] or 0), float(r[3] or 0)] for r in balance_rows], title="Balance de Prueba")
        key = f"reports/{org_id}/{upload_id}/balance_prueba.xlsx"
        put_object(key, balance_payload, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        db.add(ReportFile(org_id=org_id, upload_id=upload_id, report_type="balance", storage_key=key, bytes=len(balance_payload)))

        aux_rows = query_auxiliar_tercero(db, org_id, None, None, from_date, to_date)
        aux_payload = export_xlsx(["Cuenta", "NIT", "Débito", "Crédito"], [[r[0], r[1] or "", float(r[2] or 0), float(r[3] or 0)] for r in aux_rows], title="Auxiliar por Tercero")
        key = f"reports/{org_id}/{upload_id}/auxiliar_tercero.xlsx"
        put_object(key, aux_payload, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        db.add(ReportFile(org_id=org_id, upload_id=upload_id, report_type="auxiliar", storage_key=key, bytes=len(aux_payload)))

        # Generate 1001 for the detected period (simplified: whole data range)
        rows_1001 = generate_1001_rows(db, org_id, date(1900, 1, 1), date(2999, 12, 31))
        txt = to_txt(rows_1001)
        key = f"compliance/1001/{org_id}/{upload_id}.txt"
        put_object(key, txt, "text/plain")
        db.add(ComplianceFile(org_id=org_id, upload_id=upload_id, format_code="1001", version="v_demo", storage_key=key, bytes=len(txt)))

        db.commit()
    finally:
        db.close()

