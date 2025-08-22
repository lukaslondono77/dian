from fastapi import APIRouter

router = APIRouter(prefix="/api/v1")


@router.get("/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok"}


