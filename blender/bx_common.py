"""
Beyond Experience — shared Blender helpers.

Imported by every create_*.py script. Provides:
  * a brand material library (PBR, glTF-compatible, reusable by name)
  * beveled primitives built with bmesh (no modifiers to apply)
  * join / origin / parenting utilities
  * GLB export, .blend save and preview rendering

All units are metres. Blender is Z-up; the glTF exporter converts to Y-up,
so a model facing Blender -Y faces +Z (towards the default camera) in three.js.
"""

import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MODELS_DIR = os.path.join(ROOT, "public", "models")
SOURCE_DIR = os.path.join(HERE, "source")
PREVIEW_DIR = os.path.join(HERE, "previews")
DATA_DIR = os.path.join(ROOT, "src", "data")

for _d in (MODELS_DIR, SOURCE_DIR, PREVIEW_DIR):
    os.makedirs(_d, exist_ok=True)


def script_args():
    """Arguments passed after `--` on the Blender command line."""
    if "--" in sys.argv:
        return sys.argv[sys.argv.index("--") + 1:]
    return []


# --------------------------------------------------------------------------
# Scene
# --------------------------------------------------------------------------

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    return scene


def link(obj, collection=None):
    (collection or bpy.context.scene.collection).objects.link(obj)
    return obj


def empty(name, location=(0, 0, 0), parent=None, collection=None):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = 0.1
    obj.location = location
    link(obj, collection)
    if parent:
        set_parent(obj, parent)
    return obj


def set_parent(child, parent):
    bpy.context.view_layer.update()
    world = child.matrix_world.copy()
    child.parent = parent
    child.matrix_world = world


# --------------------------------------------------------------------------
# Materials
# --------------------------------------------------------------------------

def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(h, alpha=1.0):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (_lin(r), _lin(g), _lin(b), alpha)


def material(name, color, metallic=0.0, roughness=0.5, emission=None,
             emission_strength=0.0, coat=0.0, coat_roughness=0.08, alpha=1.0):
    """Create (or reuse) a Principled BSDF material that exports cleanly to glTF."""
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_rgba(color)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if coat > 0:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    if emission:
        bsdf.inputs["Emission Color"].default_value = hex_rgba(emission)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(m, "surface_render_method"):
            m.surface_render_method = "BLENDED"
    m.diffuse_color = hex_rgba(color)
    # closed meshes: single-sided rendering in three.js (glTF doubleSided = false)
    m.use_backface_culling = alpha >= 1.0
    return m


class Palette:
    """Brand palette (sRGB hex). Kept in sync with src/config/brand.ts."""
    NAVY = "#252044"
    DEEP_NAVY = "#17142C"
    COPPER = "#D99450"
    LIGHT_COPPER = "#EDB579"
    IVORY = "#FAF9F6"
    LIGHT_GREY = "#EDEDF2"
    WHITE = "#FFFFFF"


def brand_materials():
    """Reusable material library. Names are stable: the app looks some of them up."""
    P = Palette
    return {
        "white": material("BX_WhitePaint", "#F3F2EE", 0.0, 0.34, coat=0.55),
        "ivory": material("BX_Ivory", P.IVORY, 0.0, 0.55),
        "navy": material("BX_NavyPaint", P.NAVY, 0.35, 0.36, coat=0.4),
        "deep_navy": material("BX_DeepNavy", P.DEEP_NAVY, 0.2, 0.5),
        "copper": material("BX_Copper", P.COPPER, 1.0, 0.26),
        "copper_glow": material("BX_CopperGlow", P.LIGHT_COPPER, 0.0, 0.4,
                                emission=P.LIGHT_COPPER, emission_strength=4.0),
        "satin": material("BX_SatinAluminium", "#D9DAE0", 1.0, 0.32),
        "steel": material("BX_BrushedSteel", "#B9BBC4", 1.0, 0.38),
        "dark_steel": material("BX_DarkSteel", "#4B4A57", 0.85, 0.46),
        "black": material("BX_SoftBlack", "#16151D", 0.0, 0.62),
        "glass_black": material("BX_BlackGlass", "#0C0B14", 0.0, 0.06, coat=1.0, coat_roughness=0.02),
        "screen": material("BX_Screen", "#1B1838", 0.0, 0.18,
                           emission="#2D2858", emission_strength=1.2),
        "pcb": material("BX_CircuitBoard", "#1E1B3A", 0.1, 0.55),
        "chip": material("BX_Chip", "#121118", 0.2, 0.4),
        "light_grey": material("BX_LightGrey", P.LIGHT_GREY, 0.0, 0.6),
        "led": material("BX_StatusLED", P.LIGHT_COPPER, 0.0, 0.3,
                        emission=P.LIGHT_COPPER, emission_strength=8.0),
        # --- realistic terminal finishes (retail ATM look)
        "silver": material("BX_SilverFascia", "#C5C8CE", 0.88, 0.27, coat=0.35, coat_roughness=0.12),
        "graphite": material("BX_GraphitePaint", "#55585F", 0.45, 0.5, coat=0.15),
        "cabinet": material("BX_CabinetGraphite", "#43464C", 0.4, 0.55),
        "gloss_black": material("BX_BlackGloss", "#0D0D11", 0.0, 0.1, coat=1.0, coat_roughness=0.03),
        "rubber": material("BX_Rubber", "#141418", 0.0, 0.85),
        "key_steel": material("BX_KeySteel", "#D2D4D9", 1.0, 0.22),
        "legend": material("BX_KeyLegend", "#15151A", 0.0, 0.55),
        "key_red": material("BX_KeyCancel", "#B8433B", 0.1, 0.35, coat=0.6),
        "key_amber": material("BX_KeyClear", "#D7A12A", 0.1, 0.35, coat=0.6),
        "key_green": material("BX_KeyEnter", "#3F8F6B", 0.1, 0.35, coat=0.6),
        "white_light": material("BX_TopperLight", "#FFFFFF", 0.0, 0.3,
                                emission="#FFFFFF", emission_strength=6.0),
        "label": material("BX_LabelPrint", "#E9EAEE", 0.0, 0.5),
        "reader_glow": material("BX_ReaderGlow", "#F2C089", 0.0, 0.3,
                                emission="#F2B979", emission_strength=7.0),
        "smoked": material("BX_SmokedPolycarbonate", "#1C1C24", 0.0, 0.08, coat=1.0, coat_roughness=0.02),
    }


# --------------------------------------------------------------------------
# Geometry
# --------------------------------------------------------------------------

def _finish(name, bm, mat, smooth_angle=40.0, collection=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if mat is not None:
        me.materials.append(mat)
    if smooth_angle:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(smooth_angle))
    obj = bpy.data.objects.new(name, me)
    link(obj, collection)
    return obj


def rbox(name, size, location=(0, 0, 0), mat=None, bevel=0.006, segments=3,
         rotation=(0, 0, 0), collection=None):
    """Rounded (beveled) box. size = full dimensions (x, y, z)."""
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_cube(bm, size=1.0, calc_uvs=True)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    b = min(bevel, min(size) * 0.45)
    if b > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=segments,
                        profile=0.5, affect="EDGES", clamp_overlap=True)
    obj = _finish(name, bm, mat, collection=collection)
    obj.location = location
    obj.rotation_euler = rotation
    return obj


def cylinder(name, radius, depth, location=(0, 0, 0), mat=None, segments=32,
             rotation=(0, 0, 0), radius2=None, collection=None, bevel=0.0):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments,
                          radius1=radius, radius2=radius if radius2 is None else radius2,
                          depth=depth, calc_uvs=True)
    if bevel > 0:
        rims = [e for e in bm.edges if not e.smooth or len(e.link_faces) == 2 and
                abs(e.link_faces[0].normal.dot(e.link_faces[1].normal)) < 0.5]
        bmesh.ops.bevel(bm, geom=rims, offset=bevel, segments=2, profile=0.5,
                        affect="EDGES", clamp_overlap=True)
    obj = _finish(name, bm, mat, smooth_angle=35, collection=collection)
    obj.location = location
    obj.rotation_euler = rotation
    return obj


def sphere(name, radius, location=(0, 0, 0), mat=None, segments=24, rings=12,
           scale=(1, 1, 1), collection=None):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=rings,
                              radius=radius, calc_uvs=True)
    obj = _finish(name, bm, mat, smooth_angle=80, collection=collection)
    obj.location = location
    obj.scale = scale
    return obj


def quad(name, width, height, location=(0, 0, 0), mat=None, rotation=(0, 0, 0),
         collection=None):
    """A single UV-mapped quad in the XZ plane facing -Y (the 'front').
    UV (0,0) bottom-left .. (1,1) top-right — used for screens and displays."""
    me = bpy.data.meshes.new(name)
    w, h = width / 2.0, height / 2.0
    verts = [(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)]
    me.from_pydata(verts, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for loop, co in zip(uv.data, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        loop.uv = co
    if mat is not None:
        me.materials.append(mat)
    obj = bpy.data.objects.new(name, me)
    link(obj, collection)
    obj.location = location
    obj.rotation_euler = rotation
    return obj


def curved_panel(name, radius, angle_deg, height, segments=24, location=(0, 0, 0),
                 mat=None, thickness=0.0, collection=None):
    """Concave cylindrical display strip (inner face toward the centre), UV 0..1.
    The arc is centred on -Y so the concave side faces the origin."""
    me = bpy.data.meshes.new(name)
    verts, faces, uvs = [], [], []
    a0 = math.radians(-angle_deg / 2.0)
    a1 = math.radians(angle_deg / 2.0)
    for i in range(segments + 1):
        t = i / segments
        a = a0 + (a1 - a0) * t
        x, y = math.sin(a) * radius, math.cos(a) * radius
        verts.append((x, y, -height / 2.0))
        verts.append((x, y, height / 2.0))
    for i in range(segments):
        a, b, c, d = i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1
        faces.append((a, b, c, d))  # counter-clockwise seen from the centre: normal faces inward
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            seg = vi // 2
            uv.data[li].uv = (seg / segments, float(vi % 2))
    if mat is not None:
        me.materials.append(mat)
    me.shade_smooth()
    obj = bpy.data.objects.new(name, me)
    link(obj, collection)
    obj.location = location
    return obj


def chaikin(points, iterations=2):
    """Corner-cutting smoothing of an open polyline (end points kept)."""
    pts = [tuple(p) for p in points]
    for _ in range(iterations):
        out = [pts[0]]
        for a, b in zip(pts[:-1], pts[1:]):
            out.append(tuple(a[i] * 0.75 + b[i] * 0.25 for i in range(2)))
            out.append(tuple(a[i] * 0.25 + b[i] * 0.75 for i in range(2)))
        out.append(pts[-1])
        pts = out
    return pts


def offset_polyline(points, distance):
    """Offset an open (y, z) polyline along its left-hand normal (towards +y for a
    top-to-bottom front profile)."""
    out = []
    n = len(points)
    for i, (y, z) in enumerate(points):
        a = points[max(0, i - 1)]
        b = points[min(n - 1, i + 1)]
        ty, tz = b[0] - a[0], b[1] - a[1]
        ln = math.hypot(ty, tz) or 1.0
        ty, tz = ty / ln, tz / ln
        # tangent points down the profile; rotate so the normal points backwards (+y)
        ny, nz = -tz, ty
        out.append((y + ny * distance, z + nz * distance))
    return out


def profile_extrude(name, outer, thickness, width, mat=None, bevel=0.01, segments=3,
                    smooth_angle=32.0, collection=None):
    """Shell panel: a (y, z) profile (top to bottom, front surface) thickened
    backwards and extruded along X over `width`, with rounded side edges."""
    inner = offset_polyline(outer, thickness)
    poly = list(outer) + list(reversed(inner))
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    x0 = -width / 2.0
    verts = [bm.verts.new((x0, y, z)) for (y, z) in poly]
    face = bm.faces.new(verts)
    res = bmesh.ops.extrude_face_region(bm, geom=[face])
    moved = [e for e in res["geom"] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=Vector((width, 0, 0)), verts=moved)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    if bevel > 0:
        # round only the edges where a side cap meets the shell surfaces
        caps = [f for f in bm.faces if abs(f.normal.x) > 0.9]
        edges = {e for f in caps for e in f.edges}
        bmesh.ops.bevel(bm, geom=list(edges), offset=bevel, segments=segments, profile=0.5,
                        affect="EDGES", clamp_overlap=True)
    # simple planar UVs: u along X, v along height
    uv = bm.loops.layers.uv.active
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            loop[uv].uv = (co.x / width + 0.5, co.z)
    return _finish(name, bm, mat, smooth_angle=smooth_angle, collection=collection)


def text_mesh(name, body, size, mat=None, extrude=0.001, location=(0, 0, 0),
              rotation=(math.radians(90), 0, 0), align="CENTER", bold=False, collection=None):
    """Real 3D lettering (Blender's built-in font) converted to a mesh.
    Default rotation stands the text up facing -Y (the front)."""
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.resolution_u = 3
    cu.align_x = align
    cu.align_y = "CENTER"
    if bold and "Bfont" in bpy.data.fonts:
        cu.font_bold = bpy.data.fonts["Bfont"]
    tmp = bpy.data.objects.new(name + "_curve", cu)
    link(tmp, collection)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg))
    bpy.data.objects.remove(tmp, do_unlink=True)
    bpy.data.curves.remove(cu)
    me.materials.clear()
    if mat is not None:
        me.materials.append(mat)
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    obj = bpy.data.objects.new(name, me)
    link(obj, collection)
    obj.location = location
    obj.rotation_euler = rotation
    return obj


def join(objs, name):
    """Join objects into the first one, rename, and centre its origin on its bounds."""
    objs = [o for o in objs if o is not None]
    target = objs[0]
    if len(objs) > 1:
        with bpy.context.temp_override(active_object=target, object=target,
                                       selected_objects=objs,
                                       selected_editable_objects=objs):
            bpy.ops.object.join()
    target.name = name
    target.data.name = name
    origin_to_bounds(target)
    return target


def origin_to_bounds(obj):
    me = obj.data
    if not me.vertices:
        return
    xs = [v.co.x for v in me.vertices]
    ys = [v.co.y for v in me.vertices]
    zs = [v.co.z for v in me.vertices]
    c = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, (min(zs) + max(zs)) / 2))
    me.transform(Matrix.Translation(-c))
    obj.matrix_world = obj.matrix_world @ Matrix.Translation(c)


def place(obj, matrix):
    """Apply a world transform matrix to an object composed at the origin."""
    # matrix_world is stale until the depsgraph updates, so compose it ourselves
    local = Matrix.LocRotScale(obj.location, obj.rotation_euler.to_quaternion(), obj.scale)
    obj.matrix_world = matrix @ local
    return obj


def instance(src, name, location=(0, 0, 0), rotation_z=0.0, scale=1.0, collection=None):
    """Linked duplicate — shares mesh data, so the glTF exporter writes the mesh once."""
    obj = bpy.data.objects.new(name, src.data)
    link(obj, collection)
    obj.location = location
    obj.rotation_euler = (0, 0, rotation_z)
    obj.scale = (scale, scale, scale)
    return obj


# --------------------------------------------------------------------------
# Output
# --------------------------------------------------------------------------

def export_glb(filename, use_selection=False):
    path = os.path.join(MODELS_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=use_selection,
        export_apply=True,
        export_yup=True,
        export_extras=True,
        export_cameras=False,
        export_lights=False,
    )
    size = os.path.getsize(path) if os.path.exists(path) else -1
    print(f"[scene] exported {path} ({size / 1024:.1f} KiB)")
    return path


def save_blend(filename):
    path = os.path.join(SOURCE_DIR, filename)
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)
    print(f"[scene] saved {path}")
    return path


def render_preview(filename, cam_location, target, lens=50, resolution=(1200, 800),
                   world_color="#F4F3F0", world_strength=0.9, sun_energy=2.5):
    """Studio render used to visually QA the generated asset (not shipped)."""
    scene = bpy.context.scene
    tgt = empty("PreviewTarget", target)
    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = lens
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    link(cam)
    cam.location = cam_location
    con = cam.constraints.new("TRACK_TO")
    con.target = tgt
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"
    scene.camera = cam

    world = bpy.data.worlds.new("PreviewWorld")
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = hex_rgba(world_color)
    bg.inputs["Strength"].default_value = world_strength

    sun = bpy.data.objects.new("PreviewSun", bpy.data.lights.new("PreviewSun", "SUN"))
    sun.data.energy = sun_energy
    sun.data.angle = math.radians(8)
    sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(-35))
    link(sun)
    key = bpy.data.objects.new("PreviewKey", bpy.data.lights.new("PreviewKey", "AREA"))
    key.data.energy = 400
    key.data.size = 3
    key.location = (cam_location[0] * 0.6 - 2, cam_location[1] * 0.6, cam_location[2] + 2)
    kc = key.constraints.new("TRACK_TO")
    kc.target = tgt
    kc.track_axis = "TRACK_NEGATIVE_Z"
    kc.up_axis = "UP_Y"
    link(key)

    try:
        scene.render.engine = "BLENDER_EEVEE"
    except TypeError:
        scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.resolution_x, scene.render.resolution_y = resolution
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "AgX" if "AgX" in [
        i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items
    ] else "Filmic"
    path = os.path.join(PREVIEW_DIR, filename)
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f"[scene] preview {path}")
    # remove preview rig so the saved .blend stays clean
    for o in (cam, tgt, sun, key):
        bpy.data.objects.remove(o, do_unlink=True)
    return path
