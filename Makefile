.DEFAULT_GOAL := help
# The launcher shares PID files and the four Angular builds share frontend/dist.
.NOTPARALLEL:

COMPOSE := docker compose -p event-ticketing-dev -f infra/validation/docker-compose.yml
APP := python3 -u scripts/run-validation.py --runtime dev
GRADLE := ./backend/gradlew -p backend
NPM := npm --prefix frontend

.PHONY: help dev infra start restart stop status logs test

help:
	@printf '%s\n' \
		'make dev      Build và khởi động toàn bộ ứng dụng' \
		'make start    Chạy lại bản đã build, giữ các service đang chạy' \
		'make restart  Khởi động lại ứng dụng từ bản đã build' \
		'make stop     Dừng ứng dụng và Docker dev, giữ dữ liệu' \
		'make status   Xem trạng thái container, tiến trình và cổng' \
		'make logs     Xem 20 dòng log cuối của từng tiến trình' \
		'make infra    Khởi động 5 dịch vụ Docker dev' \
		'make test     Chạy test backend và unit test frontend'

dev: infra frontend/node_modules/.package-lock.json
	$(GRADLE) bootJar
	$(APP) stop --services frontends
	$(NPM) run build:all
	$(APP) restart
	@printf '%s\n' \
		'Customer    http://localhost:14200/' \
		'Organizer   http://localhost:14200/org/' \
		'Admin       http://localhost:14200/admin/' \
		'Staff       http://localhost:14200/staff/' \
		'Tài khoản admin nằm trong .runtime/dev/credentials.json'

infra:
	$(COMPOSE) up -d --wait

frontend/node_modules/.package-lock.json: frontend/package.json frontend/package-lock.json
	$(NPM) ci

start restart: infra
	$(APP) $@

stop:
	$(APP) stop
	$(COMPOSE) stop

status:
	@$(COMPOSE) ps -a --format 'table {{.Service}}\t{{.Status}}\t{{.Ports}}'
	@$(APP) status

logs:
	@set -- .runtime/dev/*.log; \
	if [ -f "$$1" ]; then \
		tail -n 20 "$$@"; \
	else \
		echo 'Chưa có log. Chạy make dev để khởi động ứng dụng.'; \
	fi

test: frontend/node_modules/.package-lock.json
	$(GRADLE) test
	$(NPM) run test:unit
