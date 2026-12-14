"""
Generate the AI infrastructure stage: server racks arranged around a core plinth.
The neural network itself is drawn procedurally by the web app above AI_Core.

    blender -b --factory-startup --python blender/create_ai_infrastructure.py [-- --no-preview]

Outputs:
    public/models/ai-infrastructure.glb
    blender/source/ai-infrastructure.blend
    blender/previews/ai-infrastructure.png
"""

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bpy  # noqa: E402

import bx_common as C  # noqa: E402


def rack_proto(M):
    w, d, h = 0.64, 1.05, 2.1
    parts = [
        C.rbox("cab", (w, d, h), (0, 0, h / 2), M["navy"], bevel=0.02),
        C.rbox("door", (w - 0.08, 0.02, h - 0.12), (0, -d / 2 - 0.005, h / 2), M["glass_black"], bevel=0.008),
        C.rbox("cap", (w + 0.02, d + 0.02, 0.05), (0, 0, h + 0.02), M["white"], bevel=0.015),
        C.rbox("plinth", (w - 0.04, d - 0.04, 0.06), (0, 0, 0.03), M["black"], bevel=0.01),
        C.rbox("strip_l", (0.012, 0.006, h - 0.3), (-w / 2 + 0.05, -d / 2 - 0.018, h / 2), M["copper_glow"], bevel=0),
        C.rbox("strip_r", (0.012, 0.006, h - 0.3), (w / 2 - 0.05, -d / 2 - 0.018, h / 2), M["copper_glow"], bevel=0),
    ]
    for i in range(14):
        z = 0.22 + i * 0.125
        parts.append(C.rbox("unit", (w - 0.16, 0.01, 0.09), (0, -d / 2 - 0.012, z), M["dark_steel"], bevel=0.004))
        parts.append(C.rbox("led", (0.02, 0.004, 0.01), (w / 2 - 0.13, -d / 2 - 0.018, z + 0.02), M["led"], bevel=0))
    return C.join(parts, "Rack_Proto")


def main():
    args = C.script_args()
    C.reset_scene()
    M = C.brand_materials()
    M["stage"] = C.material("BX_AI_Stage", "#F2F1F5", 0.0, 0.28, coat=0.5)
    root = C.empty("AI_Root")

    def adopt(o):
        C.set_parent(o, root)
        return o

    stage = [
        C.cylinder("stage", 7.2, 0.24, (0, 0, -0.12), M["stage"], segments=96),
        C.cylinder("stage_edge", 7.22, 0.03, (0, 0, -0.02), M["copper"], segments=96),
        C.cylinder("inner_ring", 2.3, 0.012, (0, 0, 0.006), M["copper_glow"], segments=96),
        C.cylinder("inner_disc", 2.26, 0.014, (0, 0, 0.004), M["light_grey"], segments=96),
    ]
    # radial light channels from the racks to the core ("data streams")
    for i in range(10):
        a = math.radians(-114 + i * 25.3) + math.pi / 2
        mid = 4.2
        stage.append(C.rbox("channel", (3.4, 0.03, 0.012), (math.cos(a) * mid, math.sin(a) * mid, 0.006),
                            M["copper_glow"], bevel=0, rotation=(0, 0, a)))
    adopt(C.join(stage, "AI_Stage"))

    core = [
        C.cylinder("core_base", 1.1, 0.5, (0, 0, 0.25), M["white"], segments=64),
        C.cylinder("core_band", 1.12, 0.05, (0, 0, 0.42), M["copper"], segments=64),
        C.cylinder("core_top", 0.95, 0.05, (0, 0, 0.525), M["deep_navy"], segments=64),
        C.cylinder("core_lens", 0.7, 0.012, (0, 0, 0.556), M["copper_glow"], segments=64),
    ]
    adopt(C.join(core, "AI_Core"))

    rack = rack_proto(M)
    rack.location = (0, 0, -50)
    n = 0
    for ring_r, count, spread in ((6.0, 18, 228),):
        for i in range(count):
            a_deg = -spread / 2 + i * spread / (count - 1)
            a = math.radians(a_deg)
            x, y = math.sin(a) * ring_r, math.cos(a) * ring_r
            r = C.instance(rack, f"AI_Rack_{n:02d}", (x, y, 0), rotation_z=-a)
            adopt(r)
            n += 1
    bpy.data.objects.remove(rack, do_unlink=True)

    # overhead cable tray arcs
    bpy.ops.mesh.primitive_torus_add(major_radius=5.2, minor_radius=0.022, major_segments=128,
                                     minor_segments=8, location=(0, 0, 2.35))
    tray = bpy.context.active_object
    tray.name = "AI_CableRing"
    tray.data.materials.append(M["copper"])
    tray.data.shade_smooth()
    adopt(tray)

    C.export_glb("ai-infrastructure.glb")
    if "--no-preview" not in args:
        C.render_preview("ai-infrastructure.png", cam_location=(0, -11.5, 5.2), target=(0, 1.5, 0.8), lens=30)
    C.save_blend("ai-infrastructure.blend")


if __name__ == "__main__":
    main()
