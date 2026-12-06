"""
Knight House (14431 Stamford Cir) — Automated Unreal Engine 5.7 / 5.8+ Level & Asset Importer.

How to run inside Unreal Engine on Mac M5 Max:
  1. Enable Plugins: Python Editor Script Plugin, MetaHuman Creator, Interchange (on by default).
  2. Menu: Tools -> Execute Python Script... -> select this file (`ue5_setup_knight_house.py`).
  3. It automatically finds the `ue5-handoff/` folder next to this script, imports 14431 Stamford Cir
     with walkable collision, imports all 4 driveway cars + Live Oaks + Grizzly + 10 MetaHuman
     head-bust OBJs, and creates a Lumen Golden-Hour level at `/Game/KnightHouse/Maps/L_14431_StamfordCir`.
"""
import json
from pathlib import Path
import unreal

HANDOFF_DIR = Path(__file__).resolve().parent.parent
MANIFEST = json.loads((HANDOFF_DIR / "data" / "AssetManifest.json").read_text(encoding="utf-8"))

ASSET_TOOLS = unreal.AssetToolsHelpers.get_asset_tools()
EDITOR_SUBSYS = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
LEVEL_SUBSYS = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)


def import_asset(file_path: Path, dest_path: str, is_fbx_static: bool = False):
    if not file_path.exists():
        unreal.log_warning(f"[KnightHouse] Missing file: {file_path}")
        return None
    task = unreal.AssetImportTask()
    task.filename = str(file_path)
    task.destination_path = dest_path
    task.automated = True
    task.replace_existing = True
    task.save = True

    if is_fbx_static:
        opts = unreal.FbxImportUI()
        opts.import_mesh = True
        opts.import_as_skeletal = False
        opts.import_materials = True
        opts.import_textures = False
        opts.static_mesh_import_data.combine_meshes = True
        opts.static_mesh_import_data.auto_generate_collision = False
        opts.static_mesh_import_data.generate_lightmap_u_vs = True
        task.options = opts

    ASSET_TOOLS.import_asset_tasks([task])
    if task.imported_object_paths:
        return unreal.EditorAssetLibrary.load_asset(task.imported_object_paths[0])
    return None


def set_complex_walkable_collision(static_mesh):
    """Enable per-poly walkable collision so players walk cleanly through cut-out doorways & up stairs."""
    if not static_mesh or not isinstance(static_mesh, unreal.StaticMesh):
        return
    body_setup = static_mesh.get_editor_property("body_setup")
    if body_setup:
        body_setup.set_editor_property(
            "collision_trace_flag",
            unreal.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE,
        )
        unreal.EditorAssetLibrary.save_loaded_asset(static_mesh)


def setup_lumen_florida_golden_hour():
    # Directional Sun (warm Orlando golden hour)
    sun = EDITOR_SUBSYS.spawn_actor_from_class(unreal.DirectionalLight, unreal.Vector(0, 0, 800))
    sun.set_actor_label("Sun_FloridaGoldenHour")
    sun.set_actor_rotation(unreal.Rotator(0.0, -24.0, -138.0), False)
    sun_comp = sun.get_component_by_class(unreal.DirectionalLightComponent)
    sun_comp.set_intensity(9.5)
    sun_comp.set_light_color(unreal.LinearColor(1.0, 0.87, 0.72, 1.0))
    sun_comp.set_editor_property("atmosphere_sun_light", True)

    # SkyAtmosphere + Real-Time Capture SkyLight + Soft Florida Humidity Fog
    sky_atmo = EDITOR_SUBSYS.spawn_actor_from_class(unreal.SkyAtmosphere, unreal.Vector(0, 0, 0))
    sky_atmo.set_actor_label("SkyAtmosphere_Orlando")

    sky_light = EDITOR_SUBSYS.spawn_actor_from_class(unreal.SkyLight, unreal.Vector(0, 0, 600))
    sky_light.set_actor_label("SkyLight_RealTimeCapture")
    sl_comp = sky_light.get_component_by_class(unreal.SkyLightComponent)
    sl_comp.set_editor_property("real_time_capture", True)
    sl_comp.set_intensity(1.1)

    fog = EDITOR_SUBSYS.spawn_actor_from_class(unreal.ExponentialHeightFog, unreal.Vector(0, 0, 100))
    fog.set_actor_label("Fog_FloridaEvening")
    fog_comp = fog.get_component_by_class(unreal.ExponentialHeightFogComponent)
    fog_comp.set_fog_density(0.004)

    # Unbound PostProcessVolume tuned for M5 Max Lumen GI & Reflections
    ppv = EDITOR_SUBSYS.spawn_actor_from_class(unreal.PostProcessVolume, unreal.Vector(0, 0, 200))
    ppv.set_actor_label("PPV_Lumen_Photoreal")
    ppv.set_editor_property("unbound", True)
    settings = ppv.get_editor_property("settings")
    settings.set_editor_property("override_dynamic_global_illumination_method", True)
    settings.set_editor_property("dynamic_global_illumination_method", unreal.DynamicGlobalIlluminationMethod.LUMEN)
    settings.set_editor_property("override_reflection_method", True)
    settings.set_editor_property("reflection_method", unreal.ReflectionMethod.LUMEN)
    settings.set_editor_property("override_bloom_intensity", True)
    settings.set_editor_property("bloom_intensity", 0.35)
    ppv.set_editor_property("settings", settings)


def spawn_static_mesh(asset, label: str, loc=(0, 0, 0), rot_z=0.0, scale=1.0):
    if not asset:
        return None
    actor = EDITOR_SUBSYS.spawn_actor_from_class(
        unreal.StaticMeshActor,
        unreal.Vector(loc[0], loc[1], loc[2]),
        unreal.Rotator(0.0, 0.0, rot_z),
    )
    actor.set_actor_label(label)
    actor.set_actor_scale3d(unreal.Vector(scale, scale, scale))
    comp = actor.get_component_by_class(unreal.StaticMeshComponent)
    comp.set_static_mesh(asset)
    return actor


def main():
    unreal.log("=== [Knight House] Starting UE5 14431 Stamford Cir Import ===")

    # 1. Create clean level
    level_path = "/Game/KnightHouse/Maps/L_14431_StamfordCir"
    LEVEL_SUBSYS.new_level(level_path)
    setup_lumen_florida_golden_hour()

    # 2. Import 14431 Stamford Cir architecture with walkable doorway/stair collision
    for rel in MANIFEST["houseMeshes"]:
        mesh = import_asset(HANDOFF_DIR / rel, "/Game/KnightHouse/Architecture", is_fbx_static=True)
        set_complex_walkable_collision(mesh)
        spawn_static_mesh(mesh, Path(rel).stem, loc=(0, 0, 0))

    # 3. Import & place real UCF driveway cars (zero trucks!)
    for car in MANIFEST["drivewayFleet"]:
        mesh = import_asset(HANDOFF_DIR / car["file"], "/Game/KnightHouse/Vehicles")
        p = car["posCm"]
        spawn_static_mesh(mesh, car["id"], loc=(p["X"], p["Y"], p["Z"]), rot_z=car.get("rotZ", 0.0))

    # 4. Import hero props & Grizzly
    for prop in MANIFEST["heroProps"]:
        import_asset(HANDOFF_DIR / prop["file"], "/Game/KnightHouse/Props")

    # 5. Import all 10 MetaHuman head-bust OBJs (ready for MetaHuman Creator -> Mesh to MetaHuman)
    for mh in MANIFEST["metaHumanCandidates"]:
        import_asset(HANDOFF_DIR / mh["headBustObj"], f"/Game/KnightHouse/MetaHumanSources/{mh['id']}")

    # 6. Place PlayerStart right outside the front double mahogany doors
    ps = EDITOR_SUBSYS.spawn_actor_from_class(unreal.PlayerStart, unreal.Vector(-340.0, 820.0, 110.0))
    ps.set_actor_label("PlayerStart_FrontDoors")
    ps.set_actor_rotation(unreal.Rotator(0.0, 0.0, -90.0), False)

    # 7. Spawn labeled TargetPoint station anchors for every interactive room in DT_Rooms_14431.json
    rooms_path = HANDOFF_DIR / "data" / "DT_Rooms_14431.json"
    if rooms_path.exists():
        rooms = json.loads(rooms_path.read_text(encoding="utf-8"))
        for r in rooms:
            station = r.get("InteractiveStation") or ""
            if not station or station == "PlayerStart":
                continue
            c = r["CenterCm"]
            tp = EDITOR_SUBSYS.spawn_actor_from_class(
                unreal.TargetPoint,
                unreal.Vector(float(c["X"]), float(c["Y"]), float(c["Z"]) + 40.0),
            )
            if tp:
                tp.set_actor_label(f"Station_{station}_{r['Name']}")
        unreal.log("[KnightHouse] Placed TargetPoint station anchors from DT_Rooms_14431.json")

    LEVEL_SUBSYS.save_current_level()
    unreal.log("=== [Knight House] DONE! Press Play to walk 14431 Stamford Cir in Lumen. ===")


if __name__ == "__main__":
    main()
