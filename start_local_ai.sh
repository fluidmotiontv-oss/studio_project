#!/usr/bin/env bash
set -euo pipefail

LLAMA_DIR="$HOME/.local/lib/llama.cpp"
LLAMA_BIN="$LLAMA_DIR/llama-server"
MANIFEST="$HOME/.ollama/models/manifests/registry.ollama.ai/library/qwen2.5/1.5b"

if [ ! -x "$LLAMA_BIN" ]; then
  echo "[LocalAI] llama-server binary not found at $LLAMA_BIN" >&2
  exit 1
fi

MODEL_PATH=$(python3 - "$MANIFEST" << 'PYEOF'
import json, os, sys
manifest = sys.argv[1]
if os.path.exists(manifest):
    data = json.load(open(manifest))
    for layer in data.get("layers", []):
        if layer.get("mediaType") == "application/vnd.ollama.image.model":
            digest = layer["digest"].replace(":", "-")
            p = os.path.expanduser(f"~/.ollama/models/blobs/{digest}")
            if os.path.exists(p):
                print(p)
                sys.exit(0)
sys.exit(1)
PYEOF
)

export LD_LIBRARY_PATH="$LLAMA_DIR:${LD_LIBRARY_PATH:-}"
exec "$LLAMA_BIN" \
  --model "$MODEL_PATH" \
  --alias "qwen2.5:1.5b" \
  --host 127.0.0.1 \
  --port 11434 \
  --ctx-size 8192 \
  --parallel 2 \
  --kv-unified \
  --cont-batching \
  --n-gpu-layers 99 \
  --flash-attn on \
  --cache-type-k q8_0 \
  --cache-type-v q8_0 \
  --batch-size 512 \
  --ubatch-size 256 \
  --cache-reuse 64 \
  --cache-ram 1024 \
  --slot-prompt-similarity 0.5 \
  --threads 3 \
  --threads-batch 4 \
  --metrics
