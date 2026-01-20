# Docker & Compose
.PHONY: up down build logs shell
up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

shell:
	docker compose exec web bash

# Django
.PHONY: migrate makemigrations superuser run seed
migrate:
	uv run python manage.py migrate

makemigrations:
	uv run python manage.py makemigrations

superuser:
	uv run python manage.py createsuperuser

run:
	uv run python manage.py runserver 0.0.0.0:8000

seed:
	uv run python manage.py seed_data

# Frontend
.PHONY: build-front
build-front:
	cd frontend && pnpm install && pnpm run build

# Quality & DX
.PHONY: lint format pre-commit install
lint:
	uv run ruff check .

format:
	uv run ruff format .

pre-commit:
	uv run pre-commit install

install:
	uv sync
