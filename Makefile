COMPOSE_APP = docker compose -p tgju-api -f compose.app.yml
COMPOSE_CELERY = docker compose -p tgju-celery -f compose.celery.yml

.PHONY: update build restart ps logs

update:
	git pull
	git submodule update --remote

build:
	./build.sh

up:
	$(COMPOSE_APP) up -d
	$(COMPOSE_CELERY) up -d

down:
	$(COMPOSE_APP) down
	$(COMPOSE_CELERY) down

logs:
	$(COMPOSE_APP) logs -f

ps:
	$(COMPOSE_APP) ps
	$(COMPOSE_CELERY) ps

restart: update build down up
