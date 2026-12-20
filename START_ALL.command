#!/usr/bin/env bash

set -eu
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "=========================================================="
echo "🚀 Artify Studio — запуск всех локальных сервисов"
echo "=========================================================="

exec /bin/bash "$DIR/start_all_background.sh" --wait
