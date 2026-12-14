"""
Generate the exploded-view reference of the conceptual ATM.

    blender -b --factory-startup --python blender/create_atm_exploded.py [-- --no-preview]

The web app animates the explosion at runtime from the `explode` extras stored
on each part of atm-machine.glb; this file is the static, fully exploded
reference (useful for presentations, QA and as a lightweight alternative).

Outputs:
    public/models/atm-exploded.glb
    blender/source/atm-exploded.blend
    blender/previews/atm-exploded.png
"""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bx_atm as A  # noqa: E402
import bx_common as C  # noqa: E402


def main():
    args = C.script_args()
    C.reset_scene()
    M = C.brand_materials()
    _root, parts = A.build_atm(M)
    for key, obj in parts.items():
        dx, dy, dz = A.EXPLODE[key]
        obj.location = (obj.location.x + dx, obj.location.y + dy, obj.location.z + dz)
    C.export_glb("atm-exploded.glb")
    if "--no-preview" not in args:
        C.render_preview("atm-exploded.png", cam_location=(3.2, -3.4, 2.2), target=(0, -0.45, 0.95), lens=40)
    C.save_blend("atm-exploded.blend")


if __name__ == "__main__":
    main()
