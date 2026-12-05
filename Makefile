COMPOSE_APP = docker compose -p tgju-api -f compose.app.yml
COMPOSE_CELERY = docker compose -p tgju-celery -f compose.celery.yml

.PHONY: pull up down build restart logs ps network

network:
	docker network inspect tgju-network >/dev/null 2>&1 || docker network create tgju-network

pull:
	git pull

up: network
	$(COMPOSE_APP) up -d
	$(COMPOSE_CELERY) up -d

down:
	$(COMPOSE_CELERY) down
	$(COMPOSE_APP) down

build:
	$(COMPOSE_APP) build
	$(COMPOSE_CELERY) build

restart: down pull build up

logs:
	$(COMPOSE_APP) logs -f
	$(COMPOSE_CELERY) logs -f

ps:
	$(COMPOSE_APP) ps
	$(COMPOSE_CELERY) ps
