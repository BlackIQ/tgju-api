COMPOSE_APP = docker compose -f compose.app.yml
COMPOSE_CELERY = docker compose -f compose.celery.yml

.PHONY: pull up down build restart logs ps

pull:
	git pull

up:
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
