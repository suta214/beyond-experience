"""
Beyond Experience — conceptual lobby ATM builder.

The internal arrangement is a *conceptual* illustration for storytelling.
It is not a technical representation of any real ATM model.

Every component is a separate, named object parented to ATM_Root so the web
application can address it individually (highlight, fade, explode).
Each part carries glTF extras:
    part_key : stable part id used by the app
    explode   : [x, y, z] exploded-view offset in three.js (Y-up) space
"""

import math

from mathutils import Matrix

import bx_common as C


def _rx(deg):
    return Matrix.Rotation(math.radians(deg), 4, "X")


def _t(x, y, z):
    return Matrix.Translation((x, y, z))


# Exploded-view offsets in *Blender* space (Z-up, front = -Y), metres.
EXPLODE = {
    "Enclosure": (0.0, 0.0, 0.0),
    "Safe": (0.0, 0.0, 0.0),
    "RearPanel": (0.0, 0.60, 0.0),
    "FrontPanel": (0.0, -0.55, 0.0),
    "Topper": (0.0, -0.50, 0.26),
    "Screen": (0.0, -1.00, 0.20),
    "Keypad": (0.0, -1.00, -0.04),
    "CardReader": (0.34, -0.88, 0.04),
    "ReceiptPrinter": (-0.36, -0.84, 0.04),
    "CashDispenser": (0.0, -0.30, 0.06),
    "CashCassettes": (0.0, -0.40, -0.04),
    "Electronics": (0.46, 0.06, 0.06),
    "Connectivity": (-0.04, 0.06, 0.50),
}


def _to_three(v):
    x, y, z = v
    return [round(x, 4), round(z, 4), round(-y, 4)]


def build_atm(M, prefix="ATM"):
    parts = {}
    root = C.empty(f"{prefix}_Root")

    # ------------------------------------------------------------ Enclosure
    enc = [
        C.rbox("plinth", (0.70, 0.74, 0.07), (0, 0.01, 0.035), M["black"], bevel=0.012),
        C.rbox("roof", (0.74, 0.82, 0.05), (0, 0, 1.635), M["white"], bevel=0.018),
        C.rbox("floor", (0.64, 0.76, 0.02), (0, 0, 0.08), M["dark_steel"], bevel=0.003),
    ]
    for sx in (-1, 1):
        enc.append(C.rbox("cheek", (0.05, 0.80, 1.54), (sx * 0.345, 0, 0.84), M["navy"], bevel=0.016))
        enc.append(C.rbox("trim", (0.012, 0.006, 1.32), (sx * 0.345, -0.403, 0.82),
                          M["copper"], bevel=0.002))
        for z in (0.66, 1.02):
            enc.append(C.rbox("rail", (0.02, 0.70, 0.02), (sx * 0.30, 0.0, z), M["steel"], bevel=0.003))
        # side vents
        for i in range(6):
            enc.append(C.rbox("vent", (0.006, 0.30, 0.012), (sx * 0.371, 0.12, 1.30 + i * 0.03),
                              M["deep_navy"], bevel=0.002))
    parts["Enclosure"] = C.join(enc, f"{prefix}_Enclosure")

    # ------------------------------------------------------------ Safe (open front)
    t = 0.03
    z0, z1 = 0.09, 0.64
    hz = z1 - z0
    safe = [
        C.rbox("safe_b", (0.60, 0.64, t), (0, 0.02, z0 + t / 2), M["dark_steel"], bevel=0.004),
        C.rbox("safe_t", (0.60, 0.64, t), (0, 0.02, z1 - t / 2), M["dark_steel"], bevel=0.004),
        C.rbox("safe_bk", (0.60, t, hz), (0, 0.34 - t / 2, z0 + hz / 2), M["dark_steel"], bevel=0.004),
    ]
    for sx in (-1, 1):
        safe.append(C.rbox("safe_s", (t, 0.64, hz), (sx * (0.30 - t / 2), 0.02, z0 + hz / 2),
                           M["dark_steel"], bevel=0.004))
    parts["Safe"] = C.join(safe, f"{prefix}_Safe")

    # ------------------------------------------------------------ Cash cassettes
    cas = []
    for i in range(4):
        z = 0.125 + i * 0.12 + 0.05
        cas.append(C.rbox("cas", (0.50, 0.52, 0.10), (0, -0.01, z), M["satin"], bevel=0.008))
        cas.append(C.rbox("cas_cap", (0.50, 0.02, 0.094), (0, -0.28, z), M["navy"], bevel=0.006))
        cas.append(C.rbox("cas_handle", (0.16, 0.016, 0.022), (0, -0.296, z + 0.012), M["copper"], bevel=0.005))
        cas.append(C.rbox("cas_label", (0.06, 0.004, 0.012), (0.17, -0.292, z), M["led"], bevel=0.001))
    parts["CashCassettes"] = C.join(cas, f"{prefix}_CashCassettes")

    # ------------------------------------------------------------ Cash dispenser
    disp = [
        C.rbox("disp_body", (0.50, 0.46, 0.20), (0, 0.04, 0.76), M["dark_steel"], bevel=0.01),
        C.rbox("disp_chute", (0.32, 0.18, 0.05), (0, -0.26, 0.855), M["satin"], bevel=0.008),
        C.rbox("disp_bezel", (0.34, 0.035, 0.075), (0, -0.412, 0.86), M["navy"], bevel=0.012),
        C.rbox("disp_slot", (0.28, 0.01, 0.018), (0, -0.43, 0.866), M["black"], bevel=0.003),
        C.rbox("disp_glow", (0.30, 0.004, 0.005), (0, -0.4305, 0.836), M["copper_glow"], bevel=0.0),
    ]
    for i, y in enumerate((-0.17, -0.09, -0.01, 0.07)):
        disp.append(C.cylinder("roller", 0.022, 0.46, (0, y, 0.875), M["black"], segments=20,
                               rotation=(0, math.radians(90), 0)))
    parts["CashDispenser"] = C.join(disp, f"{prefix}_CashDispenser")

    # ------------------------------------------------------------ Front panel (fascia + console)
    shelf_m = _t(0, -0.47, 0.985) @ _rx(9)
    shelf = C.place(C.rbox("shelf", (0.64, 0.20, 0.035), (0, 0, 0), M["satin"], bevel=0.012), shelf_m)
    shelf_glow = C.place(C.rbox("shelf_glow", (0.60, 0.006, 0.006), (0, -0.101, -0.008), M["copper_glow"], bevel=0),
                         shelf_m)
    scr_m = _t(0, -0.395, 1.235) @ _rx(-8)
    hood = [
        C.place(C.rbox("hood_t", (0.44, 0.075, 0.025), (0, -0.035, 0.165), M["navy"], bevel=0.008), scr_m),
        C.place(C.rbox("hood_b", (0.44, 0.05, 0.02), (0, -0.02, -0.165), M["navy"], bevel=0.006), scr_m),
        C.place(C.rbox("hood_l", (0.025, 0.075, 0.35), (-0.208, -0.035, 0), M["navy"], bevel=0.008), scr_m),
        C.place(C.rbox("hood_r", (0.025, 0.075, 0.35), (0.208, -0.035, 0), M["navy"], bevel=0.008), scr_m),
    ]
    fp = [
        C.rbox("fascia_low", (0.64, 0.04, 0.86), (0, -0.38, 0.50), M["white"], bevel=0.012),
        C.rbox("fascia_up", (0.64, 0.04, 0.50), (0, -0.37, 1.23), M["white"], bevel=0.012),
        C.rbox("kick", (0.60, 0.01, 0.05), (0, -0.402, 0.12), M["deep_navy"], bevel=0.003),
        shelf, shelf_glow, *hood,
    ]
    # recessed service-door outline on the lower fascia
    for (sx, sz, x, z) in ((0.52, 0.006, 0, 0.72), (0.52, 0.006, 0, 0.20),
                           (0.006, 0.52, -0.26, 0.46), (0.006, 0.52, 0.26, 0.46)):
        fp.append(C.rbox("door_line", (sx, 0.004, sz), (x, -0.4005, z), M["satin"], bevel=0.0015))
    fp.append(C.rbox("door_lock", (0.05, 0.006, 0.012), (0.20, -0.4015, 0.46), M["copper"], bevel=0.002))
    parts["FrontPanel"] = C.join(fp, f"{prefix}_FrontPanel")

    # ------------------------------------------------------------ Topper (header light + logo plate)
    top = [
        C.rbox("topper", (0.64, 0.09, 0.12), (0, -0.355, 1.545), M["navy"], bevel=0.014),
        C.rbox("topper_glow", (0.54, 0.006, 0.008), (0, -0.4015, 1.502), M["copper_glow"], bevel=0),
    ]
    plate = C.quad("logo_plate", 0.30, 0.06, (0, -0.4012, 1.56),
                   C.material("BX_LogoPlate", C.Palette.IVORY, 0.0, 0.5))
    top.append(plate)
    parts["Topper"] = C.join(top, f"{prefix}_Topper")

    # ------------------------------------------------------------ Screen
    scr = [
        C.rbox("bezel", (0.40, 0.024, 0.31), (0, 0, 0), M["glass_black"], bevel=0.008),
        C.rbox("display_module", (0.37, 0.05, 0.28), (0, 0.035, 0), M["dark_steel"], bevel=0.006),
        C.quad("display", 0.36, 0.27, (0, -0.0125, 0.005), M["screen"]),
    ]
    scr = [C.place(o, scr_m) for o in scr]
    parts["Screen"] = C.join(scr, f"{prefix}_Screen")

    # ------------------------------------------------------------ Keypad (EPP)
    kp_m = shelf_m @ _t(0.055, 0.0, 0.0245)
    kp = [C.rbox("kp_base", (0.21, 0.165, 0.014), (0, 0, 0), M["dark_steel"], bevel=0.005)]
    for row, y in enumerate((-0.054, -0.018, 0.018, 0.054)):
        for col, x in enumerate((-0.074, -0.030, 0.014)):
            kp.append(C.rbox("key", (0.036, 0.030, 0.012), (x, y, 0.012), M["steel"], bevel=0.004))
        fn_mat = (M["copper"], M["white"], M["navy"], M["deep_navy"])[row]
        kp.append(C.rbox("fn", (0.042, 0.030, 0.012), (0.071, y, 0.012), fn_mat, bevel=0.004))
    for sx in (-1, 1):
        kp.append(C.rbox("wing", (0.008, 0.16, 0.045), (sx * 0.106, 0.005, 0.025), M["navy"], bevel=0.003))
    kp.append(C.rbox("shield", (0.21, 0.008, 0.055), (0, 0.084, 0.03), M["navy"], bevel=0.003))
    kp = [C.place(o, kp_m) for o in kp]
    parts["Keypad"] = C.join(kp, f"{prefix}_Keypad")

    # ------------------------------------------------------------ Card reader
    cr_m = _t(0.268, -0.41, 1.06)
    cr = [
        C.rbox("cr_bezel", (0.08, 0.05, 0.11), (0, 0, 0), M["navy"], bevel=0.014),
        C.rbox("cr_slot", (0.062, 0.006, 0.006), (0, -0.026, 0.02), M["black"], bevel=0.001),
        C.rbox("cr_glow", (0.066, 0.004, 0.004), (0, -0.0262, 0.008), M["copper_glow"], bevel=0),
        C.rbox("cr_body", (0.09, 0.22, 0.07), (-0.005, 0.135, 0.01), M["steel"], bevel=0.006),
        C.rbox("cr_pcb", (0.07, 0.16, 0.008), (-0.005, 0.14, 0.05), M["pcb"], bevel=0.001),
    ]
    cr = [C.place(o, cr_m) for o in cr]
    parts["CardReader"] = C.join(cr, f"{prefix}_CardReader")

    # ------------------------------------------------------------ Receipt printer
    rp_m = _t(-0.268, -0.405, 1.05)
    rp = [
        C.rbox("rp_bezel", (0.08, 0.04, 0.06), (0, 0, 0), M["navy"], bevel=0.01),
        C.rbox("rp_slot", (0.06, 0.006, 0.005), (0, -0.021, 0.006), M["black"], bevel=0.001),
        C.rbox("rp_mech", (0.11, 0.18, 0.10), (0.025, 0.12, 0.02), M["dark_steel"], bevel=0.008),
        C.cylinder("rp_roll", 0.04, 0.08, (0.025, 0.17, 0.10), M["ivory"], segments=28,
                   rotation=(0, math.radians(90), 0)),
        C.cylinder("rp_core", 0.012, 0.084, (0.025, 0.17, 0.10), M["copper"], segments=16,
                   rotation=(0, math.radians(90), 0)),
    ]
    rp = [C.place(o, rp_m) for o in rp]
    parts["ReceiptPrinter"] = C.join(rp, f"{prefix}_ReceiptPrinter")

    # ------------------------------------------------------------ Internal electronics
    el = [
        C.rbox("board", (0.012, 0.34, 0.26), (0.24, 0.12, 1.22), M["pcb"], bevel=0.002),
        C.rbox("cpu", (0.008, 0.06, 0.06), (0.230, 0.06, 1.26), M["chip"], bevel=0.002),
        C.rbox("sink", (0.01, 0.08, 0.08), (0.222, 0.06, 1.26), M["copper"], bevel=0.002),
        C.rbox("psu", (0.12, 0.18, 0.10), (0.20, 0.18, 0.98), M["steel"], bevel=0.008),
        C.rbox("psu_grill", (0.004, 0.12, 0.06), (0.139, 0.18, 0.98), M["deep_navy"], bevel=0.001),
        C.rbox("status", (0.004, 0.012, 0.012), (0.233, 0.26, 1.33), M["led"], bevel=0),
    ]
    for i in range(7):
        el.append(C.rbox("fin", (0.03, 0.004, 0.08), (0.205, 0.027 + i * 0.011, 1.26), M["copper"], bevel=0.001))
    for i in range(2):
        el.append(C.rbox("ram", (0.03, 0.006, 0.11), (0.219, 0.17 + i * 0.016, 1.21), M["deep_navy"], bevel=0.001))
    for (y, z) in ((0.24, 1.14), (0.27, 1.14), (0.0, 1.13), (0.24, 1.29)):
        el.append(C.rbox("ic", (0.006, 0.03, 0.022), (0.231, y, z), M["chip"], bevel=0.001))
    for (y, z) in ((0.02, 1.16), (0.04, 1.16), (0.06, 1.16)):
        el.append(C.cylinder("cap", 0.006, 0.02, (0.225, y, z), M["satin"], segments=12,
                             rotation=(0, math.radians(90), 0)))
    parts["Electronics"] = C.join(el, f"{prefix}_Electronics")

    # ------------------------------------------------------------ Connectivity modules
    cn = [
        C.rbox("router", (0.16, 0.10, 0.035), (-0.14, 0.22, 1.40), M["navy"], bevel=0.008),
        C.rbox("modem", (0.10, 0.08, 0.01), (-0.14, 0.22, 1.43), M["pcb"], bevel=0.002),
        C.cylinder("ant_a", 0.006, 0.13, (-0.20, 0.25, 1.48), M["black"], segments=12),
        C.cylinder("ant_b", 0.006, 0.13, (-0.08, 0.25, 1.48), M["black"], segments=12),
        C.cylinder("cable", 0.004, 0.22, (-0.18, 0.20, 1.53), M["black"], segments=8),
        C.sphere("dome", 0.05, (-0.18, 0.20, 1.665), M["navy"], scale=(1, 1, 0.42)),
        C.cylinder("dome_ring", 0.054, 0.008, (-0.18, 0.20, 1.662), M["copper"], segments=32),
    ]
    for i in range(4):
        cn.append(C.rbox("led", (0.008, 0.003, 0.006), (-0.19 + i * 0.022, 0.1695, 1.40), M["led"], bevel=0))
    parts["Connectivity"] = C.join(cn, f"{prefix}_Connectivity")

    # ------------------------------------------------------------ Rear panel
    rr = [
        C.rbox("rear", (0.64, 0.03, 1.50), (0, 0.395, 0.84), M["light_grey"], bevel=0.01),
        C.rbox("handle", (0.03, 0.03, 0.18), (0.24, 0.42, 0.90), M["satin"], bevel=0.01),
        C.cylinder("lock", 0.015, 0.012, (0.24, 0.414, 1.04), M["copper"], segments=20,
                   rotation=(math.radians(90), 0, 0)),
    ]
    for i in range(8):
        rr.append(C.rbox("rvent", (0.40, 0.006, 0.012), (0, 0.4105, 1.22 + i * 0.03), M["deep_navy"], bevel=0.002))
    parts["RearPanel"] = C.join(rr, f"{prefix}_RearPanel")

    # ------------------------------------------------------------ hierarchy + extras
    for key, obj in parts.items():
        C.set_parent(obj, root)
        obj["part_key"] = key
        obj["explode"] = _to_three(EXPLODE[key])
    root["model"] = "conceptual-lobby-atm"
    root["disclaimer"] = "Conceptual internal arrangement for illustration only."
    return root, parts
