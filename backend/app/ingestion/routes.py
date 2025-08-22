from __future__ import annotations

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Header
from sqlalchemy.orm import Session

from app.deps import get_db
from app.common.storage import put_object, sha256_bytes, read_stream_fully
from app.models import Upload, UploadBatch
from app.worker.tasks import process_upload


router = APIRouter(prefix="/api/v1/uploads", tags=["uploads"])


@router.post("")
async def create_upload(
    files: list[UploadFile] = File(...),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    db: Session = Depends(get_db),
) -> dict[str, int | list[int]]:
    # Use the demo organization ID (3) for now
    # In a real app, this would come from authentication/authorization
    demo_org_id = 3
    
    batch = UploadBatch(org_id=demo_org_id, created_by=None)
    db.add(batch)
    db.flush()

    upload_ids: list[int] = []
    for file in files:
        data = await file.read()
        checksum = sha256_bytes(data)
        storage_key = f"uploads/{checksum}-{file.filename}"
        try:
            put_object(storage_key, data, file.content_type or "application/octet-stream")
        except Exception as e:  # noqa: BLE001
            raise HTTPException(status_code=500, detail=f"Storage error: {e}")

        upload = Upload(
            org_id=demo_org_id,
            batch_id=batch.id,
            filename=file.filename,
            storage_key=storage_key,
            bytes=len(data),
            status="queued",
            checksum_sha256=checksum,
            created_by=None,
        )
        db.add(upload)
        db.flush()
        upload_ids.append(upload.id)
        process_upload.delay(upload.id)

    db.commit()
    return {"batch_id": batch.id, "upload_ids": upload_ids}


@router.get("/{upload_id}/status")
def get_status(upload_id: int, db: Session = Depends(get_db)) -> dict[str, str | int]:
    upload = db.get(Upload, upload_id)
    if not upload:
        raise HTTPException(status_code=404, detail="Not found")
    return {"id": upload.id, "status": upload.status}


@router.get("")
def list_uploads(db: Session = Depends(get_db)) -> list[dict]:
    """List all uploads for the demo organization"""
    uploads = db.query(Upload).filter(Upload.org_id == 3).order_by(Upload.created_at.desc()).all()
    return [
        {
            "id": upload.id,
            "filename": upload.filename,
            "status": upload.status,
            "created_at": upload.created_at.isoformat(),
            "bytes": upload.bytes
        }
        for upload in uploads
    ]


