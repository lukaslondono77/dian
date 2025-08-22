from __future__ import annotations

from datetime import date, datetime
from typing import Optional
from sqlalchemy.orm import Session

from app.models import LedgerEntry


def load_ledger_entries(db: Session, org_id: int, upload_id: Optional[int], rows: list[dict]) -> int:
    count = 0
    batch_size = 1000  # Process in batches of 1000 records
    
    for i in range(0, len(rows), batch_size):
        batch = rows[i:i + batch_size]
        batch_entries = []
        
        for r in batch:
            # Parse date safely - handle both date and datetime formats
            parsed_date = date.today()
            if r.get("date"):
                date_str = str(r["date"])
                try:
                    # Try parsing as datetime first (e.g., '2025-08-04 00:00:00')
                    if ' ' in date_str:
                        parsed_date = datetime.fromisoformat(date_str).date()
                    else:
                        # Try parsing as date only (e.g., '2025-08-04')
                        parsed_date = date.fromisoformat(date_str)
                except ValueError:
                    # If all parsing fails, use today's date
                    parsed_date = date.today()
            
            le = LedgerEntry(
                org_id=org_id,
                upload_id=upload_id,
                date=parsed_date,
                account_code=r["account_code"],
                account_name=r.get("account_name") or "",
                tercero_nit=r.get("tercero_nit"),
                tercero_name=r.get("tercero_name"),
                debit=r.get("debit") or 0,
                credit=r.get("credit") or 0,
                voucher=r.get("voucher") or "",
                period=r.get("period") or "",
                description=r.get("description"),
            )
            batch_entries.append(le)
            count += 1
        
        # Bulk insert the batch
        db.bulk_save_objects(batch_entries)
        db.commit()
        
        # Log progress for large files
        if len(rows) > 10000:
            print(f"Processed {count}/{len(rows)} records...")
    
    return count


