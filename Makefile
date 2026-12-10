
COMPOSE_APP = docker compose -p tgju-api -f compose.app.yml
COMPOSE_CELERY = docker compose -p tgju-celery -f compose.celery.yml

.PHONY: update submodule-update deploy up down logs ps restart

update:
	git pull --ff-only
	git submodule sync --recursive
	git submodule update --init --recursive

submodule-update:
	git submodule update --remote --merge frontend

deploy:
	./deploy.sh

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

restart:
	$(COMPOSE_APP) restart
	$(COMPOSE_CELERY) restart
