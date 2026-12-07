#!/bin/bash
echo "=== Launching Fluid Motion Constellation Agents ==="

# Navigate to home directory or your agent workspace
cd "$HOME"

# Check for wire_constellation.sh or start the 27-agent stack
if [ -f "./wire_constellation.sh" ]; then
    echo "Running wire_constellation.sh in the background..."
    nohup ./wire_constellation.sh > constellation.log 2>&1 &
    echo "Constellation agents started. PID: $!"
elif [ -f "./start_agent_stack.sh" ]; then
    echo "Running start_agent_stack.sh in the background..."
    nohup ./start_agent_stack.sh > agents.log 2>&1 &
    echo "Agent stack started. PID: $!"
else
    echo "Searching for agent orchestration scripts..."
    # Fallback to starting node-based telemetry or agents if available
    if [ -f "dragon_node_telemetry.js" ]; then
        nohup node dragon_node_telemetry.js > telemetry.log 2>&1 &
        echo "Dragon node telemetry started in background."
    else
        echo "No default agent startup script found in home directory."
    fi
fi

echo "=== Agent Launch Sequence Complete ==="
