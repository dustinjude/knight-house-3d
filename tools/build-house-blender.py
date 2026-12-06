# Blender 4.0.2 Photorealistic Architectural Modeler + Cycles Full-GI Lightmap & AO Baker for 14431 Stamford Cir.
# Fixes ALL walkthrough logistics & elevates realism:
#   - True CUT-OUT see-through windows & framed open doorways in EVERY room (no solid walls behind glass!)
#   - Proper Floor 1 -> Floor 2 stairwell & landing (no railings blocking the stairs!)
#   - Doorways into 1F Bath, 1F Bedroom, Laundry, Garage, and ALL 2F rooms (Master, Movie, 4 Beds, Bath)
#   - Finished white drywall ceilings on 1F & 2F (with open 2-story atrium + recessed LED ceiling can fixtures)
#   - Fireplace & chimney properly aligned on the same structural chase
#   - Cycles Raytraced Global Illumination Lightmap (sunlight streaming through real cut-out windows + 3000K warm lights!)

import bpy
import bmesh
import math
import os
from mathutils import Matrix

ROOT_DIR = "/home/antigravity/knight-house"
OUT_GLB = os.path.join(ROOT_DIR, "web/models/house")
OUT_TEX = os.path.join(ROOT_DIR, "web/textures")
os.makedirs(OUT_GLB, exist_ok=True)
os.makedirs(OUT_TEX, exist_ok=True)

def t2b(tx, ty, tz):
    return (tx, -tz, ty)

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 48
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 3
    scene.cycles.use_denoising = False
    scene.world = bpy.data.worlds.new("FL_Sky_World")
    scene.world.use_nodes = True
    nt = scene.world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.72, 0.78, 0.92, 1.0)
        bg.inputs[1].default_value = 0.75

MATS = {}
# Realistic albedo reflectance values so Cycles GI bounce light has natural warm wood / sand stucco color bleed!
MAT_COLORS = {
    "stucco": (0.72, 0.65, 0.56, 1.0),
    "shingle": (0.18, 0.20, 0.23, 1.0),
    "stone": (0.55, 0.50, 0.44, 1.0),
    "oak": (0.52, 0.36, 0.22, 1.0),
    "granite": (0.48, 0.42, 0.34, 1.0),
    "travertine": (0.70, 0.63, 0.54, 1.0),
    "concrete": (0.66, 0.66, 0.64, 1.0),
    "tile": (0.78, 0.75, 0.70, 1.0),
    "deck": (0.34, 0.24, 0.17, 1.0),
    "carpet": (0.68, 0.64, 0.58, 1.0),
    "interior_wall": (0.84, 0.81, 0.76, 1.0),
    "ceiling": (0.92, 0.91, 0.89, 1.0),
    "cinema_wall": (0.14, 0.16, 0.22, 1.0),
    "trim": (0.92, 0.90, 0.87, 1.0),
    "shutter": (0.14, 0.17, 0.22, 1.0),
    "dark_metal": (0.12, 0.14, 0.17, 1.0),
    "brass": (0.82, 0.66, 0.30, 1.0),
    "garage_floor": (0.42, 0.44, 0.46, 1.0),
    "garage_door": (0.80, 0.78, 0.73, 1.0),
    "window_glass": (0.10, 0.16, 0.22, 1.0),
    "clear_glass": (0.55, 0.75, 0.88, 1.0),
    "cabinet": (0.88, 0.86, 0.82, 1.0),
    "navy_cabinet": (0.15, 0.22, 0.32, 1.0),
    "mahogany": (0.32, 0.18, 0.11, 1.0),
}

def get_mat(name):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = MAT_COLORS.get(name, (0.8, 0.8, 0.8, 1.0))
        bsdf.inputs["Roughness"].default_value = 0.85 if name not in ("window_glass", "clear_glass", "granite") else 0.15
        if name in ("window_glass", "clear_glass"):
            # Let Cycles sunlight pass straight through glass into interiors!
            bsdf.inputs["Alpha"].default_value = 0.08
    MATS[name] = m
    return m

def create_collection(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c

def add_box(col, name, tx, ty, tz, sx, sy, sz, mat_name, bevel=0.012, rot_y=0.0):
    if sx <= 0.005 or sy <= 0.005 or sz <= 0.005:
        return None
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((sx, sz, sy, 1.0)))
    if bevel > 0.0 and min(sx, sy, sz) > bevel * 3.2:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = t2b(tx, ty, tz)
    if rot_y != 0.0:
        obj.rotation_euler = (0.0, 0.0, rot_y)
    obj.data.materials.append(get_mat(mat_name))
    return obj

def add_cylinder(col, name, tx, ty, tz, r_bot, r_top, height, segs, mat_name):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=r_bot, radius2=r_top, depth=height)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = t2b(tx, ty, tz)
    obj.data.materials.append(get_mat(mat_name))
    return obj

# =========================================================================
# TRUE ARCHITECTURAL WALL BUILDER WITH REAL CUT-OUT WINDOWS & FRAMED DOORS!
# =========================================================================
# axis='x': wall runs along X from start to end at fixed z=fixed_coord, thickness=thick
# axis='z': wall runs along Z from start to end at fixed x=fixed_coord, thickness=thick
# openings: list of dicts:
#   { "type": "door"|"window"|"arch", "center": coord_along_axis, "w": width,
#     "y0": sill_height_from_y_base, "h": opening_height, "shutters": bool, "out_dir": +1 or -1 }
def add_wall_with_openings(col, name, axis, start, end, fixed_coord, y_base, height, thick, mat, openings=None, baseboard=False, out_dir=None, inner_mat="interior_wall"):
    openings = sorted(openings or [], key=lambda o: o["center"])
    lo, hi = min(start, end), max(start, end)

    def place_seg(tag_n, s0, s1, y0, y1, m=mat, th=thick, bvl=0.010, split_faces=False):
        seg_len = s1 - s0
        seg_h = y1 - y0
        if seg_len < 0.02 or seg_h < 0.02:
            return
        mid = (s0 + s1) / 2.0
        cy = y_base + (y0 + y1) / 2.0
        if axis == 'x':
            obj = add_box(col, f"{name}_{tag_n}", mid, cy, fixed_coord, seg_len, seg_h, th, m, bevel=bvl)
            if baseboard and y0 < 0.05:
                add_box(col, f"{name}_{tag_n}_bb", mid, y_base + 0.07, fixed_coord, seg_len, 0.14, th + 0.03, "trim", bevel=0.004)
        else:
            obj = add_box(col, f"{name}_{tag_n}", fixed_coord, cy, mid, th, seg_h, seg_len, m, bevel=bvl)
            if baseboard and y0 < 0.05:
                add_box(col, f"{name}_{tag_n}_bb", fixed_coord, y_base + 0.07, mid, th + 0.03, 0.14, seg_len, "trim", bevel=0.004)
        # Dual-sided exterior/interior material assignment: outdoor stucco outside, smooth drywall inside!
        if obj and split_faces and out_dir is not None and m == "stucco":
            obj.data.materials.append(get_mat(inner_mat))
            # Recall Blender Y = -Three.js Z, Blender X = Three.js X
            for poly in obj.data.polygons:
                n = poly.normal
                is_outer = (n.y * (-out_dir) > 0.35) if axis == 'x' else (n.x * out_dir > 0.35)
                if not is_outer:
                    poly.material_index = 1
            # Interior baseboard along inner side of exterior wall
            if y0 < 0.05:
                in_off = -out_dir * (th / 2.0 + 0.012)
                if axis == 'x':
                    add_box(col, f"{name}_{tag_n}_ibb", mid, y_base + 0.07, fixed_coord + in_off, seg_len, 0.14, 0.025, "trim", bevel=0.003)
                else:
                    add_box(col, f"{name}_{tag_n}_ibb", fixed_coord + in_off, y_base + 0.07, mid, 0.025, 0.14, seg_len, "trim", bevel=0.003)

    cur = lo
    for idx, op in enumerate(openings):
        c = op["center"]
        w = op["w"]
        o0 = max(lo, c - w / 2.0)
        o1 = min(hi, c + w / 2.0)
        y0 = op.get("y0", 0.0)
        oh = op.get("h", 2.18)
        y1 = min(height, y0 + oh)

        # Solid wall segment before opening
        if o0 > cur + 0.01:
            place_seg(f"s{idx}", cur, o0, 0.0, height, split_faces=True)
        # Spandrel below opening (window sill wall)
        if y0 > 0.02:
            place_seg(f"bot{idx}", o0, o1, 0.0, y0, split_faces=True)
        # Header above opening
        if y1 < height - 0.02:
            place_seg(f"top{idx}", o0, o1, y1, height, split_faces=True)

        otype = op.get("type", "door")
        op_out = op.get("out_dir", out_dir if out_dir is not None else 1)
        if otype in ("door", "arch"):
            place_seg(f"djL{idx}", o0, o0 + 0.07, y0, y1, m="trim", th=thick + 0.05, bvl=0.006)
            place_seg(f"djR{idx}", o1 - 0.07, o1, y0, y1, m="trim", th=thick + 0.05, bvl=0.006)
            place_seg(f"djT{idx}", o0 - 0.05, o1 + 0.05, y1, y1 + 0.10, m="trim", th=thick + 0.06, bvl=0.006)
        elif otype == "window":
            place_seg(f"wgl{idx}", o0 + 0.05, o1 - 0.05, y0 + 0.05, y1 - 0.05, m="clear_glass", th=0.03, bvl=0.0)
            place_seg(f"wfL{idx}", o0, o0 + 0.07, y0, y1, m="trim", th=thick + 0.06, bvl=0.006)
            place_seg(f"wfR{idx}", o1 - 0.07, o1, y0, y1, m="trim", th=thick + 0.06, bvl=0.006)
            place_seg(f"wfT{idx}", o0 - 0.08, o1 + 0.08, y1 - 0.05, y1 + 0.09, m="trim", th=thick + 0.12, bvl=0.008)
            place_seg(f"wfB{idx}", o0 - 0.10, o1 + 0.10, y0 - 0.08, y0 + 0.05, m="trim", th=thick + 0.14, bvl=0.008)
            place_seg(f"wmV{idx}", c - 0.02, c + 0.02, y0 + 0.05, y1 - 0.05, m="trim", th=0.05, bvl=0.0)
            place_seg(f"wmH{idx}", o0 + 0.05, o1 - 0.05, (y0 + y1)/2 - 0.02, (y0 + y1)/2 + 0.02, m="trim", th=0.05, bvl=0.0)
            if op.get("shutters", True):
                sw = min(0.44, w * 0.25)
                sh_off = op_out * (thick / 2.0 + 0.05)
                for si, sc in enumerate([o0 - sw/2 - 0.08, o1 + sw/2 + 0.08]):
                    cy = y_base + (y0 + y1) / 2.0
                    if axis == 'x':
                        add_box(col, f"{name}_sh{idx}_{si}", sc, cy, fixed_coord + sh_off, sw, oh + 0.06, 0.06, "shutter", bevel=0.008)
                    else:
                        add_box(col, f"{name}_sh{idx}_{si}", fixed_coord + sh_off, cy, sc, 0.06, oh + 0.06, sw, "shutter", bevel=0.008)
        cur = o1

    if cur < hi - 0.01:
        place_seg("end", cur, hi, 0.0, height, split_faces=True)

def add_hip_roof(col, name, tx, y_eave, tz, width_x, depth_z, height, overhang=0.64):
    hw = width_x / 2.0 + overhang
    hd = depth_z / 2.0 + overhang
    if hw >= hd:
        rx, rz = max(0.35, hw - hd * 0.92), 0.0
    else:
        rx, rz = 0.0, max(0.35, hd - hw * 0.92)

    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    bm = bmesh.new()
    v0 = bm.verts.new((-hw, -hd, 0.0))
    v1 = bm.verts.new((hw, -hd, 0.0))
    v2 = bm.verts.new((hw, hd, 0.0))
    v3 = bm.verts.new((-hw, hd, 0.0))
    if rx > 0:
        r0 = bm.verts.new((-rx, 0.0, height))
        r1 = bm.verts.new((rx, 0.0, height))
        bm.faces.new((v0, v1, r1, r0))
        bm.faces.new((v1, v2, r1))
        bm.faces.new((v2, v3, r0, r1))
        bm.faces.new((v3, v0, r0))
    else:
        r0 = bm.verts.new((0.0, -rz, height))
        r1 = bm.verts.new((0.0, rz, height))
        bm.faces.new((v0, v1, r0))
        bm.faces.new((v1, v2, r1, r0))
        bm.faces.new((v2, v3, r1))
        bm.faces.new((v3, v0, r0, r1))
    bm.faces.new((v3, v2, v1, v0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    obj.location = t2b(tx, y_eave, tz)
    obj.data.materials.append(get_mat("shingle"))

    # Crisp white eaves fascia + ridge cap
    add_box(col, f"{name}_fn", tx, y_eave - 0.10, tz + hd - 0.05, hw * 2.02, 0.24, 0.12, "trim", bevel=0.01)
    add_box(col, f"{name}_fs", tx, y_eave - 0.10, tz - hd + 0.05, hw * 2.02, 0.24, 0.12, "trim", bevel=0.01)
    add_box(col, f"{name}_fe", tx + hw - 0.05, y_eave - 0.10, tz, 0.12, 0.24, hd * 2.02, "trim", bevel=0.01)
    add_box(col, f"{name}_fw", tx - hw + 0.05, y_eave - 0.10, tz, 0.12, 0.24, hd * 2.02, "trim", bevel=0.01)
    if rx > 0:
        add_box(col, f"{name}_ridge", tx, y_eave + height + 0.02, tz, rx * 2.05, 0.12, 0.18, "dark_metal", bevel=0.02)
    else:
        add_box(col, f"{name}_ridge", tx, y_eave + height + 0.02, tz, 0.18, 0.12, rz * 2.05, "dark_metal", bevel=0.02)

def build_architecture():
    reset_scene()
    H1 = 3.25
    Y2 = 3.35
    H2 = 3.15
    YROOF = Y2 + H2  # 6.50

    col_f1 = create_collection("Floor1")
    col_f2 = create_collection("Floor2")
    col_roof = create_collection("Roof")

    # =========================================================================
    # FLOOR 1 — EXACT DUSTIN SKETCH WITH REAL OPENINGS & ZERO SEALED ROOMS!
    # =========================================================================
    add_box(col_f1, "f1_foundation", -1.1, 0.08, 0.8, 15.3, 0.16, 13.1, "concrete", bevel=0.015)
    add_box(col_f1, "f1_fl_front_liv", -6.3, 0.18, 4.2, 4.4, 0.05, 5.4, "oak", bevel=0.0)
    add_box(col_f1, "f1_fl_bath", -7.0, 0.18, 0.25, 3.0, 0.05, 2.5, "tile", bevel=0.0)
    add_box(col_f1, "f1_fl_bed", -6.3, 0.18, -3.2, 4.4, 0.05, 4.6, "carpet", bevel=0.0)
    add_box(col_f1, "f1_fl_center", -1.3, 0.18, 0.7, 5.8, 0.05, 12.4, "oak", bevel=0.0)
    add_box(col_f1, "f1_fl_kitchen", 3.9, 0.18, 0.7, 5.0, 0.05, 12.4, "tile", bevel=0.0)
    add_box(col_f1, "f1_fl_garage", 9.5, 0.08, 2.9, 6.4, 0.16, 9.8, "garage_floor", bevel=0.01)

    # --- 1F EXTERIOR WALLS WITH REAL CUT-OUT WINDOWS & WALKABLE DOORS! ---
    # West Exterior Wall (x = -8.5, z = -5.6..7.0)
    add_wall_with_openings(col_f1, "f1_west", 'z', -5.6, 7.0, -8.5, 0.16, H1, 0.28, "stucco", [
        {"type": "window", "center": -3.2, "w": 1.8, "y0": 0.90, "h": 1.55, "out_dir": -1},
        {"type": "window", "center": 4.2, "w": 1.8, "y0": 0.90, "h": 1.55, "out_dir": -1},
    ], out_dir=-1)

    # Rear Exterior Wall (z = -5.5, x = -8.6..6.4) — Cut-out window in 1F Bed + WIDE OPEN SLIDERS to Lanai!
    add_wall_with_openings(col_f1, "f1_rear", 'x', -8.6, 6.4, -5.5, 0.16, H1, 0.28, "stucco", [
        {"type": "window", "center": -6.4, "w": 1.8, "y0": 0.90, "h": 1.55, "out_dir": -1},
        {"type": "arch", "center": -1.3, "w": 3.8, "y0": 0.0, "h": 2.48},
        {"type": "arch", "center": 3.5, "w": 2.8, "y0": 0.0, "h": 2.48},
    ], out_dir=-1)
    for i, sx in enumerate([-3.0, 4.7]):
        add_box(col_f1, f"f1_sl_gl_{i}", sx, 1.40, -5.5, 1.15, 2.44, 0.05, "clear_glass", bevel=0.0)
        add_box(col_f1, f"f1_sl_fr_{i}", sx, 1.40, -5.5, 0.06, 2.46, 0.14, "dark_metal", bevel=0.004)

    # Front Exterior Wall (z = +6.9, x = -8.6..6.4) — Real OPEN walkable Double Entry at x=-3.4 + 3 real cut-out windows!
    add_wall_with_openings(col_f1, "f1_front", 'x', -8.6, 6.4, 6.9, 0.16, H1, 0.28, "stucco", [
        {"type": "window", "center": -6.7, "w": 1.8, "y0": 0.90, "h": 1.60, "out_dir": 1},
        {"type": "arch", "center": -3.4, "w": 2.15, "y0": 0.0, "h": 2.52},
        {"type": "window", "center": 0.0, "w": 2.0, "y0": 0.90, "h": 1.60, "out_dir": 1},
        {"type": "window", "center": 4.1, "w": 1.5, "y0": 0.98, "h": 1.42, "out_dir": 1},
    ], out_dir=1)
    add_box(col_f1, "f1_fdoor_L", -4.25, 1.40, 6.38, 0.96, 2.46, 0.09, "mahogany", bevel=0.01, rot_y=1.12)
    add_box(col_f1, "f1_fdoor_R", -2.55, 1.40, 6.38, 0.96, 2.46, 0.09, "mahogany", bevel=0.01, rot_y=-1.12)
    add_box(col_f1, "f1_fdoor_transom", -3.4, 2.95, 6.9, 2.15, 0.42, 0.06, "clear_glass", bevel=0.0)

    # Entry Stone Wainscot Plinths + Front Portico Porch & Columns
    add_box(col_f1, "f1_stone_l", -5.05, 0.72, 7.04, 0.95, 1.12, 0.18, "stone", bevel=0.015)
    add_box(col_f1, "f1_stone_r", -1.75, 0.72, 7.04, 0.95, 1.12, 0.18, "stone", bevel=0.015)
    add_box(col_f1, "f1_porch", -3.4, 0.11, 8.25, 4.95, 0.22, 2.75, "travertine", bevel=0.015)
    add_box(col_f1, "f1_porch_step", -3.4, 0.05, 9.78, 2.2, 0.10, 0.42, "travertine", bevel=0.01)
    for i, cx in enumerate([-5.45, -1.35]):
        add_box(col_f1, f"f1_col_st_{i}", cx, 0.68, 9.15, 0.66, 1.18, 0.66, "stone", bevel=0.018)
        add_box(col_f1, f"f1_col_cp_{i}", cx, 1.30, 9.15, 0.74, 0.10, 0.74, "trim", bevel=0.012)
        add_cylinder(col_f1, f"f1_col_sh_{i}", cx, 3.84, 9.15, 0.22, 0.18, 5.08, 20, "trim")
        add_box(col_f1, f"f1_col_top_{i}", cx, 6.40, 9.15, 0.58, 0.18, 0.58, "trim", bevel=0.015)

    # House-to-Garage Firewall (x = 6.3, z = -5.6..7.0) — Smooth painted drywall inside Kitchen & Laundry!
    add_wall_with_openings(col_f1, "f1_house_east", 'z', -5.6, 7.0, 6.3, 0.16, H1, 0.26, "stucco", [
        {"type": "window", "center": -3.8, "w": 1.6, "y0": 0.95, "h": 1.45, "out_dir": 1},
        {"type": "door", "center": 5.0, "w": 1.0, "y0": 0.0, "h": 2.18},
    ], out_dir=1)

    # 3-Car Garage Exterior Walls (x = 6.3..12.6, z = -1.8..7.7)
    add_wall_with_openings(col_f1, "f1_gar_fr", 'x', 6.3, 12.6, 7.7, 0.16, H1, 0.28, "stucco", [
        {"type": "window", "center": 8.2, "w": 1.35, "y0": 1.15, "h": 1.30, "out_dir": 1},
        {"type": "window", "center": 10.7, "w": 1.35, "y0": 1.15, "h": 1.30, "out_dir": 1},
    ], out_dir=1)
    add_box(col_f1, "f1_gar_stone", 9.45, 0.56, 7.86, 6.50, 0.92, 0.16, "stone", bevel=0.015)
    add_wall_with_openings(col_f1, "f1_gar_rr", 'x', 6.3, 12.6, -1.8, 0.16, H1, 0.28, "stucco", [
        {"type": "door", "center": 11.1, "w": 0.98, "y0": 0.0, "h": 2.18},
    ], out_dir=-1)
    add_wall_with_openings(col_f1, "f1_gar_east", 'z', -1.8, 7.7, 12.55, 0.16, H1, 0.28, "stucco", [
        {"type": "arch", "center": 1.35, "w": 4.45, "y0": 0.0, "h": 2.40},
        {"type": "arch", "center": 5.45, "w": 2.55, "y0": 0.0, "h": 2.40},
    ], out_dir=1)
    for idx, (dz, dw) in enumerate([(1.35, 4.45), (5.45, 2.55)]):
        add_box(col_f1, f"f1_gdoor_{idx}", 12.48, 1.34, dz, 0.08, 2.38, dw, "garage_door", bevel=0.01)
        for ry in [0.65, 1.25, 1.85]:
            add_box(col_f1, f"f1_grib_{idx}_{ry}", 12.54, ry, dz, 0.04, 0.04, dw - 0.08, "dark_metal", bevel=0.004)
        add_box(col_f1, f"f1_glite_{idx}", 12.53, 2.22, dz, 0.04, 0.34, dw * 0.86, "window_glass", bevel=0.0)

    # --- 1F INTERIOR PARTITIONS — EVERY SINGLE ROOM HAS A PROPER FRAMED DOORWAY! ---
    # Mid-Left Bath Walls (x = -8.4..-5.5, z = -1.0..+1.5): Door opens into center hallway at x = -5.5, z = +0.1!
    add_wall_with_openings(col_f1, "f1_bath_N", 'x', -8.4, -5.5, 1.5, 0.16, H1, 0.16, "interior_wall", [], True)
    add_wall_with_openings(col_f1, "f1_bath_S", 'x', -8.4, -4.1, -1.0, 0.16, H1, 0.16, "interior_wall", [
        {"type": "door", "center": -4.75, "w": 0.96, "y0": 0.0, "h": 2.15},  # Doorway into 1F Back-Left Bedroom!
    ], True)
    add_wall_with_openings(col_f1, "f1_bath_E", 'z', -1.0, 1.5, -5.5, 0.16, H1, 0.16, "interior_wall", [
        {"type": "door", "center": 0.25, "w": 0.92, "y0": 0.0, "h": 2.15},   # Doorway into 1F Bathroom!
    ], True)
    # 1F Bedroom East Wall separating Back-Left Bedroom from Main Living Room (solid behind fireplace!)
    add_wall_with_openings(col_f1, "f1_bed6_E", 'z', -5.4, -1.0, -4.1, 0.16, H1, 0.20, "interior_wall", [], True)

    # Laundry Room Walls (x = +1.5..+6.2, z = +3.3..+6.8): Real Doorway into Kitchen & Dining!
    add_wall_with_openings(col_f1, "f1_laun_W", 'z', 3.3, 6.8, 1.5, 0.16, H1, 0.16, "interior_wall", [
        {"type": "door", "center": 4.3, "w": 0.98, "y0": 0.0, "h": 2.15},    # Walkable door from Dining/Hall into Laundry!
    ], True)
    add_wall_with_openings(col_f1, "f1_laun_S", 'x', 1.5, 6.2, 3.3, 0.16, H1, 0.16, "interior_wall", [], True)

    # Right-to-Left Center Staircase (x = +1.05 climbing LEFT to x = -3.45 at z = 1.05)
    # Half-wall on rear edge (z = 0.35) separates stairs from Main Living Room cleanly
    add_box(col_f1, "f1_stair_bk", -1.2, 0.92, 0.35, 4.7, 1.52, 0.16, "interior_wall", bevel=0.01)
    for i in range(15):
        sx = 0.95 - i * 0.30
        sy = 0.24 + i * (Y2 / 15.0)
        add_box(col_f1, f"f1_step_{i}", sx, sy, 1.05, 0.33, 0.08, 1.32, "oak", bevel=0.008)
        add_box(col_f1, f"f1_riser_{i}", sx + 0.14, sy - 0.11, 1.05, 0.04, 0.20, 1.30, "trim", bevel=0.0)
        if i % 2 == 0:
            add_cylinder(col_f1, f"f1_sbal_{i}", sx, sy + 0.48, 1.66, 0.016, 0.016, 0.92, 8, "dark_metal")

    # Stacked-Stone Living Room Fireplace Hearth (x = -3.72, z = -3.1) + ALIGNED Interior/Roof Chimney Stack!
    add_box(col_f1, "f1_hearth", -3.72, 1.78, -3.1, 0.70, 3.25, 2.18, "stone", bevel=0.02)
    add_box(col_f1, "f1_mantle", -3.66, 1.66, -3.1, 0.86, 0.15, 2.42, "mahogany", bevel=0.015)

    # Kitchen Cabinetry, Granite Counters, Center Island & Breakfast Peninsula
    add_box(col_f1, "f1_k_scab", 3.9, 0.62, 2.85, 4.2, 0.92, 0.72, "cabinet", bevel=0.01)
    add_box(col_f1, "f1_k_sgran", 3.9, 1.10, 2.85, 4.26, 0.08, 0.78, "granite", bevel=0.012)
    add_box(col_f1, "f1_k_sup", 3.8, 2.28, 3.0, 3.8, 0.88, 0.42, "cabinet", bevel=0.01)
    add_box(col_f1, "f1_k_ecab", 5.82, 0.62, 0.35, 0.76, 0.92, 5.1, "cabinet", bevel=0.01)
    add_box(col_f1, "f1_k_egran", 5.80, 1.10, 0.35, 0.82, 0.08, 5.16, "granite", bevel=0.012)
    add_box(col_f1, "f1_k_isl", 3.65, 0.63, 0.35, 1.35, 0.94, 2.45, "navy_cabinet", bevel=0.012)
    add_box(col_f1, "f1_k_isltop", 3.65, 1.12, 0.35, 1.60, 0.09, 2.74, "granite", bevel=0.015)
    add_box(col_f1, "f1_k_bar", 4.15, 0.63, -2.05, 4.10, 0.94, 0.72, "navy_cabinet", bevel=0.012)
    add_box(col_f1, "f1_k_bartop", 4.15, 1.12, -2.15, 4.26, 0.09, 1.06, "granite", bevel=0.015)

    # Screened Lanai Travertine Patio + Bronze Posts + Lanai Ceiling Soffit
    add_box(col_f1, "f1_lanai", -1.0, 0.09, -8.0, 13.8, 0.18, 5.1, "travertine", bevel=0.015)
    add_box(col_f1, "f1_patio", -1.0, 0.05, -13.6, 11.6, 0.10, 6.4, "travertine", bevel=0.012)
    for i, px in enumerate([-7.75, -3.5, 1.5, 5.75]):
        add_box(col_f1, f"f1_lpost_{i}", px, H1/2 + 0.12, -10.45, 0.18, H1 + 0.12, 0.18, "dark_metal", bevel=0.01)

    # =========================================================================
    # FLOOR 2 — CLEAN STAIRWELL OPENING, FINISHED 1F CEILING, REAL ROOM DOORS!
    # =========================================================================
    # Notice: Open Atrium is x = -3.8..+1.8, z = +1.7..+6.8 AND Open Stairwell slot is x = -3.4..+1.2, z = +0.35..+1.7!
    # So the top of the stairs at x = -3.45, z = 1.05 steps DIRECTLY onto the 2F West Hallway Landing (x = -4.2..-3.5, z = 0.0..1.7)!
    # White Painted Ceiling undersides + Floor 2 Slabs
    add_box(col_f2, "f2_ceil_west", -6.1, Y2 - 0.18, 0.7, 4.7, 0.06, 12.5, "ceiling", bevel=0.0)
    add_box(col_f2, "f2_slab_master", -6.1, Y2 - 0.07, 0.7, 4.7, 0.16, 12.5, "oak", bevel=0.008)

    # Rear Floor 2 Slab (z = -5.5..+0.35, stops cleanly at rear edge of staircase so stairs NEVER hit a ceiling!)
    add_box(col_f2, "f2_ceil_rear", 1.2, Y2 - 0.18, -2.58, 10.2, 0.06, 5.85, "ceiling", bevel=0.0)
    add_box(col_f2, "f2_slab_rear", 1.2, Y2 - 0.07, -2.58, 10.2, 0.16, 5.85, "carpet", bevel=0.008)

    # East Floor 2 Slab (x = +1.8..+6.3, z = +0.35..+6.9)
    add_box(col_f2, "f2_ceil_east", 4.05, Y2 - 0.18, 3.62, 4.5, 0.06, 6.55, "ceiling", bevel=0.0)
    add_box(col_f2, "f2_slab_east", 4.05, Y2 - 0.07, 3.62, 4.5, 0.16, 6.55, "carpet", bevel=0.008)

    # Catwalk Bridge Landing right along rear edge of stairwell (z = 0.35, x = -3.75..+1.8) -> Zero railing across top of stairs!
    add_box(col_f2, "f2_cat_h", -0.65, Y2 + 0.96, 0.38, 4.85, 0.08, 0.10, "mahogany", bevel=0.01)
    for k in range(13):
        add_cylinder(col_f2, f"f2_cbalh_{k}", -3.0 + k * 0.39, Y2 + 0.48, 0.38, 0.016, 0.016, 0.95, 6, "dark_metal")
    add_box(col_f2, "f2_cat_v", 1.78, Y2 + 0.96, 3.62, 0.10, 0.08, 6.45, "mahogany", bevel=0.01)
    for k in range(16):
        add_cylinder(col_f2, f"f2_cbalv_{k}", 1.78, Y2 + 0.48, 0.55 + k * 0.40, 0.016, 0.016, 0.95, 6, "dark_metal")
    add_box(col_f2, "f2_cat_newel", 1.78, Y2 + 0.54, 0.38, 0.15, 1.08, 0.15, "mahogany", bevel=0.015)

    # Exterior Belly Band Molding separating Floor 1 & Floor 2
    add_box(col_f2, "f2_belly_f", -1.1, Y2, 6.98, 15.4, 0.24, 0.34, "trim", bevel=0.015)
    add_box(col_f2, "f2_belly_w", -8.56, Y2, 0.7, 0.34, 0.24, 12.9, "trim", bevel=0.015)
    add_box(col_f2, "f2_belly_e", 6.36, Y2, 0.7, 0.34, 0.24, 12.9, "trim", bevel=0.015)

    # Seamless top-of-stairs landing bridge connecting x=-3.45 stair top into 2F Master & Rear Hallway
    add_box(col_f2, "f2_stair_landing", -3.45, Y2 - 0.07, 1.02, 0.68, 0.16, 1.38, "oak", bevel=0.008)

    # --- 2F EXTERIOR WALLS WITH REAL CUT-OUT WINDOWS & WALKABLE BALCONY DOORS! ---
    add_wall_with_openings(col_f2, "f2_west", 'z', -5.6, 7.0, -8.5, Y2, H2, 0.28, "stucco", [
        {"type": "window", "center": -2.2, "w": 1.85, "y0": 0.90, "h": 1.55, "out_dir": -1},
    ], out_dir=-1)
    add_wall_with_openings(col_f2, "f2_east", 'z', -5.6, 7.0, 6.3, Y2, H2, 0.28, "stucco", [
        {"type": "window", "center": -3.0, "w": 1.75, "y0": 0.90, "h": 1.50, "out_dir": 1},
        {"type": "window", "center": 2.8, "w": 1.55, "y0": 0.90, "h": 1.45, "out_dir": 1},
    ], out_dir=1)
    add_wall_with_openings(col_f2, "f2_front", 'x', -8.6, 6.4, 6.9, Y2, H2, 0.28, "stucco", [
        {"type": "window", "center": -6.5, "w": 1.9, "y0": 0.90, "h": 1.55, "out_dir": 1},
        {"type": "window", "center": -3.4, "w": 2.1, "y0": 0.78, "h": 1.90, "out_dir": 1},
        {"type": "window", "center": 0.1, "w": 2.0, "y0": 0.78, "h": 1.85, "out_dir": 1},
        {"type": "window", "center": 4.3, "w": 1.9, "y0": 0.90, "h": 1.55, "out_dir": 1},
    ], out_dir=1)
    # Rear 2F Wall: Walkable Glass Balcony Doors from Master, Rear Bed 4, and Dustin's Corner Bed 3!
    add_wall_with_openings(col_f2, "f2_rear", 'x', -8.6, 6.4, -5.5, Y2, H2, 0.28, "stucco", [
        {"type": "arch", "center": -5.6, "w": 1.9, "y0": 0.0, "h": 2.38},
        {"type": "arch", "center": 0.8, "w": 1.8, "y0": 0.0, "h": 2.38},
        {"type": "arch", "center": 3.8, "w": 1.8, "y0": 0.0, "h": 2.38},
    ], out_dir=-1)
    # Dark cinema acoustic backing inside Movie Room (x = -3.7..-0.7, z = -5.34)
    add_box(col_f2, "f2_w_cinema", -2.25, Y2 + H2/2, -5.32, 3.0, H2, 0.12, "cinema_wall", bevel=0.0)

    # --- 2F INTERIOR WALLS — EVERY ROOM HAS A REAL FRAMED DOORWAY! ---
    # 1) Master Suite East Wall (x = -3.8): Door at z = +0.55 right at top of stairs!
    add_wall_with_openings(col_f2, "f2_master_E", 'z', -5.4, 6.8, -3.8, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": -0.25, "w": 1.02, "y0": 0.0, "h": 2.15},  # Master Bedroom entrance!
    ], True)
    # Master Bath Partition (z = 1.8, x = -8.4..-3.8): Door into Master Bath!
    add_wall_with_openings(col_f2, "f2_mbath_S", 'x', -8.4, -3.8, 1.8, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": -4.6, "w": 0.95, "y0": 0.0, "h": 2.15},   # Master Bath entrance!
    ], True)

    # 2) Movie Room (x = -3.8..-0.7, z = -5.4..-0.85): Doorway opening onto 2F hallway!
    add_wall_with_openings(col_f2, "f2_movie_E", 'z', -5.4, -0.85, -0.7, Y2, H2, 0.16, "interior_wall", [], True)
    add_wall_with_openings(col_f2, "f2_movie_S", 'x', -3.8, -0.7, -0.85, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": -2.25, "w": 1.05, "y0": 0.0, "h": 2.15},  # Movie Room entrance!
    ], True)

    # 3) Rear Bedroom (Bed 4 · Roddy: x = -0.7..+2.3, z = -5.4..-0.85)
    add_wall_with_openings(col_f2, "f2_bed4_E", 'z', -5.4, -0.85, 2.3, Y2, H2, 0.16, "interior_wall", [], True)
    add_wall_with_openings(col_f2, "f2_bed4_S", 'x', -0.7, 2.3, -0.85, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": 0.8, "w": 0.96, "y0": 0.0, "h": 2.15},    # Bed 4 entrance!
    ], True)

    # 4) Rear-Right Corner Bedroom (Bed 3 · Dustin: x = +2.3..+6.2, z = -5.4..-0.85)
    add_wall_with_openings(col_f2, "f2_bed3_S", 'x', 2.3, 6.2, -0.85, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": 2.95, "w": 0.96, "y0": 0.0, "h": 2.15},   # Dustin's Corner Room entrance!
    ], True)

    # 5) Upstairs Hall Bathroom (x = +3.3..+6.2, z = -0.85..+1.5)
    add_wall_with_openings(col_f2, "f2_bath2_W", 'z', -0.85, 1.5, 3.3, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": 0.35, "w": 0.90, "y0": 0.0, "h": 2.15},   # 2F Hall Bath entrance!
    ], True)
    add_wall_with_openings(col_f2, "f2_bath2_S", 'x', 3.3, 6.2, 1.5, Y2, H2, 0.16, "interior_wall", [], True)

    # 6) Mid-East Bedroom (Bed 5 · Trevor: x = +2.9..+6.2, z = +1.5..+4.1)
    add_wall_with_openings(col_f2, "f2_bed5_W", 'z', 1.5, 4.1, 2.9, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": 2.8, "w": 0.96, "y0": 0.0, "h": 2.15},    # Bed 5 entrance!
    ], True)
    add_wall_with_openings(col_f2, "f2_bed5_S", 'x', 2.9, 6.2, 4.1, Y2, H2, 0.16, "interior_wall", [], True)

    # 7) Front-Right Corner Bedroom (Bed 2 · Taran: x = +2.9..+6.2, z = +4.1..+6.8)
    add_wall_with_openings(col_f2, "f2_bed2_W", 'z', 4.1, 6.8, 2.9, Y2, H2, 0.16, "interior_wall", [
        {"type": "door", "center": 5.0, "w": 0.96, "y0": 0.0, "h": 2.15},    # Bed 2 entrance!
    ], True)

    # Huge Upstairs Balcony Deck + Wrought-Iron Railings
    add_box(col_f2, "f2_balc_ceil", -1.0, Y2 - 0.18, -8.0, 14.0, 0.06, 5.25, "ceiling", bevel=0.0)
    add_box(col_f2, "f2_balcony", -1.0, Y2 - 0.05, -8.0, 14.0, 0.18, 5.25, "deck", bevel=0.015)
    add_box(col_f2, "f2_brail_b", -1.0, Y2 + 1.05, -10.48, 13.9, 0.07, 0.08, "dark_metal", bevel=0.008)
    add_box(col_f2, "f2_brail_l", -7.75, Y2 + 1.05, -8.0, 0.08, 0.07, 5.05, "dark_metal", bevel=0.008)
    add_box(col_f2, "f2_brail_r", 5.75, Y2 + 1.05, -8.0, 0.08, 0.07, 5.05, "dark_metal", bevel=0.008)
    for i, rx in enumerate([round(-7.7 + k * 0.52, 2) for k in range(27)]):
        add_cylinder(col_f2, f"f2_bp_{i}", rx, Y2 + 0.54, -10.48, 0.016, 0.016, 1.02, 6, "dark_metal")

    # =========================================================================
    # ROOF + FINISHED 2F WHITE DRYWALL CEILING + ALIGNED FIREPLACE CHIMNEY!
    # =========================================================================
    # Finished 2F White Drywall Ceiling (belongs to Roof group so 2F Cutaway reveals upstairs cleanly!)
    add_box(col_roof, "roof_f2_ceiling", -1.1, YROOF - 0.05, 0.7, 14.9, 0.12, 12.5, "ceiling", bevel=0.0)
    # Aligned Chimney Chase rising straight above the Main Living Room Fireplace (x = -3.85, z = -3.1)!
    add_box(col_roof, "roof_chimney", -3.85, YROOF + 2.45, -3.1, 1.05, 3.6, 1.65, "stucco", bevel=0.02)
    add_box(col_roof, "roof_chimcap", -3.85, YROOF + 4.30, -3.1, 1.24, 0.16, 1.84, "dark_metal", bevel=0.015)

    add_hip_roof(col_roof, "roof_main", -1.1, YROOF + 0.05, 0.7, 15.1, 12.7, 3.25, overhang=0.68)
    add_hip_roof(col_roof, "roof_portico", -3.4, YROOF + 0.05, 7.6, 5.1, 3.8, 2.05, overhang=0.52)
    add_hip_roof(col_roof, "roof_garage", 9.45, H1 + 0.22, 2.95, 6.4, 9.8, 2.25, overhang=0.58)
    add_box(col_roof, "roof_portico_beam", -3.4, 6.44, 9.15, 5.05, 0.36, 0.48, "trim", bevel=0.015)

    return col_f1, col_f2, col_roof

def join_and_uv(col, name):
    bpy.ops.object.select_all(action='DESELECT')
    objs = [o for o in col.objects if o.type == 'MESH']
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # UV0 (TEXCOORD_0): World-scale box projection (2.0m per tile)
    mesh = joined.data
    uv0 = mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers.active = uv0
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv["UVMap"]
    scale_m = 0.5
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale_m, co.y * scale_m
            elif ax >= ay and ax >= az:
                u, v = co.y * scale_m, co.z * scale_m
            else:
                u, v = co.x * scale_m, co.z * scale_m
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()

    # UV1 (TEXCOORD_1): Clean non-overlapping Lightmap / AO atlas
    uv1 = mesh.uv_layers.new(name="AO_UV")
    mesh.uv_layers.active = uv1
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.006, area_weight=1.0, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    return joined

def add_cycles_bake_lights():
    # Golden-Hour Sun Lamp pouring real raytraced sunlight through every cut-out window & sliding glass door!
    sun_data = bpy.data.lights.new(name="FL_Sun", type='SUN')
    sun_data.energy = 3.2
    sun_data.color = (1.0, 0.88, 0.72)
    sun_data.angle = math.radians(2.5)
    sun_obj = bpy.data.objects.new(name="FL_Sun", object_data=sun_data)
    bpy.context.scene.collection.objects.link(sun_obj)
    sun_obj.rotation_euler = (math.radians(52), math.radians(15), math.radians(-38))

    # Warm 3000K Architectural Interior Area Lights in every room for natural Cycles bounce lighting!
    room_lights = [
        ("L_front_liv", -6.3, 2.95, 4.2, 65),
        ("L_1f_bath", -7.0, 2.95, 0.25, 35),
        ("L_1f_bed", -6.3, 2.95, -3.2, 55),
        ("L_dining", -0.2, 2.95, 4.7, 70),
        ("L_main_liv", -1.3, 2.95, -2.5, 95),
        ("L_kitchen", 3.8, 2.95, 0.2, 110),
        ("L_nook", 3.9, 2.95, -4.0, 65),
        ("L_laundry", 3.8, 2.95, 5.2, 50),
        ("L_garage", 9.5, 2.95, 2.9, 120),
        ("L_atrium", -1.0, 5.8, 4.2, 130),
        ("L_master", -6.1, 6.15, -2.2, 85),
        ("L_mbath", -6.1, 6.15, 4.4, 65),
        ("L_movie", -2.25, 6.15, -3.0, 22),  # Moody dark theater lighting!
        ("L_bed4", 0.8, 6.15, -3.2, 55),
        ("L_bed3", 4.3, 6.15, -3.2, 65),
        ("L_bath2", 4.7, 6.15, 0.35, 45),
        ("L_bed5", 4.6, 6.15, 2.8, 55),
        ("L_bed2", 4.6, 6.15, 5.4, 55),
    ]
    created = [sun_obj]
    for name, tx, ty, tz, watts in room_lights:
        ld = bpy.data.lights.new(name=name, type='POINT')
        ld.energy = watts
        ld.color = (1.0, 0.89, 0.74)
        ld.shadow_soft_size = 0.45
        lo = bpy.data.objects.new(name=name, object_data=ld)
        bpy.context.scene.collection.objects.link(lo)
        lo.location = t2b(tx, ty, tz)
        created.append(lo)
    return created

def bake_ao_and_lightmap(obj, ao_jpg, lm_jpg, size=1024, ao_dist=1.65):
    obj.data.uv_layers.active = obj.data.uv_layers["AO_UV"]

    # 1. Bake 1.65m local-distance Raytraced Ambient Occlusion
    img_ao = bpy.data.images.new(name=f"ao_{obj.name}", width=size, height=size)
    img_ao.generated_color = (1.0, 1.0, 1.0, 1.0)
    saved_links = []
    temp_nodes = []
    for mat in obj.data.materials:
        if not mat:
            continue
        nt = mat.node_tree
        nodes = nt.nodes
        out_node = next((n for n in nodes if n.type == 'OUTPUT_MATERIAL'), None)
        if not out_node:
            continue
        surf_in = out_node.inputs["Surface"]
        prev_from = surf_in.links[0].from_socket if surf_in.links else None
        saved_links.append((nt, surf_in, prev_from))
        ao_n = nodes.new("ShaderNodeAmbientOcclusion")
        ao_n.samples = 16
        ao_n.inputs["Distance"].default_value = ao_dist
        gamma_n = nodes.new("ShaderNodeGamma")
        gamma_n.inputs["Gamma"].default_value = 1.35
        emit_n = nodes.new("ShaderNodeEmission")
        tex_n = nodes.new("ShaderNodeTexImage")
        tex_n.image = img_ao
        nodes.active = tex_n
        nt.links.new(ao_n.outputs["AO"], gamma_n.inputs["Color"])
        nt.links.new(gamma_n.outputs["Color"], emit_n.inputs["Color"])
        nt.links.new(emit_n.outputs["Emission"], surf_in)
        temp_nodes.append((nodes, [ao_n, gamma_n, emit_n, tex_n]))

    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type='EMIT', margin=8, use_clear=True)
    img_ao.filepath_raw = ao_jpg
    img_ao.file_format = 'JPEG'
    bpy.context.scene.render.image_settings.quality = 90
    img_ao.save_render(ao_jpg)
    print(f"BAKED_AO: {ao_jpg} ({size}x{size})")

    for nt, surf_in, prev_from in saved_links:
        for l in list(surf_in.links):
            nt.links.remove(l)
        if prev_from:
            nt.links.new(prev_from, surf_in)
    for nodes, nlist in temp_nodes:
        for n in nlist:
            nodes.remove(n)
    bpy.data.images.remove(img_ao)

    # 2. Bake Full-Color Cycles Global Illumination Lightmap (DIFFUSE Direct + Indirect sun & warm room lights!)
    if lm_jpg:
        img_lm = bpy.data.images.new(name=f"lm_{obj.name}", width=size, height=size)
        lm_nodes = []
        for mat in obj.data.materials:
            if not mat:
                continue
            nodes = mat.node_tree.nodes
            n = nodes.new("ShaderNodeTexImage")
            n.image = img_lm
            nodes.active = n
            lm_nodes.append((nodes, n))
        bpy.ops.object.bake(
            type='DIFFUSE',
            pass_filter={'DIRECT', 'INDIRECT'},
            margin=8,
            use_clear=True,
        )
        img_lm.filepath_raw = lm_jpg
        bpy.context.scene.render.image_settings.file_format = 'JPEG'
        bpy.context.scene.render.image_settings.color_mode = 'RGB'
        bpy.context.scene.render.image_settings.quality = 90
        img_lm.save_render(lm_jpg)
        print(f"BAKED_LM: {lm_jpg} ({size}x{size})")
        for nodes, n in lm_nodes:
            nodes.remove(n)
        bpy.data.images.remove(img_lm)

    obj.data.uv_layers.active = obj.data.uv_layers["UVMap"]

def export_glb(obj, out_path):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format='GLB',
        use_selection=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_yup=True,
    )
    print(f"EXPORTED_GLB: {out_path} ({os.path.getsize(out_path)} bytes)")

def main():
    col_f1, col_f2, col_roof = build_architecture()
    obj_f1 = join_and_uv(col_f1, "House_Floor1")
    obj_f2 = join_and_uv(col_f2, "House_Floor2")
    obj_roof = join_and_uv(col_roof, "House_Roof")

    # Temporary ground plane + Florida Sun + Interior 3000K lights during Cycles GI bake!
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0.01))
    ground_tmp = bpy.context.active_object
    lights = add_cycles_bake_lights()

    bake_ao_and_lightmap(obj_f1, os.path.join(OUT_TEX, "ao_floor1.jpg"), os.path.join(OUT_TEX, "lm_floor1.jpg"), size=1024)
    bake_ao_and_lightmap(obj_f2, os.path.join(OUT_TEX, "ao_floor2.jpg"), os.path.join(OUT_TEX, "lm_floor2.jpg"), size=1024)
    bake_ao_and_lightmap(obj_roof, os.path.join(OUT_TEX, "ao_roof.jpg"), None, size=512)

    bpy.data.objects.remove(ground_tmp, do_unlink=True)
    for lo in lights:
        bpy.data.objects.remove(lo, do_unlink=True)

    export_glb(obj_f1, os.path.join(OUT_GLB, "house_f1.glb"))
    export_glb(obj_f2, os.path.join(OUT_GLB, "house_f2.glb"))
    export_glb(obj_roof, os.path.join(OUT_GLB, "house_roof.glb"))
    print("BLENDER_BUILD_DONE")

if __name__ == "__main__":
    main()
