#!/usr/bin/env bash
# Run on the Vultr VPS (as root) to deploy the latest GitHub main build.
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/farid23-dev/imfarid.git}"
BRANCH="${BRANCH:-main}"
APP_DIR="${APP_DIR:-/var/www/imfarid}"
WEB_DIR="${WEB_DIR:-}" # auto-detect from nginx if empty

echo "==> Detecting site root..."
if [[ -z "$WEB_DIR" ]]; then
  if command -v nginx >/dev/null 2>&1; then
    WEB_DIR="$(nginx -T 2>/dev/null | awk '
      /server_name/ && /imfarid\.com/ { in_server=1 }
      in_server && /[[:space:]]root[[:space:]]/ {
        gsub(/;/, "", $2); print $2; exit
      }
      in_server && /^[[:space:]]*}/ { in_server=0 }
    ' || true)"
  fi
fi

# Common fallbacks
for candidate in "$WEB_DIR" /var/www/imfarid/frontend/dist /var/www/html /var/www/imfarid.com /usr/share/nginx/html; do
  if [[ -n "$candidate" && -d "$candidate" ]]; then
    WEB_DIR="$candidate"
    break
  fi
done

if [[ -z "${WEB_DIR:-}" ]]; then
  echo "Could not auto-detect web root. Set WEB_DIR=/path/to/static and re-run."
  echo "Nginx server blocks:"
  nginx -T 2>/dev/null | grep -E 'server_name|root ' | head -40 || true
  exit 1
fi

echo "WEB_DIR=$WEB_DIR"
echo "APP_DIR=$APP_DIR"

echo "==> Ensuring Node.js..."
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
node -v
npm -v

echo "==> Syncing repo..."
if [[ -d "$APP_DIR/.git" ]]; then
  git -C "$APP_DIR" fetch origin
  git -C "$APP_DIR" checkout "$BRANCH"
  git -C "$APP_DIR" pull --ff-only origin "$BRANCH"
else
  mkdir -p "$(dirname "$APP_DIR")"
  git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
fi

echo "==> Preparing backend deps + AVIF companions before publishing frontend..."
if [[ -d "$APP_DIR/backend" ]]; then
  cd "$APP_DIR/backend"
  npm ci || npm install
  echo "==> Generating AVIF companions for project uploads (best-effort)..."
  npm run generate:avif || echo "AVIF companion generation skipped"
fi

echo "==> Building frontend..."
cd "$APP_DIR/frontend"
# Preserve existing production env if present
if [[ ! -f .env && -f .env.example ]]; then
  cp .env.example .env
fi
npm ci || npm install
npm run build

echo "==> Publishing dist to $WEB_DIR..."
# If WEB_DIR is the dist folder inside the repo, build already updated it
if [[ "$(cd "$WEB_DIR" && pwd)" != "$(cd "$APP_DIR/frontend/dist" && pwd)" ]]; then
  rsync -a --delete "$APP_DIR/frontend/dist/" "$WEB_DIR/"
fi

echo "==> Restarting backend if present..."
if [[ -d "$APP_DIR/backend" ]]; then
  cd "$APP_DIR/backend"
  if command -v pm2 >/dev/null 2>&1; then
    pm2 restart imfarid-api --update-env 2>/dev/null || pm2 restart all --update-env 2>/dev/null || true
    pm2 save 2>/dev/null || true
  elif command -v systemctl >/dev/null 2>&1; then
    systemctl restart imfarid 2>/dev/null || systemctl restart imfarid-api 2>/dev/null || true
  fi
fi

if command -v nginx >/dev/null 2>&1; then
  nginx -t && systemctl reload nginx || true
fi

echo "==> Done. Hard-refresh https://imfarid.com (Cmd+Shift+R)."
ls -la "$WEB_DIR" | head
