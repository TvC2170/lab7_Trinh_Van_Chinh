#!/usr/bin/env bash
set -euo pipefail
mkdir -p screenshots
rm -f screenshots/01-docker-ps.png
xvfb-run -a -s '-screen 0 1920x1080x24' bash -c '
  xterm -geometry 160x42+0+0 -fa "DejaVu Sans Mono" -fs 11 -title "Lab 7 | Docker services" \
    -e bash -lc '\''cat results/docker-ps.log; sleep 3'\'' &
  sleep 2
  scrot -z screenshots/01-docker-ps.png
  wait
'
