#!/usr/bin/env python3
"""
Dragon 9 Offline Task Queue & Local GPU Worker
Processes AI prompts (Quadro P620 llama-server :11434), media audits,
integrity checks, and SecretaryBot sweeps 100% offline with zero internet.
"""
import argparse
import fcntl
import json
import os
import subprocess
import sys
import time
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path

QUEUE_FILE = Path.home() / "FluidMotion_Sovereign_Node" / "sovereign_core" / "offline_tasks.json"
LOCK_FILE = Path("/tmp/d9_offline_worker.lock")
LOCAL_AI_URL = "http://127.0.0.1:11434/v1/chat/completions"

SYSTEM_PROMPT = (
    "You are the Fluid Motion TV Dragon 9 Offline Studio Engine running locally on West Coast, New Zealand (Tauranganui). "
    "Ground all advice in Fluid Motion TV's ecosystem: Aetheria 3D Books (Dr. Agonine), FlowTouch 3D Mall, "
    "USD 3/9 harmonic tiers ($3-$5400, PayPal fluidmotion.tv@gmail.com), Deniro 9 tokens, 432Hz/528Hz tuning, "
    "and 26x54m + 18m Apex cycles. Deliver clear, concise, structured results."
)


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load_queue() -> list:
    if not QUEUE_FILE.exists():
        return []
    try:
        data = json.loads(QUEUE_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def save_queue(tasks: list) -> None:
    QUEUE_FILE.parent.mkdir(parents=True, exist_ok=True)
    tmp = QUEUE_FILE.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(tasks, indent=2), encoding="utf-8")
    os.replace(tmp, QUEUE_FILE)


def run_ai_prompt(prompt: str) -> tuple[str, str]:
    payload = json.dumps({
        "model": "qwen2.5:1.5b",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
        "max_tokens": 512,
        "temperature": 0.5,
        "top_p": 0.9,
        "repeat_penalty": 1.08,
        "cache_prompt": True,
    }).encode("utf-8")
    req = urllib.request.Request(
        LOCAL_AI_URL,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        body = json.loads(resp.read().decode("utf-8"))
    content = body["choices"][0]["message"]["content"].strip()
    return "Local GPU (qwen2.5:1.5b)", content


def run_agent_task(payload: str) -> tuple[str, str]:
    """Dispatch payload via the 27-agent Kimi router. Supports optional 'AgentName: prompt' syntax."""
    agent_arg = []
    prompt_text = payload
    if ":" in payload:
        maybe_agent, rest = payload.split(":", 1)
        if maybe_agent.strip().isalpha() and len(maybe_agent.strip()) <= 16 and rest.strip():
            agent_arg = ["--agent", maybe_agent.strip()]
            prompt_text = rest.strip()
    cmd = [
        "/usr/bin/python3",
        str(Path.home() / "unified-studio" / "agents" / "agent_dispatcher.py"),
        "ask",
        prompt_text,
        *agent_arg,
        "--json",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if res.returncode != 0:
        raise RuntimeError(f"Agent dispatcher exited {res.returncode}: {res.stderr[-400:]}")
    data = json.loads(res.stdout)
    agent_label = f"Agent {data['agent']['name']} ({data.get('engine', 'Local GPU')})"
    return agent_label, data.get("reply", "")


def run_subprocess_task(cmd: list[str], cwd: str | None = None) -> tuple[str, str]:
    res = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=180)
    out = (res.stdout + ("\n" + res.stderr if res.stderr else "")).strip()
    if res.returncode != 0:
        raise RuntimeError(f"Exit {res.returncode}: {out[-600:]}")
    return "Local Engine", out[-1600:] or "Completed cleanly."


def execute_task(task: dict) -> tuple[str, str]:
    t_type = task.get("type", "ai_prompt")
    payload = str(task.get("payload", "")).strip()
    if t_type == "ai_prompt":
        if not payload:
            raise ValueError("Empty prompt.")
        return run_ai_prompt(payload)
    if t_type == "agent_task":
        if not payload:
            raise ValueError("Empty agent task payload.")
        return run_agent_task(payload)
    if t_type == "manifest_verify":
        return run_subprocess_task([str(Path.home() / "FluidMotion_Sovereign_Node/trust-accountant/d9_auto_verify.sh")])
    if t_type == "secretary_sweep":
        return run_subprocess_task(["/usr/bin/python3", str(Path.home() / "FluidMotion_Sovereign_Node/secretary_bot/secretary_runner.py")])
    if t_type == "media_audit":
        return run_subprocess_task([
            str(Path.home() / "studio_project/.venv/bin/python3"),
            "-c",
            "import json, importlib; m = importlib.import_module('3way_media_auditor'); print(json.dumps(m.run_audit(), indent=2)[:1500])",
        ], cwd=str(Path.home() / "studio_project"))
    if t_type == "ai_studio_finish":
        return run_subprocess_task([
            "/usr/bin/python3",
            str(Path.home() / "studio_project/d9_aistudio_finisher.py"),
            "--wire",
            "--build",
        ])
    raise ValueError(f"Unsupported offline task type: {t_type}")


def cmd_add(task_type: str, payload: str) -> dict:
    tasks = load_queue()
    item = {
        "id": uuid.uuid4().hex[:8],
        "type": task_type,
        "payload": payload,
        "status": "pending",
        "created_at": now_iso(),
        "started_at": None,
        "finished_at": None,
        "duration_s": None,
        "engine": None,
        "result": None,
        "error": None,
    }
    tasks.insert(0, item)
    save_queue(tasks[:100])
    print(json.dumps(item, indent=2))
    return item


def cmd_run(quiet_if_empty: bool = False) -> int:
    with open(LOCK_FILE, "w") as lf:
        try:
            fcntl.flock(lf.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            if not quiet_if_empty:
                print("[d9-task] Worker already running.")
            return 0

        tasks = load_queue()
        pending = [t for t in reversed(tasks) if t.get("status") == "pending"]
        if not pending:
            if not quiet_if_empty:
                print("[d9-task] No pending offline tasks.")
            return 0

        processed = 0
        for task in pending:
            task["status"] = "running"
            task["started_at"] = now_iso()
            save_queue(tasks)
            t0 = time.monotonic()
            try:
                engine, result = execute_task(task)
                task["status"] = "done"
                task["engine"] = engine
                task["result"] = result
                task["error"] = None
            except Exception as exc:
                task["status"] = "failed"
                task["error"] = str(exc)
            task["finished_at"] = now_iso()
            task["duration_s"] = round(time.monotonic() - t0, 2)
            save_queue(tasks)
            processed += 1
            print(f"[d9-task] {task['id']} ({task['type']}) -> {task['status']} in {task['duration_s']}s")
        return processed


def cmd_list() -> None:
    tasks = load_queue()
    if not tasks:
        print("No offline tasks queued yet.")
        return
    for t in tasks[:20]:
        preview = (t.get("payload") or t.get("type") or "")[:64]
        print(f"{t['id']} | {t['status']:7s} | {t['type']:15s} | {t.get('duration_s') or '-':>5}s | {preview}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Dragon 9 Offline Task Queue & Local GPU Worker")
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_add = sub.add_parser("add", help="Queue an offline task")
    p_add.add_argument("type", choices=["ai_prompt", "agent_task", "manifest_verify", "secretary_sweep", "media_audit", "ai_studio_finish"])
    p_add.add_argument("payload", nargs="?", default="")
    p_run = sub.add_parser("run", help="Process all pending offline tasks locally")
    p_run.add_argument("--quiet", action="store_true")
    sub.add_parser("list", help="List queued and completed offline tasks")

    args = parser.parse_args()
    if args.cmd == "add":
        cmd_add(args.type, args.payload)
    elif args.cmd == "run":
        cmd_run(quiet_if_empty=args.quiet)
    elif args.cmd == "list":
        cmd_list()


if __name__ == "__main__":
    main()
