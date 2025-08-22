from __future__ import annotations

from io import BytesIO
import xlsxwriter


def export_xlsx(headers: list[str], rows: list[list[object]], title: str = "Sheet1") -> bytes:
    output = BytesIO()
    wb = xlsxwriter.Workbook(output, {"in_memory": True})
    ws = wb.add_worksheet(title[:31])
    header_fmt = wb.add_format({"bold": True})
    for col, h in enumerate(headers):
        ws.write(0, col, h, header_fmt)
    for r, row in enumerate(rows, start=1):
        for c, val in enumerate(row):
            ws.write(r, c, val)
    wb.close()
    return output.getvalue()


