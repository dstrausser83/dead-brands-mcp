#!/bin/bash
# Lane C launch for #2487 — runs INSIDE codespace perry-lane-c, after checkout of copilot/2487.
set -x
cd /workspaces/dead-brands-mcp || exit 1
git branch --show-current
node --check worker/st-roast-roulette.js && echo BASELINE_OK
sha256sum worker/st-roast-roulette.js
PROMPT=$(cat TASK-2487.md)
nohup copilot -p "$PROMPT" --allow-all-tools > copilot-2487.log 2>&1 &
echo "COPILOT_LAUNCHED pid $!"
sleep 5
tail -5 copilot-2487.log || true
