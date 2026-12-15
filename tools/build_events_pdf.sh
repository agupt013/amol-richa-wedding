#!/usr/bin/env bash
# Rebuild Amol-Richa-Wedding-Events.pdf from tools/events-schedule.html (needs Google Chrome).
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
google-chrome --headless=new --disable-gpu --allow-file-access-from-files --no-pdf-header-footer \
  --print-to-pdf="$root/Amol-Richa-Wedding-Events.pdf" "file://$root/tools/events-schedule.html" 2>/dev/null
pdfinfo "$root/Amol-Richa-Wedding-Events.pdf" | grep -E 'Pages|Page size'
