"""
Beyond Experience — realistic retail ATM builder.

A generic free-standing retail terminal (brushed silver fascia, graphite
cabinet, gloss-black header). It follows the usual layout of this class of
machine but is not a reproduction of any manufacturer's model, and the
internal arrangement is a conceptual illustration.

Every component is a separate, named object parented to ATM_Root so the web
application can address it individually (highlight, fade, explode).
Each part carries glTF extras:
    part_key : stable part id used by the app
    explode  : [x, y, z] exploded-view offset in three.js (Y-up) space

Blender space: metres, Z up, the customer stands on the -Y side.
"""

import math

import bmesh
import bpy  # noqa: F401  (imported for completeness when run inside Blender)
from mathutils import Matrix, Vector

import bx_common as C

# ---------------------------------------------------------------- dimensions
W = 0.50            # overall width
DEPTH = 0.58        # cabinet depth (y from -0.29 to +0.29)
HEAD_TOP = 1.50     # top of the head / underside of the header
SAFE_TOP = 0.66     # top of the lower (safe) cabinet

# Front profile of the fascia shell, (y, z) from top to bottom (front = -y).
FASCIA_PROFILE = [
    (-0.292, 1.500),
    (-0.330, 1.190),   # screen face (leans back)
    (-0.338, 1.172),
    (-0.425, 1.000),   # console deck: receipt, card reader, keypad, contactless
    (-0.436, 0.975),   # lip
    (-0.428, 0.950),
    (-0.432, 0.890),   # cash band
    (-0.418, 0.800),
    (-0.372, 0.715),
    (-0.300, 0.668),
    (-0.292, 0.664),
]
FASCIA = C.chaikin(FASCIA_PROFILE, 2)

# Exploded-view offsets in *Blender* space (Z-up, front = -Y), metres.
EXPLODE = {
    "Enclosure": (0.0, 0.0, 0.0),
    "Safe": (0.0, 0.0, 0.0),
    "RearPanel": (0.0, 0.55, 0.0),
    "FrontPanel": (0.0, -0.50, 0.0),
    "Topper": (0.0, -0.35, 0.22),
    "Screen": (0.0, -0.85, 0.26),
    "Keypad": (-0.12, -0.95, -0.16),
    "CardReader": (0.40, -0.70, 0.12),
    "ReceiptPrinter": (-0.42, -0.62, 0.14),
    "CashDispenser": (0.0, -0.32, 0.02),
    "CashCassettes": (0.0, -0.38, -0.04),
    "Electronics": (0.40, 0.05, 0.06),
    "Connectivity": (-0.04, 0.06, 0.42),
}


def _to_three(v):
    x, y, z = v
    return [round(x, 4), round(z, 4), round(-y, 4)]


def _rx(deg):
    return Matrix.Rotation(math.radians(deg), 4, "X")


def frame_at(z, x=0.0):
    """Matrix of the fascia surface at height z: local -Y = outward normal,
    local +Z = up along the surface, origin on the surface."""
    pts = FASCIA
    for a, b in zip(pts[:-1], pts[1:]):
        if b[1] <= z <= a[1] and a[1] != b[1]:
            t = (a[1] - z) / (a[1] - b[1])
            y = a[0] + (b[0] - a[0]) * t
            ty, tz = b[0] - a[0], b[1] - a[1]
            ln = math.hypot(ty, tz)
            ty, tz = ty / ln, tz / ln
            theta = math.atan2(ty, -tz)
            return Matrix.Translation((x, y, z)) @ Matrix.Rotation(theta, 4, "X")
    raise ValueError(f"z={z} outside fascia")


def on(objs, matrix):
    return [C.place(o, matrix) for o in objs]


def label(name, text, size, loc, mat, bold=False):
    return C.text_mesh(name, text, size, mat, extrude=0.0004, location=loc, bold=bold)


def arc(name, radius, width, a0, a1, mat, depth=0.0016, segments=14):
    """Flat ring sector in the XZ plane (front-facing), used for the contactless symbol."""
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    ring = []
    for i in range(segments + 1):
        a = math.radians(a0 + (a1 - a0) * i / segments)
        ring.append((bm.verts.new((math.cos(a) * (radius - width / 2), 0, math.sin(a) * (radius - width / 2))),
                     bm.verts.new((math.cos(a) * (radius + width / 2), 0, math.sin(a) * (radius + width / 2)))))
    for (i0, o0), (i1, o1) in zip(ring[:-1], ring[1:]):
        bm.faces.new((i0, o0, o1, i1))
    res = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
    moved = [e for e in res["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=Vector((0, depth, 0)), verts=moved)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    return C._finish(name, bm, mat, smooth_angle=0)


def cheek(name, x, mat, thickness=0.01):
    """Flat side plate filling the area between the fascia profile and the
    cabinet front plane, centred on x."""
    inner = C.offset_polyline(FASCIA, 0.004)
    poly = list(inner) + [(-0.284, FASCIA[-1][1]), (-0.284, FASCIA[0][1])]
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    verts = [bm.verts.new((x - thickness / 2, y, z)) for (y, z) in poly]
    face = bm.faces.new(verts)
    res = bmesh.ops.extrude_face_region(bm, geom=[face])
    moved = [e for e in res["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=Vector((thickness, 0, 0)), verts=moved)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    return C._finish(name, bm, mat, smooth_angle=30)


def build_atm(M, prefix="ATM"):
    parts = {}
    root = C.empty(f"{prefix}_Root")
    hw = W / 2

    # ================================================================ Enclosure
    enc = [C.rbox("plinth", (W - 0.03, DEPTH - 0.03, 0.04), (0, 0, 0.02), M["rubber"], bevel=0.004)]
    for sx in (-1, 1):
        x = sx * (hw - 0.01)
        enc.append(C.rbox("side", (0.02, DEPTH, HEAD_TOP - 0.04), (x, 0, 0.04 + (HEAD_TOP - 0.04) / 2),
                          M["cabinet"], bevel=0.006))
        # seam between safe cabinet and head
        enc.append(C.rbox("side_seam", (0.003, DEPTH - 0.01, 0.0025), (sx * (hw + 0.0003), 0, SAFE_TOP + 0.02),
                          M["rubber"], bevel=0))
        # head ventilation slots
        for i in range(9):
            enc.append(C.rbox("vent", (0.004, 0.15, 0.007), (sx * (hw + 0.0005), 0.13, 1.18 + i * 0.02),
                              M["rubber"], bevel=0.0015))
        # levelling feet
        for sy in (-1, 1):
            enc.append(C.cylinder("foot", 0.018, 0.012, (sx * (hw - 0.05), sy * (DEPTH / 2 - 0.05), 0.006),
                                  M["dark_steel"], segments=20))
    enc.append(C.rbox("top_cap", (W, DEPTH, 0.02), (0, 0, HEAD_TOP), M["graphite"], bevel=0.006))
    parts["Enclosure"] = C.join(enc, f"{prefix}_Enclosure")

    # ================================================================ Safe (open front)
    t = 0.025
    z0, z1 = 0.06, SAFE_TOP
    hz = z1 - z0
    sw, sd = W - 0.06, DEPTH - 0.04
    safe = [
        C.rbox("safe_b", (sw, sd, t), (0, 0, z0 + t / 2), M["dark_steel"], bevel=0.004),
        C.rbox("safe_t", (sw, sd, t), (0, 0, z1 - t / 2), M["dark_steel"], bevel=0.004),
        C.rbox("safe_bk", (sw, t, hz), (0, sd / 2 - t / 2, z0 + hz / 2), M["dark_steel"], bevel=0.004),
    ]
    for sx in (-1, 1):
        safe.append(C.rbox("safe_s", (t, sd, hz), (sx * (sw / 2 - t / 2), 0, z0 + hz / 2), M["dark_steel"], bevel=0.004))
        # door hinge blocks / bolt receivers
        for z in (0.18, 0.50):
            safe.append(C.rbox("bolt", (0.02, 0.03, 0.05), (sx * (sw / 2 - t - 0.01), -sd / 2 + 0.02, z),
                               M["key_steel"], bevel=0.004))
    parts["Safe"] = C.join(safe, f"{prefix}_Safe")

    # ================================================================ Cash cassettes
    cas = []
    for i, denom in enumerate(("10", "20", "50", "100")):
        z = 0.1475 + i * 0.135
        cas.append(C.rbox("cas", (0.34, 0.44, 0.115), (0, 0.0, z), M["dark_steel"], bevel=0.008))
        cas.append(C.rbox("cas_front", (0.34, 0.02, 0.108), (0, -0.228, z), M["graphite"], bevel=0.006))
        cas.append(C.rbox("cas_handle", (0.13, 0.018, 0.02), (0, -0.246, z + 0.02), M["key_steel"], bevel=0.006))
        cas.append(C.rbox("cas_label", (0.07, 0.003, 0.03), (-0.11, -0.2395, z - 0.012), M["label"], bevel=0.001))
        cas.append(label("cas_denom", denom, 0.016, (-0.11, -0.2415, z - 0.013), M["legend"]))
        cas.append(C.rbox("cas_led", (0.008, 0.003, 0.006), (0.14, -0.2395, z + 0.02), M["led"], bevel=0))
        cas.append(C.rbox("cas_lock", (0.02, 0.004, 0.02), (0.11, -0.2395, z - 0.015), M["key_steel"], bevel=0.003))
    parts["CashCassettes"] = C.join(cas, f"{prefix}_CashCassettes")

    # ================================================================ Cash dispenser
    fm = frame_at(0.915)
    disp = on([
        C.rbox("disp_bezel", (0.30, 0.03, 0.064), (0, -0.010, 0), M["graphite"], bevel=0.012),
        C.rbox("disp_mouth", (0.25, 0.006, 0.022), (0, -0.0255, 0.004), M["rubber"], bevel=0.002),
        C.rbox("disp_shutter", (0.236, 0.002, 0.0025), (0, -0.0286, 0.0), M["dark_steel"], bevel=0),
        C.rbox("disp_shutter2", (0.236, 0.002, 0.0025), (0, -0.0286, 0.008), M["dark_steel"], bevel=0),
        C.rbox("disp_led", (0.22, 0.003, 0.003), (0, -0.0255, -0.0185), M["reader_glow"], bevel=0),
        label("disp_label", "TAKE CASH", 0.0075, (0, -0.0256, 0.0215), M["label"]),
    ], fm)
    disp += [
        C.rbox("disp_body", (0.36, 0.34, 0.14), (0, -0.10, 0.88), M["dark_steel"], bevel=0.01),
        C.rbox("disp_chute", (0.26, 0.11, 0.03), (0, -0.325, 0.91), M["satin"], bevel=0.006),
        C.rbox("disp_pick", (0.30, 0.08, 0.05), (0, 0.04, 0.83), M["graphite"], bevel=0.008),
        C.rbox("disp_board", (0.004, 0.12, 0.08), (0.182, -0.08, 0.88), M["pcb"], bevel=0.001),
    ]
    for y in (-0.22, -0.15, -0.08, -0.01, 0.06):
        disp.append(C.cylinder("roller", 0.016, 0.33, (0, y, 0.955), M["rubber"], segments=18,
                               rotation=(0, math.radians(90), 0)))
    parts["CashDispenser"] = C.join(disp, f"{prefix}_CashDispenser")

    # ================================================================ Front panel
    fp = [C.profile_extrude("fascia", FASCIA, 0.02, W + 0.006, M["silver"], bevel=0.012)]
    # side cheeks closing the bulge between the curved fascia and the cabinet sides
    for sx in (-1, 1):
        fp.append(cheek("cheek", sx * (hw - 0.004), M["silver"]))
    # panel seams across the fascia
    for z in (1.182, 0.982):
        fp += on([C.rbox("seam", (W - 0.01, 0.004, 0.0022), (0, -0.0005, 0), M["rubber"], bevel=0)], frame_at(z))
    # safe door (lower cabinet front)
    door_h = SAFE_TOP - 0.06
    fp.append(C.rbox("safe_door", (W, 0.02, door_h), (0, -DEPTH / 2 - 0.01, 0.06 + door_h / 2), M["cabinet"], bevel=0.006))
    for (sx, sz, x, z) in ((W - 0.06, 0.003, 0, SAFE_TOP - 0.03), (W - 0.06, 0.003, 0, 0.10),
                           (0.003, door_h - 0.07, -hw + 0.03, 0.06 + door_h / 2),
                           (0.003, door_h - 0.07, hw - 0.03, 0.06 + door_h / 2)):
        fp.append(C.rbox("door_seam", (sx, 0.003, sz), (x, -DEPTH / 2 - 0.0205, z), M["rubber"], bevel=0))
    fp.append(C.rbox("kick", (W - 0.04, 0.006, 0.035), (0, -DEPTH / 2 - 0.022, 0.075), M["rubber"], bevel=0.002))
    # belly badge (logo plate) and service lock
    bm_ = frame_at(0.80)
    fp += on([
        C.rbox("badge", (0.18, 0.004, 0.04), (0, -0.0015, 0), M["graphite"], bevel=0.0015),
        C.quad("logo_plate", 0.165, 0.033, (0, -0.0037, 0),
               C.material("BX_LogoPlate", "#D9DBDF", 0.6, 0.35)),
    ], bm_)
    lk = frame_at(0.80, 0.175)
    fp += on([
        C.cylinder("lock", 0.012, 0.008, (0, -0.004, 0), M["key_steel"], segments=24,
                   rotation=(math.radians(90), 0, 0), bevel=0.002),
        C.rbox("keyway", (0.0022, 0.002, 0.009), (0, -0.0085, 0), M["rubber"], bevel=0),
    ], lk)
    parts["FrontPanel"] = C.join(fp, f"{prefix}_FrontPanel")

    # ================================================================ Topper (illuminated header)
    tp_d = 0.25
    top = [
        C.rbox("topper", (W, tp_d, 0.12), (0, -DEPTH / 2 - 0.01 + tp_d / 2, HEAD_TOP + 0.07), M["gloss_black"], bevel=0.012),
        C.text_mesh("topper_text", "ATM", 0.074, M["white_light"], extrude=0.0015,
                    location=(0.0, -DEPTH / 2 - 0.0115, HEAD_TOP + 0.068)),
        C.rbox("topper_line", (W - 0.06, 0.003, 0.003), (0, -DEPTH / 2 - 0.0105, HEAD_TOP + 0.022), M["white_light"], bevel=0),
    ]
    parts["Topper"] = C.join(top, f"{prefix}_Topper")

    # ================================================================ Screen (15" class, 4:3) + function keys
    sm = frame_at(1.345)
    scr = [
        C.rbox("bezel", (0.42, 0.012, 0.29), (0, -0.004, 0), M["gloss_black"], bevel=0.006),
        C.quad("display", 0.30, 0.225, (0, -0.0102, 0.0), M["screen"]),
        C.rbox("display_module", (0.33, 0.05, 0.25), (0, 0.03, 0), M["dark_steel"], bevel=0.006),
        C.rbox("privacy_filter", (0.305, 0.0015, 0.23), (0, -0.0105, 0.0), C.material(
            "BX_ScreenGlass", "#0B0B12", 0.0, 0.04, alpha=0.18), bevel=0),
    ]
    for sx in (-1, 1):
        for i in range(4):
            z = 0.075 - i * 0.05
            scr.append(C.rbox("fdk", (0.026, 0.010, 0.026), (sx * 0.183, -0.012, z), M["key_steel"], bevel=0.004))
            scr.append(C.rbox("fdk_mark", (0.012, 0.002, 0.0025), (sx * 0.1625, -0.0105, z), M["label"], bevel=0))
    parts["Screen"] = C.join(on(scr, sm), f"{prefix}_Screen")

    # ================================================================ Keypad (EPP) with privacy shield
    km = frame_at(1.078, -0.005)
    kp = [
        C.rbox("kp_pocket", (0.17, 0.008, 0.15), (0, -0.001, 0), M["rubber"], bevel=0.004),
        C.rbox("kp_plate", (0.142, 0.008, 0.128), (0, -0.006, -0.003), M["key_steel"], bevel=0.004),
        C.rbox("kp_module", (0.13, 0.05, 0.12), (0, 0.03, 0), M["dark_steel"], bevel=0.006),
        C.rbox("kp_hood", (0.186, 0.062, 0.008), (0, -0.031, 0.079), M["silver"], bevel=0.003),
    ]
    for sx in (-1, 1):
        kp.append(C.rbox("kp_wing", (0.008, 0.058, 0.155), (sx * 0.089, -0.029, 0.0), M["silver"], bevel=0.003))
    layout = [("1", "2", "3", "CANCEL"), ("4", "5", "6", "CLEAR"), ("7", "8", "9", "ENTER"), ("*", "0", "#", "")]
    fn_mats = {"CANCEL": M["key_red"], "CLEAR": M["key_amber"], "ENTER": M["key_green"], "": M["key_steel"]}
    cols = (-0.0495, -0.0165, 0.0165, 0.0495)
    rows = (0.044, 0.0147, -0.0147, -0.044)
    for r, row in enumerate(layout):
        for c, legend in enumerate(row):
            x, z = cols[c], rows[r] - 0.003
            fn = c == 3
            kp.append(C.rbox("key", (0.028, 0.008, 0.024), (x, -0.013, z), fn_mats[legend] if fn else M["key_steel"],
                             bevel=0.003))
            if legend:
                size = 0.0042 if fn else 0.013
                mat = M["label"] if fn else M["legend"]
                kp.append(label("legend", legend, size, (x, -0.0172, z), mat, bold=not fn))
            if legend == "5":  # tactile locator dot
                kp.append(C.cylinder("tactile", 0.0012, 0.002, (x + 0.008, -0.0175, z - 0.007), M["legend"],
                                     segments=8, rotation=(math.radians(90), 0, 0)))
    parts["Keypad"] = C.join(on(kp, km), f"{prefix}_Keypad")

    # ================================================================ Card reader + contactless
    cm = frame_at(1.135, 0.165)
    cr = [
        C.rbox("cr_bezel", (0.095, 0.04, 0.06), (0, -0.018, 0), M["graphite"], bevel=0.014),
        C.rbox("cr_glow", (0.080, 0.004, 0.02), (0, -0.0385, 0.006), M["reader_glow"], bevel=0.002),
        C.rbox("cr_slot", (0.07, 0.004, 0.0055), (0, -0.0405, 0.006), M["rubber"], bevel=0.001),
        C.rbox("cr_icon", (0.026, 0.002, 0.016), (0, -0.0383, -0.016), M["label"], bevel=0.001),
        C.rbox("cr_chip", (0.006, 0.002, 0.005), (-0.006, -0.0395, -0.016), M["copper"], bevel=0),
        C.rbox("cr_body", (0.09, 0.20, 0.05), (0, 0.10, 0.004), M["key_steel"], bevel=0.006),
        C.rbox("cr_pcb", (0.07, 0.15, 0.006), (0, 0.11, 0.031), M["pcb"], bevel=0.001),
    ]
    cr = on(cr, cm)
    nm = frame_at(1.040, 0.165)
    nfc = [C.rbox("nfc_pad", (0.07, 0.008, 0.05), (0, -0.003, 0), M["smoked"], bevel=0.006)]
    for i, r in enumerate((0.007, 0.0125, 0.018)):
        nfc.append(arc(f"nfc_arc{i}", r, 0.0024, -48, 48, M["reader_glow"]))
        nfc[-1].location = (-0.012, -0.0085, 0)
    cr += on(nfc, nm)
    parts["CardReader"] = C.join(cr, f"{prefix}_CardReader")

    # ================================================================ Receipt printer
    pm = frame_at(1.140, -0.165)
    rp = [
        C.rbox("rp_bezel", (0.10, 0.022, 0.045), (0, -0.009, 0), M["graphite"], bevel=0.008),
        C.rbox("rp_slot", (0.075, 0.004, 0.005), (0, -0.0205, 0.005), M["rubber"], bevel=0.001),
        label("rp_label", "RECEIPT", 0.0068, (0, -0.0204, -0.011), M["label"]),
        C.rbox("rp_mech", (0.11, 0.16, 0.09), (0, 0.09, 0.01), M["dark_steel"], bevel=0.008),
        C.cylinder("rp_roll", 0.038, 0.08, (0, 0.12, 0.06), M["ivory"], segments=28,
                   rotation=(0, math.radians(90), 0)),
        C.cylinder("rp_core", 0.011, 0.084, (0, 0.12, 0.06), M["copper"], segments=16,
                   rotation=(0, math.radians(90), 0)),
    ]
    parts["ReceiptPrinter"] = C.join(on(rp, pm), f"{prefix}_ReceiptPrinter")

    # ================================================================ Core electronics (PC core)
    bx, by, bz = 0.15, 0.12, 1.22
    el = [
        C.rbox("chassis", (0.11, 0.26, 0.26), (bx, by, bz), M["dark_steel"], bevel=0.006),
        C.rbox("board", (0.004, 0.22, 0.20), (bx - 0.057, by, bz), M["pcb"], bevel=0.001),
        C.rbox("cpu", (0.004, 0.05, 0.05), (bx - 0.061, by - 0.05, bz + 0.04), M["chip"], bevel=0.001),
        C.rbox("psu", (0.20, 0.12, 0.08), (0.0, 0.20, 1.02), M["key_steel"], bevel=0.008),
        C.rbox("psu_grill", (0.12, 0.004, 0.05), (0.0, 0.1385, 1.02), M["rubber"], bevel=0.001),
        C.rbox("status", (0.004, 0.012, 0.012), (bx - 0.060, by + 0.09, bz + 0.085), M["led"], bevel=0),
    ]
    for i in range(7):
        el.append(C.rbox("fin", (0.024, 0.0035, 0.06), (bx - 0.075, by - 0.074 + i * 0.008, bz + 0.04), M["copper"], bevel=0.0008))
    for i in range(2):
        el.append(C.rbox("ram", (0.012, 0.005, 0.09), (bx - 0.064, by + 0.03 + i * 0.012, bz - 0.02), M["deep_navy"], bevel=0.001))
    for (y, z) in ((0.06, -0.06), (0.09, -0.06), (-0.07, -0.07), (0.08, 0.06)):
        el.append(C.rbox("ic", (0.004, 0.024, 0.018), (bx - 0.060, by + y, bz + z), M["chip"], bevel=0.001))
    for y in (-0.03, -0.015, 0.0):
        el.append(C.cylinder("cap", 0.005, 0.016, (bx - 0.066, by + y, bz - 0.06), M["satin"], segments=12,
                             rotation=(0, math.radians(90), 0)))
    parts["Electronics"] = C.join(el, f"{prefix}_Electronics")

    # ================================================================ Connectivity (router + roof antenna)
    cn = [
        C.rbox("router", (0.14, 0.10, 0.03), (-0.12, 0.17, 1.44), M["gloss_black"], bevel=0.006),
        C.rbox("modem", (0.09, 0.07, 0.006), (-0.12, 0.17, 1.458), M["pcb"], bevel=0.001),
        C.cylinder("cable", 0.0035, 0.06, (-0.15, 0.16, 1.48), M["rubber"], segments=8),
        C.cylinder("puck_base", 0.048, 0.006, (-0.12, 0.16, HEAD_TOP + 0.013), M["rubber"], segments=32),
        C.sphere("puck", 0.045, (-0.12, 0.16, HEAD_TOP + 0.015), M["gloss_black"], scale=(1, 1, 0.38)),
    ]
    for i in range(4):
        cn.append(C.rbox("led", (0.008, 0.003, 0.005), (-0.165 + i * 0.022, 0.1195, 1.44), M["led"], bevel=0))
    parts["Connectivity"] = C.join(cn, f"{prefix}_Connectivity")

    # ================================================================ Rear service door
    rr = [C.rbox("rear", (W, 0.02, HEAD_TOP - 0.04), (0, DEPTH / 2 + 0.01, 0.04 + (HEAD_TOP - 0.04) / 2),
                 M["cabinet"], bevel=0.006)]
    for i in range(10):
        rr.append(C.rbox("rvent", (0.30, 0.004, 0.007), (0, DEPTH / 2 + 0.0205, 1.18 + i * 0.022), M["rubber"], bevel=0.0015))
    rr += [
        C.rbox("rseam", (W - 0.01, 0.003, 0.0025), (0, DEPTH / 2 + 0.0205, SAFE_TOP + 0.02), M["rubber"], bevel=0),
        C.rbox("handle", (0.024, 0.03, 0.16), (0.19, DEPTH / 2 + 0.035, 0.95), M["key_steel"], bevel=0.008),
        C.cylinder("rlock", 0.014, 0.01, (0.19, DEPTH / 2 + 0.024, 1.08), M["key_steel"], segments=24,
                   rotation=(math.radians(90), 0, 0)),
        C.rbox("power_inlet", (0.04, 0.006, 0.03), (-0.15, DEPTH / 2 + 0.022, 0.30), M["rubber"], bevel=0.002),
        C.rbox("lan_port", (0.02, 0.006, 0.016), (-0.09, DEPTH / 2 + 0.022, 0.30), M["rubber"], bevel=0.001),
        C.rbox("safe_dial", (0.07, 0.006, 0.07), (0.0, DEPTH / 2 + 0.022, 0.42), M["graphite"], bevel=0.01),
    ]
    parts["RearPanel"] = C.join(rr, f"{prefix}_RearPanel")

    # ================================================================ hierarchy + extras
    for key, obj in parts.items():
        C.set_parent(obj, root)
        obj["part_key"] = key
        obj["explode"] = _to_three(EXPLODE[key])
    root["model"] = "generic-retail-atm"
    root["disclaimer"] = "Generic retail terminal; internal arrangement is conceptual."
    return root, parts
