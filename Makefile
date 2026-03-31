.PHONY: help install dev build lint lint-fix format test clean

help:
	@echo "NEXUS Development Commands"
	@echo ""
	@echo "  make install       - Install all dependencies"
	@echo "  make dev          - Start development servers"
	@echo "  make build        - Build all projects"
	@echo "  make lint         - Lint TypeScript code"
	@echo "  make lint-fix     - Fix linting issues"
	@echo "  make format       - Format code with Prettier"
	@echo "  make format-check - Check code formatting"
	@echo "  make test         - Run tests"
	@echo "  make clean        - Clean build artifacts"

install:
	npm install

dev:
	npm run dev

build:
	npm run build

lint:
	npm run lint

lint-fix:
	npm run lint:fix

format:
	npm run format

format-check:
	npm run format:check

test:
	npm run test

clean:
	find . -name "dist" -type d -exec rm -rf {} + 2>/dev/null || true
	find . -name "build" -type d -exec rm -rf {} + 2>/dev/null || true
	find . -name ".next" -type d -exec rm -rf {} + 2>/dev/null || true
	rm -rf node_modules 2>/dev/null || true
	echo "Clean complete"
