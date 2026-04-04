#!/usr/bin/env bash
# Apollo-0.1 — Geliştirme ortamı kurulum scripti
# Kullanım: bash scripts/setup.sh
set -euo pipefail

ENV_TARGET="backend/.env"
ENV_EXAMPLE="backend/.env.example"

echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║         Apollo-0.1 — Geliştirme Ortamı Kurulumu          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# ── 1. .env dosyası kontrolü ─────────────────────────────────────────────────
if [ -f "$ENV_TARGET" ]; then
  echo "✅  $ENV_TARGET zaten mevcut — atlanıyor."
  echo "    Sıfırdan oluşturmak için: rm $ENV_TARGET && bash scripts/setup.sh"
else
  echo "📋  $ENV_EXAMPLE → $ENV_TARGET kopyalanıyor..."
  cp "$ENV_EXAMPLE" "$ENV_TARGET"

  # ── 2. Otomatik anahtar üretimi ────────────────────────────────────────────
  JWT_SECRET=$(node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
  JWT_REFRESH_SECRET=$(node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
  ENCRYPTION_KEY=$(node -e "process.stdout.write(require('crypto').randomBytes(32).toString('utf8').replace(/[^a-zA-Z0-9]/g,'x').slice(0,32))")
  ENCRYPTION_IV=$(node -e "process.stdout.write(require('crypto').randomBytes(16).toString('utf8').replace(/[^a-zA-Z0-9]/g,'x').slice(0,16))")

  # Anahtar değerlerini .env içine yaz
  sed -i "s|your-very-secure-jwt-secret-key-change-in-production|${JWT_SECRET}|g" "$ENV_TARGET"
  sed -i "s|your-very-secure-refresh-secret-key|${JWT_REFRESH_SECRET}|g" "$ENV_TARGET"
  sed -i "s|your-32-char-encryption-key-here|${ENCRYPTION_KEY}|g" "$ENV_TARGET"
  sed -i "s|your-16-char-iv-here|${ENCRYPTION_IV}|g" "$ENV_TARGET"

  echo ""
  echo "🔑  Kriptografik anahtarlar otomatik üretildi:"
  echo "    JWT_SECRET          ✓"
  echo "    JWT_REFRESH_SECRET  ✓"
  echo "    ENCRYPTION_KEY      ✓"
  echo "    ENCRYPTION_IV       ✓"
fi

# ── 3. Anthropic API anahtarı kontrolü ──────────────────────────────────────
if grep -q "your-anthropic-api-key-here" "$ENV_TARGET" 2>/dev/null; then
  echo ""
  echo "⚠️   ANTHROPIC_API_KEY henüz girilmemiş!"
  echo "    1. https://console.anthropic.com adresine gidin"
  echo "    2. API anahtarınızı kopyalayın"
  echo "    3. $ENV_TARGET dosyasını açıp şu satırı düzenleyin:"
  echo "       ANTHROPIC_API_KEY=your-anthropic-api-key-here"
  echo "    4. Değeri gerçek anahtarınızla değiştirin"
fi

# ── 4. Bağımlılık kurulumu ───────────────────────────────────────────────────
echo ""
echo "📦  Backend bağımlılıkları kuruluyor..."
(cd backend && npm install --silent)
echo "✅  Backend hazır."

echo ""
echo "📦  Mobile bağımlılıkları kuruluyor..."
(cd mobile && npm install --silent)
echo "✅  Mobile hazır."

# ── 5. Son mesaj ─────────────────────────────────────────────────────────────
echo ""
echo "╔══════════════════════════════════════════════════════════╗"
echo "║  Kurulum tamamlandı! Sonraki adımlar:                    ║"
echo "║                                                          ║"
echo "║  1. backend/.env içine ANTHROPIC_API_KEY ekle            ║"
echo "║  2. make backend   → API sunucusunu başlat               ║"
echo "║  3. make mobile    → Expo geliştirme sunucusu            ║"
echo "║  4. make test-backend → Testleri çalıştır                ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""
