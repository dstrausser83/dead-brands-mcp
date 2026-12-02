#!/bin/bash
# Lane C relaunch for #2487 with Copilot auth from ~/.copilot-token (mode 600, value never printed).
cd /workspaces/dead-brands-mcp || exit 1
export COPILOT_GITHUB_TOKEN=$(cat ~/.copilot-token)
nohup copilot -p "$(cat TASK-2487.md)" --allow-all-tools > copilot-2487.log 2>&1 &
echo "COPILOT_LAUNCHED pid $!"
sleep 8
head -20 copilot-2487.log
