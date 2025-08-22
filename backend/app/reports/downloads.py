from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import ReportFile
from app.common.storage import generate_presigned_url


router = APIRouter(prefix="/api/v1/reports", tags=["reports"])


@router.get("/downloads")
def list_downloads(upload_id: int, db: Session = Depends(get_db)):
    items = (
        db.query(ReportFile)
        .filter(ReportFile.upload_id == upload_id)
        .order_by(ReportFile.report_type)
        .all()
    )
    return [
        {"report_type": it.report_type, "bytes": it.bytes, "url": generate_presigned_url(it.storage_key)} for it in items
    ]

