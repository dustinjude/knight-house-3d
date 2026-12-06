# Blender 4.0.2 Headless Architectural Builder + Cycles Ambient Occlusion Baker for 14431 Stamford Cir.
# Exports modular cutaway GLBs (house_f1.glb, house_f2.glb, house_roof.glb) with:
#   - World-scale cube-projected UV0 (TEXCOORD_0) for seamless 1024px photographic PBR textures
#   - Non-overlapping Smart-UV UV1 (TEXCOORD_1) baked with true raytraced Cycles Ambient Occlusion (ao_f1/f2/roof.jpg)
#   - True architectural bevels, real recessed window niches, multi-ridge hip roofs with overhanging eaves & soffits,
#     exact Floor 1 (Dustin's sketch) & Floor 2 (Master -> Movie Room -> 4 Beds -> Bath -> Open Atrium) room walls!

import bpy
import bmesh
import math
import os
from mathutils import Vector, Matrix

ROOT_DIR = "/home/antigravity/knight-house"
OUT_GLB = os.path.join(ROOT_DIR, "web/models/house")
OUT_TEX = os.path.join(ROOT_DIR, "web/textures")
os.makedirs(OUT_GLB, exist_ok=True)
os.makedirs(OUT_TEX, exist_ok=True)

# Coordinate mapping note:
# Three.js uses Y-up, +Z = Front (Stamford Cir), -Z = Backyard, +X = Right (3-Car Garage), -X = Left.
# Blender glTF exporter converts Blender (X, Y, Z) -> glTF (X, Z, -Y).
# Therefore, a Three.js point (tx, ty, tz) maps to Blender (tx, -tz, ty)!
def t2b(tx, ty, tz):
    return (tx, -tz, ty)

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 24
    scene.cycles.use_denoising = False
    scene.world = bpy.data.worlds.new("AO_World")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (1.0, 1.0, 1.0, 1.0)
        bg.inputs[1].default_value = 1.0

MATS = {}
def get_mat(name, color=(0.8, 0.8, 0.8, 1.0), rough=0.8):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name=name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Roughness"].default_value = rough
    MATS[name] = m
    return m

def create_collection(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c

def add_box(col, name, tx, ty, tz, sx, sy, sz, mat_name, bevel=0.015, rot_y=0.0):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    bm = bmesh.new()
    # Blender size: (sx, sz, sy) because Y_three->Z_bl and Z_three->-Y_bl
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((sx, sz, sy, 1.0)))
    if bevel > 0.0 and min(sx, sy, sz) > bevel * 3.0:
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
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=segs,
        radius1=r_bot, radius2=r_top, depth=height
    )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = t2b(tx, ty, tz)
    obj.data.materials.append(get_mat(mat_name))
    return obj

# True Architectural Hip Roof with horizontal ridge, overhanging soffit, fascia, and ridge-cap!
def add_hip_roof(col, name, tx, y_eave, tz, width_x, depth_z, height, overhang=0.62, mat_roof="shingle", mat_trim="trim"):
    hw = width_x / 2.0 + overhang
    hd = depth_z / 2.0 + overhang
    # Horizontal ridge along the longer axis
    if hw >= hd:
        rx = max(0.35, hw - hd * 0.92)
        rz = 0.0
    else:
        rx = 0.0
        rz = max(0.35, hd - hw * 0.92)

    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    bm = bmesh.new()

    # Base eave rectangle in Blender local coords (X, Y_bl=-Z_th, Z_bl=Y_th)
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
    # Underside soffit face
    bm.faces.new((v3, v2, v1, v0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    obj.location = t2b(tx, y_eave, tz)
    obj.data.materials.append(get_mat(mat_roof))

    # Crisp white fascia board + dark metal gutter lip around perimeter
    add_box(col, f"{name}_fascia_n", tx, y_eave - 0.11, tz + hd - 0.05, hw * 2.02, 0.24, 0.12, mat_trim, bevel=0.01)
    add_box(col, f"{name}_fascia_s", tx, y_eave - 0.11, tz - hd + 0.05, hw * 2.02, 0.24, 0.12, mat_trim, bevel=0.01)
    add_box(col, f"{name}_fascia_e", tx + hw - 0.05, y_eave - 0.11, tz, 0.12, 0.24, hd * 2.02, mat_trim, bevel=0.01)
    add_box(col, f"{name}_fascia_w", tx - hw + 0.05, y_eave - 0.11, tz, 0.12, 0.24, hd * 2.02, mat_trim, bevel=0.01)
    # Ridge cap beam at top
    if rx > 0:
        add_box(col, f"{name}_ridge", tx, y_eave + height + 0.02, tz, rx * 2.05, 0.12, 0.18, "dark_metal", bevel=0.02)
    else:
        add_box(col, f"{name}_ridge", tx, y_eave + height + 0.02, tz, 0.18, 0.12, rz * 2.05, "dark_metal", bevel=0.02)

# Detailed Architectural Window Assembly (Recessed frame, 3D sill, crown header, 6-lite mullions, louvered shutters)
def add_window(col, name, tx, ty, tz, w, h, rot_y=0.0, shutters=True):
    # Build in a parent-less group via local transform helper
    cos_r = math.cos(rot_y)
    sin_r = math.sin(rot_y)
    def loc(lx, ly, lz):
        # Three.js Y-rotation: x' = x*cos + z*sin, z' = -x*sin + z*cos
        return (tx + lx * cos_r + lz * sin_r, ty + ly, tz - lx * sin_r + lz * cos_r)

    # Outer casing trim & dark reflective window glass sitting cleanly proud of stucco wall face
    for tag_n, lx, ly, lz, sx, sy, sz, mat_n in [
        ("top", 0, h/2 + 0.06, 0.14, w + 0.24, 0.12, 0.24, "trim"),
        ("crown", 0, h/2 + 0.15, 0.18, w + 0.36, 0.11, 0.30, "trim"),
        ("sill", 0, -h/2 - 0.07, 0.18, w + 0.32, 0.11, 0.32, "trim"),
        ("l", -w/2 - 0.06, 0, 0.14, 0.12, h, 0.24, "trim"),
        ("r", w/2 + 0.06, 0, 0.14, 0.12, h, 0.24, "trim"),
        ("glass", 0, 0, 0.16, w, h, 0.06, "window_glass"),
        ("mul_v", 0, 0, 0.20, 0.045, h, 0.04, "trim"),
        ("mul_h1", 0, h*0.18, 0.20, w, 0.04, 0.04, "trim"),
        ("mul_h2", 0, -h*0.18, 0.20, w, 0.04, 0.04, "trim"),
    ]:
        px, py, pz = loc(lx, ly, lz)
        add_box(col, f"{name}_{tag_n}", px, py, pz, sx, sy, sz, mat_n, bevel=0.008, rot_y=rot_y)

    if shutters:
        sw = min(0.44, w * 0.26)
        for side_i, sx_off in enumerate([-(w/2 + sw/2 + 0.14), (w/2 + sw/2 + 0.14)]):
            px, py, pz = loc(sx_off, 0, 0.18)
            add_box(col, f"{name}_sh_{side_i}", px, py, pz, sw, h + 0.08, 0.08, "shutter", bevel=0.01, rot_y=rot_y)

def add_wall(col, name, x, y_base, z, w, d, h, mat="stucco", baseboard=False):
    add_box(col, name, x, y_base + h / 2.0, z, w, h, d, mat, bevel=0.014)
    if baseboard:
        add_box(col, f"{name}_bb", x, y_base + 0.075, z, w + 0.03, 0.14, d + 0.03, "trim", bevel=0.006)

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
    # FLOOR 1 — EXACT 1-FOR-1 MATCH TO DUSTIN'S HAND-DRAWN SKETCH (image.jpg)
    # =========================================================================
    # Foundation + Floors
    add_box(col_f1, "f1_foundation", -1.1, 0.08, 0.8, 15.3, 0.16, 13.1, "concrete", bevel=0.015)
    add_box(col_f1, "f1_fl_front_liv", -6.3, 0.18, 4.2, 4.4, 0.05, 5.4, "oak", bevel=0.0)
    add_box(col_f1, "f1_fl_bath", -7.0, 0.18, 0.25, 3.0, 0.05, 2.5, "tile", bevel=0.0)
    add_box(col_f1, "f1_fl_bed", -6.3, 0.18, -3.2, 4.4, 0.05, 4.6, "carpet", bevel=0.0)
    add_box(col_f1, "f1_fl_center", -1.3, 0.18, 0.7, 5.8, 0.05, 12.4, "oak", bevel=0.0)
    add_box(col_f1, "f1_fl_kitchen", 3.9, 0.18, 0.7, 5.0, 0.05, 12.4, "tile", bevel=0.0)
    add_box(col_f1, "f1_fl_garage", 9.5, 0.08, 2.9, 6.4, 0.16, 9.8, "garage_floor", bevel=0.01)

    # Exterior Walls (1F)
    add_wall(col_f1, "f1_w_west", -8.5, 0.16, 0.7, 0.30, 12.6, H1, "stucco")
    add_wall(col_f1, "f1_w_rear_bed", -6.3, 0.16, -5.5, 4.6, 0.30, H1, "stucco")
    add_wall(col_f1, "f1_w_rear_east", 5.6, 0.16, -5.5, 1.6, 0.30, H1, "stucco")
    add_wall(col_f1, "f1_w_rear_hdr", 0.4, 2.66, -5.5, 9.0, 0.30, 0.75, "stucco")
    # Sliding glass doors header & dark bronze frames to Screened Lanai
    add_box(col_f1, "f1_slider_hdr", 0.4, 2.64, -5.5, 9.0, 0.14, 0.24, "dark_metal", bevel=0.008)
    for i, sx in enumerate([-2.8, 3.4]):
        add_box(col_f1, f"f1_slider_gl_{i}", sx, 1.38, -5.5, 2.3, 2.42, 0.06, "clear_glass", bevel=0.0)
        add_box(col_f1, f"f1_slider_frL_{i}", sx - 1.15, 1.38, -5.5, 0.08, 2.46, 0.14, "dark_metal", bevel=0.005)
        add_box(col_f1, f"f1_slider_frR_{i}", sx + 1.15, 1.38, -5.5, 0.08, 2.46, 0.14, "dark_metal", bevel=0.005)

    # Front Wall (1F) with Double Mahogany Entry Doors at x = -3.4
    add_wall(col_f1, "f1_w_front_w", -6.5, 0.16, 6.9, 4.2, 0.30, H1, "stucco")
    add_wall(col_f1, "f1_w_front_e", 2.0, 0.16, 6.9, 8.8, 0.30, H1, "stucco")
    # Stone wainscot accents flanking entry + garage front
    add_box(col_f1, "f1_stone_l", -4.95, 0.78, 6.98, 1.20, 1.24, 0.36, "stone", bevel=0.018)
    add_box(col_f1, "f1_stone_r", -1.85, 0.78, 6.98, 1.20, 1.24, 0.36, "stone", bevel=0.018)
    add_box(col_f1, "f1_stone_cap_l", -4.95, 1.43, 7.00, 1.26, 0.08, 0.42, "trim", bevel=0.01)
    add_box(col_f1, "f1_stone_cap_r", -1.85, 1.43, 7.00, 1.26, 0.08, 0.42, "trim", bevel=0.01)

    for i, dx in enumerate([-3.92, -2.88]):
        add_box(col_f1, f"f1_door_{i}", dx, 1.40, 6.92, 0.98, 2.48, 0.11, "mahogany", bevel=0.012)
        add_box(col_f1, f"f1_door_gl_{i}", dx, 1.78, 6.92, 0.46, 1.12, 0.13, "window_glass", bevel=0.0)
        add_cylinder(col_f1, f"f1_door_h_{i}", dx + (0.36 if i == 0 else -0.36), 1.25, 7.02, 0.02, 0.02, 0.24, 10, "brass")
    add_box(col_f1, "f1_door_transom", -3.4, 2.95, 6.92, 2.24, 0.54, 0.14, "window_glass", bevel=0.0)
    add_box(col_f1, "f1_door_head", -3.4, 3.27, 6.98, 2.65, 0.15, 0.38, "trim", bevel=0.012)

    # Covered 2-Story Front Portico Porch + Stone-Plinth Tapered Columns
    add_box(col_f1, "f1_porch", -3.4, 0.11, 8.25, 4.95, 0.22, 2.75, "travertine", bevel=0.018)
    add_box(col_f1, "f1_porch_step", -3.4, 0.05, 9.78, 2.2, 0.10, 0.42, "travertine", bevel=0.01)
    for i, cx in enumerate([-5.45, -1.35]):
        add_box(col_f1, f"f1_col_st_{i}", cx, 0.68, 9.15, 0.66, 1.18, 0.66, "stone", bevel=0.018)
        add_box(col_f1, f"f1_col_cp_{i}", cx, 1.30, 9.15, 0.74, 0.10, 0.74, "trim", bevel=0.012)
        add_cylinder(col_f1, f"f1_col_sh_{i}", cx, 3.84, 9.15, 0.22, 0.18, 5.08, 20, "trim")
        add_box(col_f1, f"f1_col_top_{i}", cx, 6.40, 9.15, 0.58, 0.18, 0.58, "trim", bevel=0.015)

    # 1F Windows
    add_window(col_f1, "w1_fliv", -6.7, 1.85, 6.94, 1.9, 1.65, 0.0)
    add_window(col_f1, "w1_din", 0.1, 1.85, 6.94, 2.1, 1.65, 0.0)
    add_window(col_f1, "w1_laun", 4.1, 1.85, 6.94, 1.6, 1.45, 0.0)
    add_window(col_f1, "w1_west1", -8.54, 1.85, 4.2, 1.8, 1.55, -math.pi / 2)
    add_window(col_f1, "w1_west2", -8.54, 1.85, -3.2, 1.8, 1.55, -math.pi / 2)
    add_window(col_f1, "w1_rbed", -6.4, 1.85, -5.54, 1.9, 1.55, math.pi)
    add_window(col_f1, "w1_nook", 6.34, 1.85, -3.8, 1.6, 1.45, math.pi / 2)

    # Side-Entry 3-Car Garage Wing (Far-Right Column: x = 6.3..12.6)
    add_wall(col_f1, "f1_gar_fw", 6.3, 0.16, 0.7, 0.28, 12.6, H1, "stucco")
    add_wall(col_f1, "f1_gar_fr", 9.45, 0.16, 7.7, 6.4, 0.30, H1, "stucco")
    add_wall(col_f1, "f1_gar_rr", 9.45, 0.16, -1.8, 6.4, 0.30, H1, "stucco")
    add_box(col_f1, "f1_gar_stone", 9.45, 0.58, 7.76, 6.56, 0.96, 0.36, "stone", bevel=0.018)
    add_box(col_f1, "f1_gar_stcap", 9.45, 1.09, 7.78, 6.62, 0.08, 0.42, "trim", bevel=0.01)
    add_window(col_f1, "w1_garL", 8.2, 1.98, 7.74, 1.4, 1.35, 0.0)
    add_window(col_f1, "w1_garR", 10.7, 1.98, 7.74, 1.4, 1.35, 0.0)

    # Side-Entry Garage Doors facing +X (toward Cul-de-Sac)
    add_wall(col_f1, "f1_gpier1", 12.55, 0.16, 7.2, 0.30, 1.1, H1, "stucco")
    add_wall(col_f1, "f1_gpier2", 12.55, 0.16, 3.8, 0.30, 0.55, H1, "stucco")
    add_wall(col_f1, "f1_gpier3", 12.55, 0.16, -1.35, 0.30, 0.95, H1, "stucco")
    add_wall(col_f1, "f1_ghead", 12.55, 2.58, 2.95, 0.30, 9.6, 0.82, "stucco")
    # Recessed carriage-house doors (double + single = 3-car!)
    for idx, (dz, dw) in enumerate([(1.35, 4.45), (5.45, 2.55)]):
        add_box(col_f1, f"f1_gdoor_{idx}", 12.46, 1.34, dz, 0.10, 2.38, dw, "garage_door", bevel=0.01)
        for ry in [0.65, 1.25, 1.85]:
            add_box(col_f1, f"f1_grib_{idx}_{ry}", 12.52, ry, dz, 0.04, 0.045, dw - 0.08, "dark_metal", bevel=0.005)
        add_box(col_f1, f"f1_glite_{idx}", 12.51, 2.22, dz, 0.05, 0.34, dw * 0.88, "window_glass", bevel=0.0)

    # Interior Partitions (1F — Exact Dustin Sketch!)
    add_wall(col_f1, "f1_i_bath1", -7.0, 0.16, 1.5, 3.0, 0.18, H1, "interior_wall", True)
    add_wall(col_f1, "f1_i_bath2", -6.3, 0.16, -1.0, 4.4, 0.18, H1, "interior_wall", True)
    add_wall(col_f1, "f1_i_bath3", -5.5, 0.16, 0.65, 0.18, 1.7, H1, "interior_wall", True)
    add_wall(col_f1, "f1_i_bed6", -4.1, 0.16, -3.7, 0.18, 3.5, H1, "interior_wall", True)
    add_wall(col_f1, "f1_i_stairbk", -1.25, 0.16, 0.32, 4.6, 0.18, 1.48, "interior_wall", True)
    add_wall(col_f1, "f1_i_laun1", 1.5, 0.16, 5.1, 0.18, 3.6, H1, "interior_wall", True)
    add_wall(col_f1, "f1_i_laun2", 3.9, 0.16, 3.3, 4.8, 0.18, H1, "interior_wall", True)

    # Right-to-Left Center Staircase (matching sketch arrow!)
    for i in range(15):
        sx = 0.95 - i * 0.30
        sy = 0.24 + i * (Y2 / 15.0)
        add_box(col_f1, f"f1_step_{i}", sx, sy, 1.05, 0.33, 0.08, 1.32, "oak", bevel=0.01)
        add_box(col_f1, f"f1_riser_{i}", sx + 0.14, sy - 0.11, 1.05, 0.04, 0.20, 1.30, "trim", bevel=0.0)
        if i % 2 == 0:
            add_cylinder(col_f1, f"f1_sbal_{i}", sx, sy + 0.48, 1.66, 0.016, 0.016, 0.92, 8, "dark_metal")

    # Stacked-Stone Living Room Fireplace Hearth & Mantle + Exterior Chimney Chase
    add_box(col_f1, "f1_hearth", -3.72, 1.78, -3.1, 0.70, 3.25, 2.18, "stone", bevel=0.02)
    add_box(col_f1, "f1_mantle", -3.66, 1.66, -3.1, 0.86, 0.15, 2.42, "mahogany", bevel=0.015)
    add_box(col_f1, "f1_chimney", -8.68, 4.55, -3.2, 0.98, 8.85, 1.68, "stucco", bevel=0.02)
    add_box(col_f1, "f1_chimcap", -8.68, 9.04, -3.2, 1.18, 0.18, 1.88, "dark_metal", bevel=0.015)

    # Kitchen Cabinetry, Subway Backsplash, Granite Counters, Center Island & Breakfast Peninsula!
    add_box(col_f1, "f1_k_scab", 3.9, 0.62, 2.85, 4.2, 0.92, 0.72, "cabinet", bevel=0.01)
    add_box(col_f1, "f1_k_sgran", 3.9, 1.10, 2.85, 4.26, 0.08, 0.78, "granite", bevel=0.012)
    add_box(col_f1, "f1_k_sup", 3.8, 2.28, 3.0, 3.8, 0.88, 0.42, "cabinet", bevel=0.01)
    add_box(col_f1, "f1_k_ecab", 5.82, 0.62, 0.35, 0.76, 0.92, 5.1, "cabinet", bevel=0.01)
    add_box(col_f1, "f1_k_egran", 5.80, 1.10, 0.35, 0.82, 0.08, 5.16, "granite", bevel=0.012)
    add_box(col_f1, "f1_k_isl", 3.65, 0.63, 0.35, 1.35, 0.94, 2.45, "navy_cabinet", bevel=0.012)
    add_box(col_f1, "f1_k_isltop", 3.65, 1.12, 0.35, 1.60, 0.09, 2.74, "granite", bevel=0.015)
    add_box(col_f1, "f1_k_bar", 4.15, 0.63, -2.05, 4.10, 0.94, 0.72, "navy_cabinet", bevel=0.012)
    add_box(col_f1, "f1_k_bartop", 4.15, 1.12, -2.15, 4.26, 0.09, 1.06, "granite", bevel=0.015)

    # Screened Lanai Travertine Patio + Bronze Posts
    add_box(col_f1, "f1_lanai", -1.0, 0.09, -8.0, 13.8, 0.18, 5.1, "travertine", bevel=0.015)
    add_box(col_f1, "f1_patio", -1.0, 0.05, -13.6, 11.6, 0.10, 6.4, "travertine", bevel=0.012)
    for i, px in enumerate([-7.75, -3.5, 1.5, 5.75]):
        add_box(col_f1, f"f1_lpost_{i}", px, H1/2 + 0.12, -10.45, 0.18, H1 + 0.12, 0.18, "dark_metal", bevel=0.01)

    # =========================================================================
    # FLOOR 2 — EXACT LEFT-TO-RIGHT LAYOUT FROM DUSTIN + HUGE UPSTAIRS BALCONY
    # =========================================================================
    # Slabs wrapping around wide Open-to-Downstairs Atrium
    add_box(col_f2, "f2_slab_master", -6.1, Y2 - 0.11, 0.7, 4.8, 0.22, 12.6, "oak", bevel=0.01)
    add_box(col_f2, "f2_slab_rear", 1.2, Y2 - 0.11, -1.9, 10.2, 0.22, 7.2, "carpet", bevel=0.01)
    add_box(col_f2, "f2_slab_east", 4.0, Y2 - 0.11, 4.2, 4.6, 0.22, 5.4, "carpet", bevel=0.01)

    # Exterior Belly Band Molding separating Floor 1 & Floor 2
    add_box(col_f2, "f2_belly_f", -1.1, Y2, 6.96, 15.4, 0.24, 0.36, "trim", bevel=0.015)
    add_box(col_f2, "f2_belly_w", -8.56, Y2, 0.7, 0.36, 0.24, 12.9, "trim", bevel=0.015)
    add_box(col_f2, "f2_belly_e", 6.36, Y2, 0.7, 0.36, 0.24, 12.9, "trim", bevel=0.015)

    # Floor 2 Exterior Walls
    add_wall(col_f2, "f2_w_west", -8.5, Y2, 0.7, 0.30, 12.6, H2, "stucco")
    add_wall(col_f2, "f2_w_east", 6.3, Y2, 0.7, 0.30, 12.6, H2, "stucco")
    add_wall(col_f2, "f2_w_front", -1.1, Y2, 6.9, 15.0, 0.30, H2, "stucco")
    add_wall(col_f2, "f2_w_rear_w", -6.9, Y2, -5.5, 3.4, 0.30, H2, "stucco")
    add_wall(col_f2, "f2_w_rear_e", 4.8, Y2, -5.5, 3.2, 0.30, H2, "stucco")
    add_wall(col_f2, "f2_w_rear_hdr", -1.1, Y2 + 2.45, -5.5, 8.6, 0.30, 0.72, "stucco")
    # Solid dark Cinema wall behind Movie Room 120" screen
    add_wall(col_f2, "f2_w_cinema", -2.25, Y2, -5.44, 3.08, 0.22, H2, "cinema_wall")

    # Floor 2 Windows
    add_window(col_f2, "w2_mbath", -6.5, Y2 + 1.65, 6.94, 2.0, 1.55, 0.0)
    add_window(col_f2, "w2_atr1", -3.4, Y2 + 1.80, 6.94, 2.2, 1.95, 0.0)
    add_window(col_f2, "w2_atr2", 0.1, Y2 + 1.80, 6.94, 2.1, 1.85, 0.0)
    add_window(col_f2, "w2_fcor", 4.3, Y2 + 1.65, 6.94, 2.0, 1.55, 0.0)
    add_window(col_f2, "w2_mw", -8.54, Y2 + 1.65, -2.0, 1.9, 1.55, -math.pi / 2)
    add_window(col_f2, "w2_cor", 6.34, Y2 + 1.65, -3.0, 1.8, 1.50, math.pi / 2)
    add_window(col_f2, "w2_mid", 6.34, Y2 + 1.65, 2.8, 1.6, 1.45, math.pi / 2)

    # Floor 2 Interior Walls (Left -> Right: Master, Movie Room, Bed 4, Corner Bed 3, Bath, Bed 5, Front Corner Bed 2)
    add_wall(col_f2, "f2_i_m1", -3.8, Y2, -1.6, 0.18, 7.6, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_m2", -3.8, Y2, 4.4, 0.18, 4.8, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_mb", -6.1, Y2, 1.8, 4.6, 0.18, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_mov1", -0.7, Y2, -3.0, 0.18, 4.8, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_mov2", -2.6, Y2, -0.6, 2.2, 0.18, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_b4_1", 2.3, Y2, -3.0, 0.18, 4.8, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_b4_2", 0.5, Y2, -0.6, 2.2, 0.18, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_b3_s", 4.3, Y2, -0.8, 3.9, 0.18, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_ba_w", 3.1, Y2, 0.5, 0.18, 1.9, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_ba_s", 4.7, Y2, 1.5, 3.1, 0.18, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_b5_w", 2.8, Y2, 2.9, 0.18, 2.0, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_b5_s", 4.5, Y2, 4.1, 3.4, 0.18, H2, "interior_wall", True)
    add_wall(col_f2, "f2_i_b2_w", 2.8, Y2, 5.6, 0.18, 2.2, H2, "interior_wall", True)

    # Catwalk Railing overlooking Open-to-Downstairs Atrium
    add_box(col_f2, "f2_cat_h", -1.0, Y2 + 0.96, 1.65, 5.6, 0.08, 0.10, "mahogany", bevel=0.01)
    add_box(col_f2, "f2_cat_v", 1.75, Y2 + 0.96, 4.2, 0.10, 0.08, 5.1, "mahogany", bevel=0.01)
    add_box(col_f2, "f2_cat_newel", 1.75, Y2 + 0.54, 1.65, 0.15, 1.08, 0.15, "mahogany", bevel=0.015)

    # Huge Upstairs Balcony Deck + Wrought-Iron Railings
    add_box(col_f2, "f2_balcony", -1.0, Y2 - 0.05, -8.0, 14.0, 0.24, 5.25, "deck", bevel=0.015)
    add_box(col_f2, "f2_brail_b", -1.0, Y2 + 1.05, -10.48, 13.9, 0.07, 0.08, "dark_metal", bevel=0.008)
    add_box(col_f2, "f2_brail_l", -7.75, Y2 + 1.05, -8.0, 0.08, 0.07, 5.05, "dark_metal", bevel=0.008)
    add_box(col_f2, "f2_brail_r", 5.75, Y2 + 1.05, -8.0, 0.08, 0.07, 5.05, "dark_metal", bevel=0.008)
    for i, rx in enumerate([round(-7.7 + k * 0.52, 2) for k in range(27)]):
        add_cylinder(col_f2, f"f2_bp_{i}", rx, Y2 + 0.54, -10.48, 0.016, 0.016, 1.02, 6, "dark_metal")

    # =========================================================================
    # ROOF — TRUE MULTI-RIDGE ARCHITECTURAL CHARCOAL SHINGLE HIP ROOFS!
    # =========================================================================
    add_hip_roof(col_roof, "roof_main", -1.1, YROOF + 0.05, 0.7, 15.1, 12.7, 3.25, overhang=0.68)
    add_hip_roof(col_roof, "roof_portico", -3.4, YROOF + 0.05, 7.6, 5.1, 3.8, 2.05, overhang=0.52)
    add_hip_roof(col_roof, "roof_garage", 9.45, H1 + 0.22, 2.95, 6.4, 9.8, 2.25, overhang=0.58)
    # Portico entablature beam tying columns to roof soffit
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

    # Apply transforms so UV projection uses true world-space meters!
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # UV0 (TEXCOORD_0): World-scale cube projection (1 UV unit = 2.0 meters for crisp seamless PBR tiling!)
    mesh = joined.data
    uv0 = mesh.uv_layers.new(name="UVMap")
    mesh.uv_layers.active = uv0
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv["UVMap"]
    scale_m = 0.5  # 2m per tile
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

    # UV1 (TEXCOORD_1): Clean non-overlapping 0..1 atlas for Cycles Ambient Occlusion bake!
    uv1 = mesh.uv_layers.new(name="AO_UV")
    mesh.uv_layers.active = uv1
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.006, area_weight=1.0, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    return joined

def bake_ao(obj, out_jpg, size=1024, ao_dist=1.65):
    # Ensure AO_UV is active for baking
    obj.data.uv_layers.active = obj.data.uv_layers["AO_UV"]
    img = bpy.data.images.new(name=f"ao_{obj.name}", width=size, height=size)
    # Fill image white first so any unmapped texels default to 1.0 (unoccluded)
    img.generated_color = (1.0, 1.0, 1.0, 1.0)

    # Temporarily wire ShaderNodeAmbientOcclusion(distance=ao_dist) -> Emission -> Material Output
    # so interior rooms are bright white with rich raytraced 1.65m corner contact shadows!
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
        # Save existing surface link
        surf_in = out_node.inputs["Surface"]
        prev_from = surf_in.links[0].from_socket if surf_in.links else None
        saved_links.append((nt, surf_in, prev_from))

        ao_n = nodes.new("ShaderNodeAmbientOcclusion")
        ao_n.samples = 16
        ao_n.inputs["Distance"].default_value = ao_dist
        # Slight contrast lift so corners are crisp without crushing interiors
        gamma_n = nodes.new("ShaderNodeGamma")
        gamma_n.inputs["Gamma"].default_value = 1.35
        emit_n = nodes.new("ShaderNodeEmission")
        tex_n = nodes.new("ShaderNodeTexImage")
        tex_n.image = img
        nodes.active = tex_n

        nt.links.new(ao_n.outputs["AO"], gamma_n.inputs["Color"])
        nt.links.new(gamma_n.outputs["Color"], emit_n.inputs["Color"])
        nt.links.new(emit_n.outputs["Emission"], surf_in)
        temp_nodes.append((nodes, [ao_n, gamma_n, emit_n, tex_n]))

    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type='EMIT', margin=8, use_clear=True)

    # Save AO texture as JPEG
    img.filepath_raw = out_jpg
    img.file_format = 'JPEG'
    bpy.context.scene.render.image_settings.quality = 90
    img.save_render(out_jpg)
    print(f"BAKED_AO: {out_jpg} ({size}x{size}, dist={ao_dist}m)")

    # Restore original BSDF links and cleanup bake nodes
    for nt, surf_in, prev_from in saved_links:
        for l in list(surf_in.links):
            nt.links.remove(l)
        if prev_from:
            nt.links.new(prev_from, surf_in)
    for nodes, nlist in temp_nodes:
        for n in nlist:
            nodes.remove(n)
    bpy.data.images.remove(img)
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

    # Add temporary ground plane during AO bake so exterior foundation & porch cast rich ground contact AO!
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0.01))
    ground_tmp = bpy.context.active_object

    # Bake raytraced Cycles Ambient Occlusion across ALL 3 shells while full house is assembled!
    bake_ao(obj_f1, os.path.join(OUT_TEX, "ao_floor1.jpg"), size=1024)
    bake_ao(obj_f2, os.path.join(OUT_TEX, "ao_floor2.jpg"), size=1024)
    bake_ao(obj_roof, os.path.join(OUT_TEX, "ao_roof.jpg"), size=512)

    bpy.data.objects.remove(ground_tmp, do_unlink=True)

    # Export clean modular GLBs (preserves 3-state Full / Floor 2 / Floor 1 Cutaway!)
    export_glb(obj_f1, os.path.join(OUT_GLB, "house_f1.glb"))
    export_glb(obj_f2, os.path.join(OUT_GLB, "house_f2.glb"))
    export_glb(obj_roof, os.path.join(OUT_GLB, "house_roof.glb"))
    print("BLENDER_BUILD_DONE")

if __name__ == "__main__":
    main()
