"""
Export Knight House (14431 Stamford Cir) & Cast MetaHuman Head-Busts for Unreal Engine 5.7/5.8+ (macOS Apple Silicon).

Run with:
  blender --background --python tools/export-ue5-handoff.py
"""
import os
import shutil
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

REPO = Path("/home/antigravity/knight-house")
HANDOFF = REPO / "ue5-handoff"
HOUSE_OUT = HANDOFF / "assets" / "house"
PROPS_OUT = HANDOFF / "assets" / "props"
TEX_OUT = HANDOFF / "assets" / "textures"
MH_OUT = HANDOFF / "metahumans"

for d in (HOUSE_OUT, PROPS_OUT, TEX_OUT, MH_OUT):
    d.mkdir(parents=True, exist_ok=True)

MAT_RENAME = {
    "stucco": "M_14431_Stucco_FL",
    "interior_wall": "M_14431_InteriorDrywall",
    "ceiling": "M_14431_CeilingWhite",
    "shingle": "M_14431_RoofShingle_Charcoal",
    "stone": "M_14431_LedgerStone",
    "oak": "M_14431_OakHardwood",
    "granite": "M_14431_GialloGranite",
    "travertine": "M_14431_TravertinePatio",
    "lawn": "M_14431_StAugustineLawn",
    "asphalt": "M_14431_CulDeSacAsphalt",
    "trim": "M_14431_WhiteTrim",
    "mahogany": "M_14431_MahoganyWood",
    "glass": "M_14431_WindowGlass",
    "dark_iron": "M_14431_WroughtIron",
    "deck": "M_14431_BalconyDeck",
    "garage": "M_14431_GarageConcrete",
    "cabinet": "M_14431_KitchenCabinet",
    "island_base": "M_14431_IslandNavy",
    "pool": "M_14431_LanaiTile",
}


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = "METRIC"
    bpy.context.scene.unit_settings.scale_length = 1.0


def export_ue5_fbx(filepath: Path):
    bpy.ops.export_scene.fbx(
        filepath=str(filepath),
        use_selection=False,
        global_scale=1.0,
        apply_unit_scale=True,
        apply_scale_options="FBX_SCALE_ALL",
        axis_forward="-Y",
        axis_up="Z",
        use_mesh_modifiers=True,
        mesh_smooth_type="FACE",
        use_tspace=True,
        embed_textures=False,
        path_mode="AUTO",
        add_leaf_bones=False,
    )


def convert_house_glb_to_ue5_fbx(src_glb: Path, dst_fbx: Path):
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=str(src_glb))
    # Rename materials cleanly for UE5 Megascans slot swapping
    for mat in bpy.data.materials:
        base = mat.name.split(".")[0].lower()
        if base in MAT_RENAME:
            mat.name = MAT_RENAME[base]
        elif not mat.name.startswith("M_14431_"):
            mat.name = f"M_14431_{mat.name}"
    export_ue5_fbx(dst_fbx)
    print(f"[UE5 House] Exported {dst_fbx.name} ({dst_fbx.stat().st_size / 1024:.0f} KB)")


def export_metahuman_head_bust(slug: str, src_glb: Path, src_dir: Path):
    """Crop clean head + neck + upper shoulders bust from 80K A-pose mesh for UE5 Mesh-to-MetaHuman."""
    out_dir = MH_OUT / slug
    out_dir.mkdir(parents=True, exist_ok=True)

    clear_scene()
    bpy.ops.import_scene.gltf(filepath=str(src_glb))
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        print(f"[WARN] No mesh found in {src_glb}")
        return

    # Join if multiple mesh primitives
    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        m.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active

    # Apply transforms so Z is world-up height
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Measure vertical bounds (in meters, Z-up after glTF import)
    verts_world = [obj.matrix_world @ v.co for v in obj.data.vertices]
    z_min = min(v.z for v in verts_world)
    z_max = max(v.z for v in verts_world)
    height = max(z_max - z_min, 0.01)

    # Keep top 25% of body (head + neck + collar/shoulders — ideal for Mesh-to-MetaHuman Identity)
    z_cut = z_min + height * 0.75
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    to_del = [v for v in bm.verts if v.co.z < z_cut]
    bmesh.ops.delete(bm, geom=to_del, context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()

    # Center horizontally, place base of bust at Z=0, scale to UE5 cm (x100) for OBJ
    rem = [v.co for v in obj.data.vertices]
    if rem:
        cx = (min(v.x for v in rem) + max(v.x for v in rem)) * 0.5
        cy = (min(v.y for v in rem) + max(v.y for v in rem)) * 0.5
        cz = min(v.z for v in rem)
        for v in obj.data.vertices:
            v.co = Vector(((v.co.x - cx) * 100.0, (v.co.y - cy) * 100.0, (v.co.z - cz) * 100.0))
        obj.data.update()

    # Strip materials for ultra-clean Mesh-to-MetaHuman neutral topology OBJ
    obj.data.materials.clear()
    obj.name = f"MH_Bust_{slug}"

    bust_obj = out_dir / f"{slug}_head_bust.obj"
    bpy.ops.wm.obj_export(
        filepath=str(bust_obj),
        export_selected_objects=True,
        export_materials=False,
        export_uv=True,
        export_normals=True,
        forward_axis="NEGATIVE_Y",
        up_axis="Z",
    )

    # Copy all 4 crisp 2K Lightstage views for MetaHuman Creator look-dev reference
    for vname in ("view1_front.jpg", "view2_3q_left.jpg", "view3_3q_right.jpg", "view4_back.jpg"):
        vp = src_dir / vname
        if vp.exists():
            shutil.copy2(vp, out_dir / vname)

    tri_count = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    print(f"[UE5 MetaHuman] {slug}: {bust_obj.name} ({tri_count:,} tris, {bust_obj.stat().st_size / 1024:.0f} KB)")


def main():
    # 1. Modular House Architecture FBX + GLB
    for glb_name, fbx_name in [
        ("house_f1.glb", "SM_14431_Floor1.fbx"),
        ("house_f2.glb", "SM_14431_Floor2.fbx"),
        ("house_roof.glb", "SM_14431_Roof.fbx"),
    ]:
        src = REPO / "web/models/house" / glb_name
        convert_house_glb_to_ue5_fbx(src, HOUSE_OUT / fbx_name)
        shutil.copy2(src, HOUSE_OUT / glb_name)

    # Also build combined single-file 14431 house FBX for 1-drag previewing
    clear_scene()
    for glb_name in ("house_f1.glb", "house_f2.glb", "house_roof.glb"):
        bpy.ops.import_scene.gltf(filepath=str(REPO / "web/models/house" / glb_name))
    for mat in bpy.data.materials:
        base = mat.name.split(".")[0].lower()
        if base in MAT_RENAME:
            mat.name = MAT_RENAME[base]
        elif not mat.name.startswith("M_14431_"):
            mat.name = f"M_14431_{mat.name}"
    export_ue5_fbx(HOUSE_OUT / "SM_14431_FullHouse.fbx")
    print(f"[UE5 House] Exported SM_14431_FullHouse.fbx ({(HOUSE_OUT / 'SM_14431_FullHouse.fbx').stat().st_size / 1024:.0f} KB)")

    # 2. Copy PBR textures + Skybox + Props (UE 5.7/5.8 Interchange imports GLB with full PBR cleanly)
    for tex in (REPO / "web/textures").glob("*.jpg"):
        shutil.copy2(tex, TEX_OUT / tex.name)
    for prop in (REPO / "web/models/props").glob("*.glb"):
        shutil.copy2(prop, PROPS_OUT / prop.name)
    shutil.copy2(REPO / "web/models/grizzly.glb", PROPS_OUT / "SK_Grizzly.glb")
    print("[UE5 Props & Textures] Copied driveway fleet, Live Oak, Sectional, Grizzly & PBR maps")

    # 3. Export all 10 Wave 1 + Wave 2 MetaHuman Head-Bust OBJs + 4-view 2K Lightstage portraits
    cast_map = [
        ("crew_guy1", REPO / "models-raw/cast-hq/guy1_party", "guy1_party-80k.glb"),
        ("crew_guy2", REPO / "models-raw/cast-hq/guy2_party", "guy2_party-80k.glb"),
        ("crew_guy3", REPO / "models-raw/cast-hq/guy3_party", "guy3_party-80k.glb"),
        ("crew_guy4", REPO / "models-raw/cast-hq/guy4_party", "guy4_party-80k.glb"),
        ("crew_guy5", REPO / "models-raw/cast-hq/guy5_party", "guy5_party-80k.glb"),
        ("crew_guy6", REPO / "models-raw/cast-hq/guy6_party", "guy6_party-80k.glb"),
        ("crew_girl1", REPO / "models-raw/cast-hq/girl1_party", "girl1_party-80k.glb"),
        ("crew_girl2", REPO / "models-raw/cast-hq/girl2_party", "girl2_party-80k.glb"),
        ("sister_a", REPO / "models-raw/cast-hq/sister_a_party", "sister_a_party-80k.glb"),
        ("sister_b", REPO / "models-raw/cast-hq/sister_b_party", "sister_b_party-80k.glb"),
    ]
    for slug, src_dir, glb_file in cast_map:
        src_glb = src_dir / glb_file
        if src_glb.exists():
            export_metahuman_head_bust(slug, src_glb, src_dir)
        else:
            print(f"[WARN] Missing {src_glb}")

    print("UE5_EXPORT_COMPLETE")


if __name__ == "__main__":
    main()
