#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v node >/dev/null 2>&1 || { echo "Node.js belum terpasang di PATH."; exit 1; }
command -v ffmpeg >/dev/null 2>&1 || { echo "FFmpeg belum terpasang di PATH."; exit 1; }
node engine/render.js
