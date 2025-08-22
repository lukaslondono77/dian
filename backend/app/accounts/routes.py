from __future__ import annotations

import csv
from io import StringIO
from fastapi import APIRouter, UploadFile, File, Depends
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import Account


router = APIRouter(prefix="/api/v1/accounts", tags=["accounts"])


@router.post("/import")
async def import_puc(file: UploadFile = File(...), db: Session = Depends(get_db)) -> dict[str, int]:
    text = (await file.read()).decode("utf-8")
    reader = csv.DictReader(StringIO(text))
    count = 0
    for row in reader:
        db.add(
            Account(
                org_id=1,
                account_code=row["account_code"],
                name=row["name"],
                level=int(row["level"]),
                nature=row["nature"],
                parent_code=row.get("parent_code") or None,
            )
        )
        count += 1
    db.commit()
    return {"imported": count}


