from __future__ import annotations

from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from io import BytesIO
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.deps import get_db
from app.compliance.f1001 import generate_1001_rows, to_txt
from app.common.storage import put_object, generate_presigned_url
from app.models import ComplianceFile


router = APIRouter(prefix="/api/v1/compliance", tags=["compliance"])


class ComplianceRequest(BaseModel):
    from_date: date
    to_date: date


@router.post("/1001/generate")
def generate_1001(request: ComplianceRequest, db: Session = Depends(get_db)):
    # Use the demo organization ID (3) for now
    # In a real app, this would come from authentication/authorization
    demo_org_id = 3
    
    rows = generate_1001_rows(db, org_id=demo_org_id, from_date=request.from_date, to_date=request.to_date)
    payload = to_txt(rows)
    key = f"compliance/1001/{demo_org_id}/{request.from_date}_{request.to_date}.txt"
    put_object(key, payload, "text/plain")
    cf = ComplianceFile(org_id=demo_org_id, upload_id=None, format_code="1001", version="v_demo", storage_key=key, bytes=len(payload))
    db.add(cf)
    db.commit()
    db.refresh(cf)
    return {"id": cf.id, "download_url": generate_presigned_url(key)}


@router.get("/downloads")
def list_compliance_files(upload_id: int, db: Session = Depends(get_db)):
    """List compliance files for a specific upload"""
    files = db.query(ComplianceFile).filter(ComplianceFile.upload_id == upload_id).all()
    return [
        {
            "id": cf.id,
            "format_code": cf.format_code,
            "version": cf.version,
            "bytes": cf.bytes,
            "url": generate_presigned_url(cf.storage_key)
        }
        for cf in files
    ]


@router.get("/{comp_id}/download")
def download(comp_id: int, db: Session = Depends(get_db)):
    cf = db.get(ComplianceFile, comp_id)
    if not cf:
        raise HTTPException(status_code=404, detail="Not found")
    url = generate_presigned_url(cf.storage_key)
    return {"url": url}


