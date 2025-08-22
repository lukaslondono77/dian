from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_client import Counter, generate_latest, CONTENT_TYPE_LATEST
from starlette.responses import Response

from app.common.settings import settings
from app.api.routes import router as api_router
from app.auth.routes import router as auth_router
from app.ingestion.routes import router as uploads_router
from app.common.storage import ensure_bucket_exists
from app.reports.routes import router as reports_router
from app.reports.downloads import router as report_downloads_router
from app.compliance.routes import router as compliance_router
from app.accounts.routes import router as accounts_router


app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

health_counter = Counter("api_health_checks_total", "Total health checks")


@app.get("/api/health")
def health() -> dict[str, str]:
    health_counter.inc()
    return {"status": "ok"}


@app.get("/api/ready")
def ready() -> dict[str, str]:
    return {"status": "ready"}


@app.get("/metrics")
def metrics() -> Response:
    data = generate_latest()
    return Response(content=data, media_type=CONTENT_TYPE_LATEST)


app.include_router(api_router)
app.include_router(auth_router)
app.include_router(uploads_router)
app.include_router(reports_router)
app.include_router(report_downloads_router)
app.include_router(compliance_router)
app.include_router(accounts_router)


@app.on_event("startup")
def on_startup() -> None:
    ensure_bucket_exists()


