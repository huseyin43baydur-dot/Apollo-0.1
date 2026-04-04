.PHONY: help install backend mobile docker stop logs

## ─────────────────────────────────────────────────────────────────────────────
## Apollo-0.1 — Geliştirici Komutları
## Kullanım: make <hedef>
## ─────────────────────────────────────────────────────────────────────────────
help:
	@grep -E '^[a-zA-Z_-]+:.*?##' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}'

# ── Kurulum ──────────────────────────────────────────────────────────────────

setup: ## İlk kurulum: .env oluştur, bağımlılıkları kur
	@bash scripts/setup.sh

# ── Bağımlılık kurulumu ──────────────────────────────────────────────────────

install: install-backend install-mobile ## Tüm bağımlılıkları kur

install-backend: ## Backend bağımlılıklarını kur
	cd backend && npm install

install-mobile: ## Mobile bağımlılıklarını kur
	cd mobile && npm install

# ── Geliştirme sunucuları ────────────────────────────────────────────────────

backend: ## Backend geliştirme sunucusunu başlat (.env gerekli)
	@test -f backend/.env || (echo "❌  backend/.env bulunamadı. Kopyala: cp backend/.env.example backend/.env" && exit 1)
	cd backend && npm run dev

mobile: ## Expo geliştirme sunucusunu başlat
	cd mobile && npm start

# ── Docker ──────────────────────────────────────────────────────────────────

docker: ## Backend'i Docker ile başlat (.env gerekli)
	@test -f .env || (echo "❌  .env bulunamadı. Kopyala: cp backend/.env.example .env" && exit 1)
	docker compose up --build -d
	@echo "✅  Backend http://localhost:3000 adresinde çalışıyor."
	@echo "    Loglar için: make logs"

stop: ## Docker servislerini durdur
	docker compose down

logs: ## Backend Docker loglarını izle
	docker compose logs -f backend

# ── Test & tip kontrolü ──────────────────────────────────────────────────────

test-backend: ## Backend testlerini çalıştır
	cd backend && npm test

test-mobile: ## Mobile testlerini çalıştır
	cd mobile && npm test

typecheck: ## TypeScript tip kontrolü
	cd mobile && npx tsc --noEmit
