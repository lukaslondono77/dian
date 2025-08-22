from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    env: str = "dev"
    app_name: str = "monoDian"
    api_host: str = "0.0.0.0"
    api_port: int = 8000

    secret_key: str = "change-me-super-secret"
    access_token_expire_minutes: int = 60
    refresh_token_expire_minutes: int = 43200
    jwt_algorithm: str = "HS256"

    postgres_host: str = "db"
    postgres_port: int = 5432
    postgres_db: str = "monodian"
    postgres_user: str = "monodian"
    postgres_password: str = "monodian"
    database_url: str | None = None

    redis_host: str = "redis"
    redis_port: int = 6379
    redis_url: str | None = None

    s3_endpoint_url: str = "http://minio:9000"
    s3_public_endpoint_url: str = "http://localhost:9000"
    s3_region: str = "us-east-1"
    s3_bucket: str = "monodian"
    s3_access_key: str = "minioadmin"
    s3_secret_key: str = "minioadmin"
    s3_secure: bool = False

    otel_service_name: str = "monodian-api"
    prometheus_metrics_port: int = 9000

    # Demo seed
    demo_org_name: str = "Demo SAS"
    demo_org_nit: str = "900123456"
    demo_admin_email: str = "admin@demo.co"
    demo_admin_password: str = "Passw0rd!"

    class Config:
        env_file = ".env"
        case_sensitive = False

    @property
    def resolved_database_url(self) -> str:
        if self.database_url:
            return self.database_url
        return (
            f"postgresql+psycopg2://{self.postgres_user}:{self.postgres_password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )

    @property
    def resolved_redis_url(self) -> str:
        # Prefer explicit REDIS_URL if it looks valid; otherwise construct from host/port
        url = (self.redis_url or "").strip()
        if url.startswith("redis://") and "://:" not in url:
            return url
        return f"redis://{self.redis_host}:{self.redis_port}/0"


settings = Settings()


