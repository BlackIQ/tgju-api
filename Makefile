COMPOSE_APP = docker compose -p tgju-api -f compose.app.yml
COMPOSE_CELERY = docker compose -p tgju-celery -f compose.celery.yml

.PHONY: deploy build up down logs ps

build:
	$(COMPOSE_APP) build

up:
	$(COMPOSE_APP) up -d
	$(COMPOSE_CELERY) up -d

down:
	$(COMPOSE_APP) down
	$(COMPOSE_CELERY) down

deploy:
	sh deploy.sh

logs:
	$(COMPOSE_APP) logs -f

ps:
	$(COMPOSE_APP) ps
	$(COMPOSE_CELERY) ps
