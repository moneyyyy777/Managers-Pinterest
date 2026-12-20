#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOST_PATH="$SCRIPT_DIR/artify-native-host.mjs"
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
umask 077

echo "Artify Studio — установка запуска сервисов из расширения"
echo
EXTENSION_ID="${1:-}"
if [[ -z "$EXTENSION_ID" ]]; then
    read -r -p "Введите ID расширения из chrome://extensions: " EXTENSION_ID
fi

if [[ ! "$EXTENSION_ID" =~ ^[a-p]{32}$ ]]; then
    echo "Ошибка: ID должен состоять из 32 символов от a до p."
    exit 1
fi

node --check "$HOST_PATH"
HOST_DIR="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
mkdir -p "$HOST_DIR"
# Chrome launched from Finder may have no Node.js on PATH.
NODE_BIN="$(node -p 'process.execPath')"
WRAPPER="$HOST_DIR/com.artify.studio.launcher.sh"
{
    echo '#!/bin/bash'
    printf 'export PATH=%q:"$PATH"\n' "$(dirname "$NODE_BIN")"
    printf 'exec %q %q\n' "$NODE_BIN" "$HOST_PATH"
} > "$WRAPPER"
chmod 700 "$WRAPPER"
node -e 'console.log(JSON.stringify({
    name: "com.artify.studio.launcher",
    description: "Artify Studio local services launcher",
    path: process.argv[1],
    type: "stdio",
    allowed_origins: [`chrome-extension://${process.argv[2]}/`]
}, null, 2))' "$WRAPPER" "$EXTENSION_ID" > "$HOST_DIR/com.artify.studio.launcher.json"

echo
echo "Готово. Перезагрузите расширение на chrome://extensions."
echo "После этого кнопка «Включить все сервисы» будет запускать 3333, 4321 и 3001."
