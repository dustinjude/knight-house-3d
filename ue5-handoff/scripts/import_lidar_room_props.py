"""
Knight House — iPhone 18 Pro Max LiDAR Scan Importer for Unreal Engine 5.7 / 5.8+ (Mac M5 Max).

Drop your iPhone LiDAR scans (.usdz, .fbx, .obj, .glb) into `ue5-handoff/lidar_scans/`,
then inside Unreal Editor run:
  Tools -> Execute Python Script... -> ue5-handoff/scripts/import_lidar_room_props.py

It automatically imports every scan into `/Game/KnightHouse/LiDAR_Props`, enables Nanite on StaticMeshes,
and places them inside Dustin's Bed 3 (`F2_Bed3_Dustin` around X=400, Y=-350, Z=335 cm).
"""
from pathlib import Path
import unreal

HANDOFF_DIR = Path(__file__).resolve().parent.parent
LIDAR_DIR = HANDOFF_DIR / "lidar_scans"
DEST_PATH = "/Game/KnightHouse/LiDAR_Props"
SUPPORTED_EXTS = {".usdz", ".fbx", ".obj", ".glb"}

ASSET_TOOLS = unreal.AssetToolsHelpers.get_asset_tools()
EDITOR_SUBSYS = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)


def import_lidar_props():
    if not LIDAR_DIR.exists():
        unreal.log_warning(f"[KnightHouse LiDAR] Folder missing: {LIDAR_DIR}")
        return

    files = sorted([p for p in LIDAR_DIR.iterdir() if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS])
    if not files:
        unreal.log("[KnightHouse LiDAR] No .usdz/.fbx/.obj/.glb scans found in ue5-handoff/lidar_scans/. Drop scans there and re-run!")
        return

    # Place neatly inside Dustin's 2F Corner Bedroom (Bed 3) in UE5 cm
    base_x, base_y, base_z = 360.0, -350.0, 355.0

    for idx, fpath in enumerate(files):
        task = unreal.AssetImportTask()
        task.filename = str(fpath)
        task.destination_path = DEST_PATH
        task.automated = True
        task.replace_existing = True
        task.save = True
        ASSET_TOOLS.import_asset_tasks([task])

        for obj_path in task.imported_object_paths:
            asset = unreal.EditorAssetLibrary.load_asset(obj_path)
            if isinstance(asset, unreal.StaticMesh):
                nanite_settings = asset.get_editor_property("nanite_settings")
                if nanite_settings:
                    nanite_settings.set_editor_property("enabled", True)
                    asset.set_editor_property("nanite_settings", nanite_settings)
                    unreal.EditorAssetLibrary.save_loaded_asset(asset)

                offset_x = (idx % 3) * 85.0
                offset_y = (idx // 3) * 85.0
                actor = EDITOR_SUBSYS.spawn_actor_from_class(
                    unreal.StaticMeshActor,
                    unreal.Vector(base_x + offset_x, base_y + offset_y, base_z),
                )
                if actor:
                    actor.set_actor_label(f"LiDAR_{fpath.stem}")
                    actor.get_component_by_class(unreal.StaticMeshComponent).set_static_mesh(asset)

    unreal.log(f"[KnightHouse LiDAR] Imported {len(files)} iPhone 18 Pro Max LiDAR scan(s) into Bed 3!")


if __name__ == "__main__":
    import_lidar_props()
