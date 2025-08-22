from celery import Celery
from app.common.settings import settings


celery_app = Celery(
    "monodian",
    broker=settings.resolved_redis_url,
    backend=settings.resolved_redis_url,
)

celery_app.conf.task_routes = {"app.worker.tasks.*": {"queue": "celery"}}

# Import tasks to register them
import app.worker.tasks  # noqa: F401


