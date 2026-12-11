COMPOSE_FILE ?= docker-compose.yml
NETWORK      ?= tgju-network
COMPOSE      := docker compose -p tgju-api -f $(COMPOSE_FILE)

.DEFAULT_GOAL := help
.PHONY: help init check network pull migrate up down restart logs ps deploy update

help:
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2}'

init:
	@test -f .env || (cp .env.example .env && echo ">> .env created, edit it before deploying")
	@$(MAKE) --no-print-directory network

check:
	@test -f .env || (echo "Missing .env, run 'make init'"; exit 1)
	@test -d ssl  || (echo "Missing ./ssl directory with your certificates"; exit 1)

network:
	@docker network inspect $(NETWORK) >/dev/null 2>&1 || docker network create $(NETWORK)

pull:
	$(COMPOSE) pull

migrate: network
	$(COMPOSE) run --rm --no-deps migrate

up: check network
	$(COMPOSE) up -d

deploy: check network pull migrate up
	@docker image prune -f >/dev/null

update: deploy

down:
	$(COMPOSE) down

restart:
	$(COMPOSE) restart

logs:
	$(COMPOSE) logs -f $(s)

ps:
	$(COMPOSE) ps