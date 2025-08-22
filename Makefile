SHELL := /usr/bin/env bash

.PHONY: dev migrate seed test down fmt lint typecheck

dev:
	docker compose -f infra/docker-compose.yml --env-file .env up --build

down:
	docker compose -f infra/docker-compose.yml --env-file .env down -v

migrate:
	docker compose -f infra/docker-compose.yml --env-file .env exec api alembic upgrade head || true

seed:
	docker compose -f infra/docker-compose.yml --env-file .env exec api python -m app.seed

test:
	docker compose -f infra/docker-compose.yml --env-file .env exec api pytest -q || true
	docker compose -f infra/docker-compose.yml --env-file .env exec frontend npm test -- --watch=false || true

fmt:
	docker compose -f infra/docker-compose.yml --env-file .env exec api black . && isort .
	docker compose -f infra/docker-compose.yml --env-file .env exec frontend npx prettier -w .

lint:
	docker compose -f infra/docker-compose.yml --env-file .env exec api flake8 .
	docker compose -f infra/docker-compose.yml --env-file .env exec frontend npm run lint

typecheck:
	docker compose -f infra/docker-compose.yml --env-file .env exec api mypy .


