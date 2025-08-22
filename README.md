# monoDian — Modular Monolith for DIAN‑compliant Accounting

Production‑ready web app for Colombian accountants. Upload Excel/CSV, normalize, validate (DIAN rules), generate reports (Libro Diario, Mayor, Auxiliar por Tercero, Balance de Prueba) and DIAN formats (1001). React + FastAPI + Celery + Postgres + MinIO.

## Quickstart (Docker Compose)
- docker compose -f infra/docker-compose.yml --env-file .env up -d --build
- Frontend: http://localhost:5173
- API: http://localhost:8000/api/healthz
- MinIO: http://localhost:9000

## Tech
- Backend: FastAPI, SQLAlchemy 2.x, Alembic, Pydantic v2, Celery+Redis, Pandas/Openpyxl, boto3/MinIO
- Frontend: React 18 + Vite + TypeScript, Tailwind + shadcn/ui, React Router
- DB/Infra: PostgreSQL, Redis, MinIO, Docker Compose

## Features
- Ingest Excel/CSV (SIIGO/Helisa/WorldOffice compatibles)
- Normalize to canonical LedgerEntry
- DIAN validations (NIT mod 11, PUC nature, balancing, duplicates, date sanity)
- Reports: Diario, Mayor, Auxiliar, Balance (XLSX/PDF)
- Compliance: DIAN Formato 1001 (TXT)
- Async processing with Celery
- Presigned URLs on MinIO
- Multi‑tenant via org_id (demo org_id=3)

## Dev
- Backend dev: uvicorn app.main:app --reload --port 8000
- Frontend dev: cd frontend && npm run dev

## License
MIT
