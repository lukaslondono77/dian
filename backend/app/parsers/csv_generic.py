from __future__ import annotations

import csv
import pandas as pd
from io import StringIO, BytesIO
from datetime import datetime


EXPECTED_HEADERS = [
    "date",
    "account_code",
    "account_name",
    "tercero_nit",
    "tercero_name",
    "debit",
    "credit",
    "voucher",
    "period",
    "description",
]


def parse_ledger_csv(content: bytes, filename: str = "") -> list[dict]:
    """Parse ledger data from CSV or Excel files"""
    
    # Detect file type based on filename or content
    is_excel = filename.lower().endswith(('.xlsx', '.xls')) or content.startswith(b'PK\x03\x04')
    
    if is_excel:
        return parse_excel_file(content)
    else:
        return parse_csv_file(content)


def parse_excel_file_large(content: bytes, chunk_size: int = 1000) -> list[dict]:
    """Parse large Excel file in chunks to avoid memory issues"""
    try:
        # Read Excel file using pandas with chunking
        excel_file = BytesIO(content)
        chunks = pd.read_excel(excel_file, engine='openpyxl', chunksize=chunk_size)
        
        all_rows = []
        for chunk in chunks:
            chunk_rows = []
            for _, row in chunk.iterrows():
                # Handle different column name variations
                importe = float(row.get("importe", row.get("Importe", 0))) or 0.0
                
                # Determine if it's debit or credit based on amount
                debit = importe if importe > 0 else 0.0
                credit = abs(importe) if importe < 0 else 0.0
                
                chunk_rows.append({
                    "date": str(row.get("date", row.get("fecha", row.get("Fecha", "")))),
                    "account_code": str(row.get("account_code", row.get("cuenta", row.get("Cuenta", "")))).strip(),
                    "account_name": str(row.get("account_name", row.get("nombre_cuenta", ""))),
                    "tercero_nit": str(row.get("tercero_nit", row.get("nit", row.get("CK_TERCER", "")))) if pd.notna(row.get("tercero_nit", row.get("nit", row.get("CK_TERCER")))) else None,
                    "tercero_name": str(row.get("tercero_name", row.get("tercero", ""))) if pd.notna(row.get("tercero_name", row.get("tercero"))) else None,
                    "debit": debit,
                    "credit": credit,
                    "voucher": str(row.get("voucher", row.get("comprobante", row.get("Documento", "")))),
                    "period": str(row.get("period", row.get("periodo", ""))),
                    "description": str(row.get("description", row.get("detalle", row.get("Descripcion", "")))) if pd.notna(row.get("description", row.get("detalle", row.get("Descripcion")))) else None,
                })
            all_rows.extend(chunk_rows)
        return all_rows
    except Exception as e:
        print(f"Large Excel parsing failed: {e}, falling back to regular parsing")
        return parse_excel_file(content)


def parse_excel_file(content: bytes) -> list[dict]:
    """Parse Excel file content"""
    try:
        # Check file size to determine if we need chunking
        if len(content) > 10 * 1024 * 1024:  # 10MB threshold
            return parse_excel_file_large(content)
        
        # Read Excel file using pandas
        df = pd.read_excel(BytesIO(content), engine='openpyxl')
        
        # Convert DataFrame to list of dictionaries
        rows = []
        for _, row in df.iterrows():
            # Handle different column name variations
            importe = float(row.get("importe", row.get("Importe", 0))) or 0.0
            
            # Determine if it's debit or credit based on amount
            debit = importe if importe > 0 else 0.0
            credit = abs(importe) if importe < 0 else 0.0
            
            rows.append(
                {
                    "date": str(row.get("date", row.get("fecha", row.get("Fecha", "")))),
                    "account_code": str(row.get("account_code", row.get("cuenta", row.get("Cuenta", "")))).strip(),
                    "account_name": str(row.get("account_name", row.get("nombre_cuenta", ""))),
                    "tercero_nit": str(row.get("tercero_nit", row.get("nit", row.get("CK_TERCER", "")))) if pd.notna(row.get("tercero_nit", row.get("nit", row.get("CK_TERCER")))) else None,
                    "tercero_name": str(row.get("tercero_name", row.get("tercero", ""))) if pd.notna(row.get("tercero_name", row.get("tercero"))) else None,
                    "debit": debit,
                    "credit": credit,
                    "voucher": str(row.get("voucher", row.get("comprobante", row.get("Documento", "")))),
                    "period": str(row.get("period", row.get("periodo", ""))),
                    "description": str(row.get("description", row.get("detalle", row.get("Descripcion", "")))) if pd.notna(row.get("description", row.get("detalle", row.get("Descripcion")))) else None,
                }
            )
        return rows
    except Exception as e:
        # Fallback to CSV parsing if Excel parsing fails
        print(f"Excel parsing failed: {e}, falling back to CSV parsing")
        return parse_csv_file(content)


def parse_csv_file(content: bytes) -> list[dict]:
    """Parse CSV file content"""
    try:
        # Try UTF-8 first
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        try:
            # Try with different encodings
            text = content.decode("latin-1")
        except UnicodeDecodeError:
            text = content.decode("cp1252")
    
    reader = csv.DictReader(StringIO(text))
    rows: list[dict] = []
    for row in reader:
        # Handle different column name variations
        importe = float(row.get("importe") or row.get("Importe") or 0) or 0.0
        
        # Determine if it's debit or credit based on amount
        debit = importe if importe > 0 else 0.0
        credit = abs(importe) if importe < 0 else 0.0
        
        # Minimal normalization/coercion
        rows.append(
            {
                "date": row.get("date") or row.get("fecha") or row.get("Fecha"),
                "account_code": (row.get("account_code") or row.get("cuenta") or row.get("Cuenta") or "").strip(),
                "account_name": row.get("account_name") or row.get("nombre_cuenta") or "",
                "tercero_nit": row.get("tercero_nit") or row.get("nit") or row.get("CK_TERCER") or None,
                "tercero_name": row.get("tercero_name") or row.get("tercero") or None,
                "debit": debit,
                "credit": credit,
                "voucher": row.get("voucher") or row.get("comprobante") or row.get("Documento") or "",
                "period": row.get("period") or row.get("periodo") or "",
                "description": row.get("description") or row.get("detalle") or row.get("Descripcion") or None,
            }
        )
    return rows


