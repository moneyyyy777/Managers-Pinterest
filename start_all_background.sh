#!/usr/bin/env bash

# Pinterest Workspace & Artify Studio — Silent Background Launcher for macOS
set -eu
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"

LOG_DIR="$HOME/Library/Logs"
mkdir -p "$LOG_DIR"

echo "=== Artify background launch: $(date) ===" >> "$LOG_DIR/artify_services.log"

if ! node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || major === 22 && minor >= 12 ? 0 : 1)'; then
    echo "Для запуска нужен Node.js 22.12 или новее." >&2
    exit 1
fi

SITE="$DIR/Websites/CloudFlare/artify-studio"
failed=0
start() {
    local port="$1" dir="$2" log="$LOG_DIR/artify_$3.log" entry="$4"
    shift 4
    if lsof -nP -iTCP:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "Порт $port уже занят, повторный запуск пропущен."
        return
    fi
    if [[ ! -f "$dir/$entry" ]]; then
        echo "Порт $port: отсутствует $dir/$entry. Проверьте установку зависимостей." >&2
        failed=1
        return
    fi
    echo "Запуск :$port — $log"
    (
        cd "$dir"
        nohup node "$entry" "$@" </dev/null >>"$log" 2>&1 &
    )
}

start 3333 "$SITE" admin scripts/admin/server.js
start 4321 "$SITE" site node_modules/astro/bin/astro.mjs dev --port 4321 --host
start 3001 "$DIR/manager_gui" studio node_modules/next/dist/bin/next dev -p 3001

if [[ "${1:-}" == --wait ]]; then
    ready() {
        local url="http://127.0.0.1:$1$2" deadline=$((SECONDS + 35))
        until curl --noproxy '*' -fs --max-time 4 "$url" >/dev/null; do
            if (( SECONDS >= deadline )); then
                echo "Нет ответа :$1. Журнал: $LOG_DIR/artify_$3.log" >&2
                return 1
            fi
            sleep 1
        done
        echo "Готово: http://localhost:$1"
    }
    ready 3333 /api/health admin & admin=$!
    ready 4321 / site & site=$!
    ready 3001 / studio & studio=$!
    for pid in "$admin" "$site" "$studio"; do
        wait "$pid" || failed=1
    done
    if (( failed == 0 )); then echo "Все сервисы работают. Окно можно закрыть."; fi
fi
exit "$failed"
