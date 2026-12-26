"""Run local workflows with the same Playwright CLI as the phase runners."""

import json
import os
import subprocess
import sys
import tempfile
import uuid
from contextlib import contextmanager
from pathlib import Path

from booking_fixture import ROOT, RUNTIME

CLI = Path(os.environ.get("PWCLI", Path.home() / ".codex/skills/playwright/scripts/playwright_cli.sh"))


def require_validation():
    status = subprocess.run([sys.executable, "scripts/run-validation.py", "status"], cwd=ROOT,
                            check=True, capture_output=True, text=True, timeout=15)
    lines = status.stdout.strip().splitlines()
    if not lines or not all("owned/running=True" in line for line in lines):
        raise RuntimeError("Start the local validation stack and complete Phase 1 first.")
    if not (RUNTIME / "browser-fixtures.json").exists():
        raise RuntimeError("Missing the local Phase 1 browser fixture.")
    if not CLI.is_file():
        raise RuntimeError("Set PWCLI to the Playwright CLI wrapper.")


@contextmanager
def session():
    name = "reg-" + uuid.uuid4().hex[:10]

    def invoke(*args):
        result = subprocess.run([str(CLI), "-s=" + name, *args], cwd=ROOT,
                                text=True, capture_output=True, timeout=100)
        if result.returncode:
            raise RuntimeError(f"Playwright CLI {args[0]} failed with exit {result.returncode}")
        return result.stdout

    def run(workflow, fixture):
        source = workflow.replace("__FIXTURE__", json.dumps(fixture, ensure_ascii=False))
        with tempfile.NamedTemporaryFile(mode="w", dir=RUNTIME, suffix=".js", encoding="utf-8") as script:
            script.write(source)
            script.flush()
            output = invoke("run-code", "--filename", script.name)
        # CLI output also contains the full command including the fixture. Keep only its result.
        if "### Result" not in output:
            message = output.partition("### Error")[2].strip().splitlines()
            raise RuntimeError("Missing Playwright result. " + (message[0][:160] if message else ""))
        value, _ = json.JSONDecoder().raw_decode(output.split("### Result", 1)[1].lstrip())
        return value

    try:
        invoke("open", "http://localhost:14200/home")
        invoke("snapshot")
        yield run
    finally:
        invoke("close")
