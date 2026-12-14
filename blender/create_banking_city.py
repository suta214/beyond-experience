"""
Generate the miniature connected banking city (architectural-model style).

    blender -b --factory-startup --python blender/create_banking_city.py [-- --no-preview]

Layout (block grid, hub and ATM positions) is read from src/data/city-layout.json,
which the web app also reads — one source of truth for interactive markers.

Outputs:
    public/models/banking-city.glb
    blender/source/banking-city.blend
    blender/previews/banking-city.png
"""

import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bpy  # noqa: E402

import bx_common as C  # noqa: E402


def b(x, z, y=0.0):
    """three.js (x, y-up, z) -> Blender (x, -z, y)."""
    return (x, -z, y)


def load_layout():
    with open(os.path.join(C.DATA_DIR, "city-layout.json"), encoding="utf-8") as f:
        return json.load(f)


def city_materials(M):
    M["asphalt"] = C.material("BX_City_Road", "#D5D4DD", 0.0, 0.85)
    M["walk"] = C.material("BX_City_Sidewalk", "#F1F0F4", 0.0, 0.8)
    M["model"] = C.material("BX_City_Model", "#FBFAF8", 0.0, 0.55)
    M["glass"] = C.material("BX_City_Glass", "#C9C8D8", 0.6, 0.12)
    M["lane"] = C.material("BX_City_Lane", "#FFFFFF", 0.0, 0.6)
    M["plinth"] = C.material("BX_City_Plinth", "#ECEBF0", 0.0, 0.45, coat=0.3)
    return M


def tower(name, x, z, w, d, h, M, rng, style):
    parts = []
    bx, by, _ = b(x, z)
    if style == "glass":
        parts.append(C.rbox("core", (w * 0.96, d * 0.96, h), (bx, by, h / 2), M["glass"], bevel=0.04))
        floors = int(h / 0.42)
        for i in range(1, floors):
            parts.append(C.rbox("slab", (w, d, 0.06), (bx, by, i * 0.42), M["model"], bevel=0.015))
        parts.append(C.rbox("crown", (w * 0.7, d * 0.7, 0.22), (bx, by, h + 0.11), M["copper"], bevel=0.03))
    elif style == "fins":
        parts.append(C.rbox("core", (w, d, h), (bx, by, h / 2), M["model"], bevel=0.05))
        n = max(3, int(w / 0.45))
        for i in range(n):
            fx = bx - w / 2 + (i + 0.5) * w / n
            parts.append(C.rbox("fin", (0.07, 0.16, h * 0.92), (fx, by - d / 2 - 0.06, h * 0.48), M["navy"], bevel=0.02))
            parts.append(C.rbox("fin", (0.07, 0.16, h * 0.92), (fx, by + d / 2 + 0.06, h * 0.48), M["navy"], bevel=0.02))
        parts.append(C.rbox("roof", (w * 0.5, d * 0.5, 0.3), (bx, by, h + 0.15), M["light_grey"], bevel=0.04))
    elif style == "bank":
        parts.append(C.rbox("podium", (w, d, 0.35), (bx, by, 0.175), M["model"], bevel=0.04))
        parts.append(C.rbox("hall", (w * 0.84, d * 0.84, h - 0.35), (bx, by, 0.35 + (h - 0.35) / 2), M["glass"], bevel=0.04))
        parts.append(C.rbox("cornice", (w * 0.96, d * 0.96, 0.18), (bx, by, h + 0.09), M["model"], bevel=0.04))
        parts.append(C.rbox("band", (w * 0.97, d * 0.97, 0.04), (bx, by, h - 0.02), M["copper"], bevel=0.01))
        cols = max(4, int(w / 0.6))
        for i in range(cols):
            cx = bx - w * 0.42 + i * (w * 0.84) / (cols - 1)
            parts.append(C.cylinder("col", 0.07, h - 0.35, (cx, by - d * 0.46, 0.35 + (h - 0.35) / 2), M["model"], segments=12))
    else:  # stepped
        h1, h2 = h * 0.6, h * 0.4
        parts.append(C.rbox("base", (w, d, h1), (bx, by, h1 / 2), M["model"], bevel=0.05))
        parts.append(C.rbox("upper", (w * 0.66, d * 0.66, h2), (bx, by, h1 + h2 / 2), M["glass"], bevel=0.05))
        parts.append(C.rbox("line", (w * 1.01, d * 1.01, 0.05), (bx, by, h1 - 0.25), M["navy"], bevel=0.01))
    return C.join(parts, name)


def tree_proto(M):
    trunk = C.cylinder("trunk", 0.05, 0.5, (0, 0, 0.25), M["light_grey"], segments=8)
    crown = C.sphere("crown", 0.38, (0, 0, 0.78), M["model"], segments=14, rings=8)
    return C.join([trunk, crown], "Tree_Proto")


def kiosk_proto(M):
    """Low-poly ATM kiosk for the city (≈0.55 scale of the hero ATM)."""
    s = 0.55
    p = [
        C.rbox("k_body", (0.64 * s, 0.70 * s, 1.55 * s), (0, 0, 0.8 * s), M["white"], bevel=0.02),
        C.rbox("k_cheek_l", (0.06 * s, 0.76 * s, 1.6 * s), (-0.35 * s, 0, 0.8 * s), M["navy"], bevel=0.015),
        C.rbox("k_cheek_r", (0.06 * s, 0.76 * s, 1.6 * s), (0.35 * s, 0, 0.8 * s), M["navy"], bevel=0.015),
        C.rbox("k_roof", (0.80 * s, 0.82 * s, 0.06 * s), (0, 0, 1.63 * s), M["white"], bevel=0.015),
        C.rbox("k_screen", (0.34 * s, 0.02 * s, 0.26 * s), (0, -0.36 * s, 1.22 * s), M["screen"], bevel=0.005),
        C.rbox("k_shelf", (0.6 * s, 0.16 * s, 0.03 * s), (0, -0.42 * s, 0.98 * s), M["satin"], bevel=0.008),
        C.rbox("k_glow", (0.5 * s, 0.01 * s, 0.012 * s), (0, -0.36 * s, 1.50 * s), M["copper_glow"], bevel=0),
    ]
    return C.join(p, "CityATM_Proto")


def main():
    args = C.script_args()
    C.reset_scene()
    L = load_layout()
    M = city_materials(C.brand_materials())
    rng = random.Random(20261211)
    pitch, block, road = L["pitch"], L["blockSize"], L["roadWidth"]
    extent = pitch * 1.5 + road / 2  # 19.5

    root = C.empty("City_Root")

    # ---------------------------------------------------------- base & streets
    base = [
        C.rbox("plinth", (extent * 2 + 3, extent * 2 + 3, 0.8), (0, 0, -0.45), M["plinth"], bevel=0.25),
        C.rbox("edge", (extent * 2 + 3.06, extent * 2 + 3.06, 0.05), (0, 0, -0.12), M["copper"], bevel=0.02),
        C.rbox("roads", (extent * 2, extent * 2, 0.1), (0, 0, -0.05), M["asphalt"], bevel=0.02),
    ]
    lanes = []
    for i in (-1.5, -0.5, 0.5, 1.5):
        c = i * pitch
        for k in range(-9, 10):
            t = k * 2.1
            if any(abs(t - j * pitch) < 2.4 for j in (-1, 0, 1)):
                continue
            lanes.append(C.rbox("lane", (0.07, 0.9, 0.012), (c, t, 0.004), M["lane"], bevel=0))
            lanes.append(C.rbox("lane", (0.9, 0.07, 0.012), (t, c, 0.004), M["lane"], bevel=0))
    streets = C.join(base + lanes, "City_Ground")
    C.set_parent(streets, root)

    # ---------------------------------------------------------- blocks
    tree_src = tree_proto(M)
    tree_src.location = (0, 0, -50)
    styles = ["glass", "fins", "stepped", "glass", "fins", "bank"]
    building_idx = 0
    tree_idx = 0
    for gi in (-1, 0, 1):
        for gj in (-1, 0, 1):
            cx, cz = gi * pitch, gj * pitch
            bx, by, _ = b(cx, cz)
            walk = C.rbox(f"Block_{gi + 1}{gj + 1}", (block, block, 0.12), (bx, by, 0.06), M["walk"], bevel=0.12)
            C.set_parent(walk, root)
            if gi == 0 and gj == 0:
                continue  # hub plaza handled below
            # bank on the road-facing side of the block where ATMs sit
            lots = [(-2.2, -2.2, 3.6, 3.6), (2.2, -2.2, 3.4, 3.4), (-2.2, 2.2, 3.4, 3.4), (2.2, 2.2, 3.6, 3.6)]
            rng.shuffle(lots)
            for li, (ox, oz, w, d) in enumerate(lots[:3]):
                style = styles[(building_idx + li) % len(styles)]
                if li == 0 and (gi + gj) % 2 == 0:
                    style = "bank"
                h = {"bank": rng.uniform(1.6, 2.1), "glass": rng.uniform(4.0, 7.5),
                     "fins": rng.uniform(3.0, 5.5), "stepped": rng.uniform(2.6, 4.2)}[style]
                t = tower(f"Building_{building_idx:02d}", cx + ox, cz + oz, w * rng.uniform(0.85, 1.0),
                          d * rng.uniform(0.85, 1.0), h, M, rng, style)
                C.set_parent(t, root)
                building_idx += 1
            ox, oz, _, _ = lots[3]
            for k in range(3):
                tx, tz = cx + ox + rng.uniform(-1.2, 1.2), cz + oz + rng.uniform(-1.2, 1.2)
                tr = C.instance(tree_src, f"Tree_{tree_idx:02d}", b(tx, tz, 0.12), scale=rng.uniform(0.8, 1.25))
                C.set_parent(tr, root)
                tree_idx += 1

    # ---------------------------------------------------------- supervision hub
    hx, hz = L["hub"]["x"], L["hub"]["z"]
    hb = b(hx, hz)
    hub = [
        C.cylinder("podium", 3.4, 0.24, (hb[0], hb[1], 0.24), M["model"], segments=64),
        C.cylinder("podium_line", 3.42, 0.03, (hb[0], hb[1], 0.33), M["copper"], segments=64),
        C.cylinder("drum", 2.2, 1.6, (hb[0], hb[1], 0.36 + 0.8), M["glass"], segments=64),
        C.cylinder("drum_cap", 2.35, 0.14, (hb[0], hb[1], 1.96 + 0.07), M["model"], segments=64),
        C.cylinder("drum_mid", 2.26, 0.08, (hb[0], hb[1], 1.16), M["model"], segments=64),
        C.cylinder("mast", 0.09, 2.4, (hb[0], hb[1], 2.1 + 1.2), M["navy"], segments=16),
        C.cylinder("dish", 0.9, 0.08, (hb[0], hb[1], 2.4), M["navy"], radius2=0.5, segments=48),
    ]
    for i in range(16):
        a = i / 16 * math.tau
        hub.append(C.rbox("hub_fin", (0.08, 0.16, 1.6),
                          (hb[0] + math.cos(a) * 2.24, hb[1] + math.sin(a) * 2.24, 1.16),
                          M["model"], bevel=0.02, rotation=(0, 0, a)))
    hub_obj = C.join(hub, "Supervision_Hub")
    C.set_parent(hub_obj, root)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.25, minor_radius=0.045, major_segments=96,
                                     minor_segments=12, location=(hb[0], hb[1], 3.2))
    ring = bpy.context.active_object
    ring.name = "Hub_Ring"
    ring.data.materials.append(M["copper"])
    ring.data.shade_smooth()
    C.set_parent(ring, root)
    beacon = C.sphere("Hub_Beacon", 0.16, (hb[0], hb[1], L["hub"]["beaconHeight"]), M["copper_glow"])
    C.set_parent(beacon, root)

    # ---------------------------------------------------------- ATMs
    kiosk_src = kiosk_proto(M)
    kiosk_src.location = (0, 0, -50)
    for a in L["atms"]:
        k = C.instance(kiosk_src, "CityATM_" + a["id"].split("-")[-1], b(a["x"], a["z"], 0.12),
                       rotation_z=math.radians(a["rot"]))
        k["atm_id"] = a["id"]
        C.set_parent(k, root)
    # remove prototypes (instances keep the shared mesh data alive)
    bpy.data.objects.remove(tree_src, do_unlink=True)
    bpy.data.objects.remove(kiosk_src, do_unlink=True)

    C.export_glb("banking-city.glb")
    if "--no-preview" not in args:
        C.render_preview("banking-city.png", cam_location=(26, -30, 24), target=(0, 0, 0), lens=42,
                         sun_energy=3.0)
    C.save_blend("banking-city.blend")


if __name__ == "__main__":
    main()
