#!/usr/bin/env bash
# Thin wrapper — the real work is in optimize-images.py (Python + Pillow).
# Usage:  bash scripts/optimize-images.sh
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec python3 "$DIR/optimize-images.py"
