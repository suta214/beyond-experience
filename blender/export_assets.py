"""
Regenerate every 3D asset of Beyond Experience.

From the project root (PowerShell):

    & "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b --factory-startup `
        --python blender/export_assets.py -- [--no-preview]

Each generator runs in its own Blender process (clean scene, no state leaks).
The script then verifies that every expected GLB exists and is non-empty, and
exits with a non-zero code if any is missing.
"""

import os
import subprocess
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

JOBS = [
    ("create_atm.py", "atm-machine.glb"),
    ("create_atm_exploded.py", "atm-exploded.glb"),
    ("create_banking_city.py", "banking-city.glb"),
    ("create_control_room.py", "control-room.glb"),
    ("create_ai_infrastructure.py", "ai-infrastructure.glb"),
]


def main():
    extra = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    blender = bpy.app.binary_path
    failures = []
    for script, glb in JOBS:
        print(f"\n[scene] ==== {script} ====")
        cmd = [blender, "-b", "--factory-startup", "--python", os.path.join(HERE, script), "--", *extra]
        result = subprocess.run(cmd, cwd=ROOT)
        out = os.path.join(ROOT, "public", "models", glb)
        ok = result.returncode == 0 and os.path.exists(out) and os.path.getsize(out) > 0
        print(f"[scene] {glb}: {'OK' if ok else 'FAILED'}")
        if not ok:
            failures.append(glb)
    if failures:
        print(f"[scene] Missing or failed assets: {', '.join(failures)}")
        sys.exit(1)
    print("[scene] All assets generated.")


if __name__ == "__main__":
    main()
