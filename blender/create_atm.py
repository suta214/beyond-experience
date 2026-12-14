"""
Generate the assembled conceptual ATM.

    blender -b --factory-startup --python blender/create_atm.py [-- --no-preview]

Outputs:
    public/models/atm-machine.glb
    blender/source/atm-machine.blend
    blender/previews/atm-machine.png   (QA render, unless --no-preview)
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
    A.build_atm(M)
    C.export_glb("atm-machine.glb")
    if "--no-preview" not in args:
        C.render_preview("atm-machine.png", cam_location=(1.55, -2.7, 1.75), target=(0, 0, 0.88), lens=45)
        C.render_preview("atm-machine-front.png", cam_location=(0.0, -1.6, 1.3), target=(0, 0, 1.1), lens=40)
    C.save_blend("atm-machine.blend")


if __name__ == "__main__":
    main()
