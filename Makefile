COMPOSE_APP = docker compose -p tgju-api

# .PHONY: update submodule-update deploy up down logs ps restart

update-images:
	$(COMPOSE_APP) pull

up:
	$(COMPOSE_APP) up -d

down:
	$(COMPOSE_APP) down

logs:
	$(COMPOSE_APP) logs -f

ps:
	$(COMPOSE_APP) ps

restart:
	$(COMPOSE_APP) restart
