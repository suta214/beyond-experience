"""
Generate the bright banking-operations control centre.

    blender -b --factory-startup --python blender/create_control_room.py [-- --no-preview]

Displays use two shared materials whose names the web app looks up to apply
live CanvasTextures (UVs are 0..1 per display):
    BX_VideoWall      — the large curved video wall
    BX_MonitorScreen  — every operator monitor

Outputs:
    public/models/control-room.glb
    blender/source/control-room.blend
    blender/previews/control-room.png
"""

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bx_common as C  # noqa: E402

ROOM_W, ROOM_D, ROOM_H = 18.0, 14.0, 4.6
FOCUS = (0.0, -3.2)  # centre of the concentric layout (Blender x, y)


def room_materials(M):
    M["floor"] = C.material("BX_Room_Floor", "#E9E8EE", 0.0, 0.22, coat=0.6, coat_roughness=0.15)
    M["wall"] = C.material("BX_Room_Wall", "#F6F5F2", 0.0, 0.7)
    M["ceiling"] = C.material("BX_Room_Ceiling", "#FFFFFF", 0.0, 0.8)
    M["panel_light"] = C.material("BX_Room_LightPanel", "#FFFFFF", 0.0, 0.5,
                                  emission="#FFF8EE", emission_strength=2.5)
    M["video"] = C.material("BX_VideoWall", "#1B1838", 0.0, 0.25, emission="#2A2550", emission_strength=1.0)
    M["monitor"] = C.material("BX_MonitorScreen", "#1B1838", 0.0, 0.25, emission="#2A2550", emission_strength=1.0)
    M["fabric"] = C.material("BX_Room_Fabric", "#2E2A50", 0.0, 0.85)
    M["wood"] = C.material("BX_Room_DeskTop", "#F4F2EE", 0.0, 0.35, coat=0.3)
    M["partition"] = C.material("BX_Room_GlassPartition", "#DCDBE6", 0.3, 0.06, alpha=0.35)
    return M


def polar(r, a_deg, z=0.0):
    a = math.radians(a_deg)
    return (FOCUS[0] + math.sin(a) * r, FOCUS[1] + math.cos(a) * r, z)


def monitor_proto(M):
    parts = [
        C.rbox("bezel", (0.62, 0.03, 0.38), (0, 0.016, 0), M["glass_black"], bevel=0.008),
        C.quad("display", 0.58, 0.34, (0, -0.0005, 0), M["monitor"]),
        C.rbox("arm", (0.05, 0.05, 0.22), (0, 0.06, -0.26), M["satin"], bevel=0.01),
        C.rbox("foot", (0.22, 0.16, 0.015), (0, 0.06, -0.37), M["satin"], bevel=0.006),
    ]
    return C.join(parts, "Monitor_Proto")


def chair_proto(M):
    parts = [
        C.rbox("seat", (0.52, 0.50, 0.08), (0, 0, 0.48), M["fabric"], bevel=0.035),
        C.rbox("back", (0.48, 0.07, 0.62), (0, 0.24, 0.86), M["fabric"], bevel=0.03),
        C.cylinder("post", 0.03, 0.42, (0, 0, 0.24), M["satin"], segments=12),
        C.rbox("rest_l", (0.05, 0.3, 0.04), (-0.28, 0.02, 0.66), M["navy"], bevel=0.015),
        C.rbox("rest_r", (0.05, 0.3, 0.04), (0.28, 0.02, 0.66), M["navy"], bevel=0.015),
    ]
    for i in range(5):
        a = i / 5 * math.tau
        parts.append(C.rbox("leg", (0.3, 0.04, 0.03), (math.cos(a) * 0.15, math.sin(a) * 0.15, 0.04),
                            M["satin"], bevel=0.01, rotation=(0, 0, a)))
    return C.join(parts, "Chair_Proto")


def desk_proto(M):
    parts = [
        C.rbox("top", (1.9, 0.86, 0.05), (0, 0, 0.74), M["wood"], bevel=0.02),
        C.rbox("edge", (1.9, 0.02, 0.012), (0, -0.432, 0.74), M["copper"], bevel=0.004),
        C.rbox("modesty", (1.84, 0.04, 0.62), (0, 0.38, 0.40), M["navy"], bevel=0.015),
        C.rbox("leg_l", (0.06, 0.78, 0.7), (-0.9, 0, 0.36), M["navy"], bevel=0.015),
        C.rbox("leg_r", (0.06, 0.78, 0.7), (0.9, 0, 0.36), M["navy"], bevel=0.015),
        C.rbox("keyboard", (0.44, 0.15, 0.015), (-0.25, -0.2, 0.772), M["light_grey"], bevel=0.005),
        C.rbox("phone", (0.16, 0.18, 0.05), (0.7, -0.15, 0.79), M["deep_navy"], bevel=0.01),
    ]
    return C.join(parts, "Desk_Proto")


def main():
    args = C.script_args()
    C.reset_scene()
    M = room_materials(C.brand_materials())
    root = C.empty("ControlRoom_Root")

    def adopt(o):
        C.set_parent(o, root)
        return o

    W, D, H = ROOM_W, ROOM_D, ROOM_H
    # ------------------------------------------------------------ shell
    adopt(C.rbox("Room_Floor", (W, D, 0.1), (0, 0, -0.05), M["floor"], bevel=0.01))
    adopt(C.rbox("Room_Ceiling", (W, D, 0.12), (0, 0, H + 0.06), M["ceiling"], bevel=0.01))
    adopt(C.rbox("Room_WallBack", (W, 0.2, H), (0, D / 2 + 0.1, H / 2), M["wall"], bevel=0.01))
    adopt(C.rbox("Room_WallLeft", (0.2, D, H), (-W / 2 - 0.1, 0, H / 2), M["wall"], bevel=0.01))
    adopt(C.rbox("Room_WallRight", (0.2, D, H), (W / 2 + 0.1, 0, H / 2), M["wall"], bevel=0.01))
    # front wall with a wide entrance (camera enters through it)
    door_w = 4.2
    seg = (W - door_w) / 2
    front = [
        C.rbox("fw_l", (seg, 0.2, H), (-(door_w / 2 + seg / 2), -D / 2 - 0.1, H / 2), M["wall"], bevel=0.01),
        C.rbox("fw_r", (seg, 0.2, H), ((door_w / 2 + seg / 2), -D / 2 - 0.1, H / 2), M["wall"], bevel=0.01),
        C.rbox("fw_lintel", (door_w, 0.2, 1.2), (0, -D / 2 - 0.1, H - 0.6), M["wall"], bevel=0.01),
        C.rbox("fw_frame", (door_w + 0.1, 0.24, 0.06), (0, -D / 2 - 0.1, H - 1.2), M["copper"], bevel=0.01),
    ]
    adopt(C.join(front, "Room_WallFront"))

    # ceiling light panels + copper coves
    lights = []
    for ix in range(-3, 4):
        for iy in range(-2, 3):
            lights.append(C.rbox("lp", (1.6, 0.5, 0.02), (ix * 2.4, iy * 2.4 - 0.4, H - 0.01), M["panel_light"], bevel=0))
    cove = [
        C.rbox("cove_l", (0.05, D - 0.6, 0.04), (-W / 2 + 0.25, 0, H - 0.25), M["copper_glow"], bevel=0),
        C.rbox("cove_r", (0.05, D - 0.6, 0.04), (W / 2 - 0.25, 0, H - 0.25), M["copper_glow"], bevel=0),
    ]
    adopt(C.join(lights + cove, "Room_Lights"))

    # ------------------------------------------------------------ video wall
    r_wall = (D / 2 - FOCUS[1]) - 0.5
    vw = C.curved_panel("VideoWall_Display", r_wall, 62, 2.7, segments=48,
                        location=(FOCUS[0], FOCUS[1], 2.35), mat=M["video"])
    adopt(vw)
    back = C.curved_panel("VideoWall_Frame", r_wall + 0.06, 64, 3.0, segments=48,
                          location=(FOCUS[0], FOCUS[1], 2.35), mat=M["deep_navy"])
    adopt(back)
    sill = C.curved_panel("VideoWall_Sill", r_wall - 0.02, 62, 0.04, segments=48,
                          location=(FOCUS[0], FOCUS[1], 0.95), mat=M["copper_glow"])
    adopt(sill)

    # ------------------------------------------------------------ workstations
    mon = monitor_proto(M)
    chair = chair_proto(M)
    desk = desk_proto(M)
    for o in (mon, chair, desk):
        o.location = (0, 0, -50)

    rows = [(5.6, (-30, -15, 0, 15, 30), 0.0), (3.4, (-24, -8, 8, 24), 0.3)]
    n_desk = n_mon = n_chair = 0
    for r, angles, platform in rows:
        if platform:
            adopt(C.rbox("Room_Platform", (W - 1.0, 3.2, platform), (0, FOCUS[1] + r - 0.4, platform / 2),
                         M["light_grey"], bevel=0.02))
            adopt(C.rbox("Room_PlatformEdge", (W - 1.0, 0.03, 0.02),
                         (0, FOCUS[1] + r - 2.0, platform), M["copper_glow"], bevel=0))
        for a in angles:
            rot = -math.radians(a)
            x, y, _ = polar(r, a)
            d = C.instance(desk, f"Workstation_{n_desk:02d}", (x, y, platform), rotation_z=rot)
            adopt(d)
            n_desk += 1
            for off in (-0.36, 0.36):
                mx = x + math.cos(rot) * off - math.sin(rot) * 0.18
                my = y + math.sin(rot) * off + math.cos(rot) * 0.18
                m = C.instance(mon, f"Monitor_{n_mon:02d}", (mx, my, platform + 0.77 + 0.37), rotation_z=rot)
                m.rotation_euler = (math.radians(-6), 0, rot)
                adopt(m)
                n_mon += 1
            cx = x + math.sin(rot) * 0.75
            cy = y - math.cos(rot) * 0.75
            ch = C.instance(chair, f"Chair_{n_chair:02d}", (cx, cy, platform), rotation_z=rot + math.pi)
            adopt(ch)
            n_chair += 1

    # supervisor island with a round operations table (network hologram anchor)
    table = [
        C.cylinder("t_base", 0.5, 0.72, (0, -4.6, 0.36), M["navy"], segments=48),
        C.cylinder("t_top", 1.15, 0.06, (0, -4.6, 0.75), M["wood"], segments=64),
        C.cylinder("t_ring", 1.16, 0.02, (0, -4.6, 0.785), M["copper_glow"], segments=64),
        C.cylinder("t_disc", 0.9, 0.01, (0, -4.6, 0.785), M["deep_navy"], segments=64),
    ]
    adopt(C.join(table, "OpsTable"))

    # side displays and glass partitions
    for sx in (-1, 1):
        sd = C.quad(f"SideDisplay_{'L' if sx < 0 else 'R'}", 2.4, 1.35, (sx * (W / 2 - 0.02), 1.5, 2.2), M["monitor"],
                    rotation=(0, 0, math.radians(-90 * sx)))
        adopt(sd)
        frame = C.rbox("sd_frame", (0.05, 2.5, 1.45), (sx * (W / 2 - 0.01), 1.5, 2.2), M["deep_navy"], bevel=0.01)
        adopt(frame)
        glass = [
            C.rbox("gp", (0.03, 3.4, 2.4), (sx * 6.6, -4.4, 1.2), M["partition"], bevel=0.005),
            C.rbox("gp_top", (0.06, 3.4, 0.05), (sx * 6.6, -4.4, 2.4), M["satin"], bevel=0.01),
        ]
        adopt(C.join(glass, f"Partition_{'L' if sx < 0 else 'R'}"))
        for iy in (-1, 1):
            adopt(C.rbox(f"Column_{sx}{iy}", (0.5, 0.5, H), (sx * (W / 2 - 1.6), iy * 3.6 + 1.0, H / 2),
                         M["white"], bevel=0.04))

    for o in (mon, chair, desk):
        import bpy
        bpy.data.objects.remove(o, do_unlink=True)

    C.export_glb("control-room.glb")
    if "--no-preview" not in args:
        C.render_preview("control-room.png", cam_location=(0, -8.5, 2.6), target=(0, 3.5, 1.6), lens=24,
                         world_strength=0.6)
    C.save_blend("control-room.blend")


if __name__ == "__main__":
    main()
