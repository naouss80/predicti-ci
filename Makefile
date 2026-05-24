.PHONY: dev prod stop reset logs

dev:
	docker compose --profile dev up predicti-ci-dev

prod:
	docker compose up --build predicti-ci

stop:
	docker compose down

reset:
	docker compose down
	rm -rf ./data

logs:
	docker compose logs -f
