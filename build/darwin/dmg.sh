#!/bin/sh
# Packs build/bin/tanazol.app into a .dmg. Needs macOS and Python 3.11+.
# Run after `wails build`:
#   build/darwin/dmg.sh Tanazol.dmg
set -eu
venv="$(mktemp -d)"
trap 'rm -rf "$venv"' EXIT
python3 -m venv "$venv"
"$venv/bin/pip" install --quiet dmgbuild==2.0.0
"$venv/bin/dmgbuild" -s build/darwin/dmg.py -D app=build/bin/tanazol.app Tanazol "$1"
hdiutil verify "$1"
