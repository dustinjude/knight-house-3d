# Claude Code — Knight House UE5 Handoff Brief (Mac M5 Max 128 GB)

## Project Summary
- **Title:** Knight House (UCF East Orlando Life Sim)
- **Hero Location:** Real 2-story 6-bedroom house at **14431 Stamford Cir, Orlando, FL 32826** (University Estates Unit 1)
- **Hardware:** Apple **Mac M5 Max 128 GB** (native Metal 3/4 Lumen + Nanite + in-editor MetaHuman Creator) + **iPhone 18 Pro Max** (native iOS Metal target via Xcode)
- **What's Already Built & Verified in This Repo:**
  1. **Exact 14431 Stamford Cir 3D Architecture** (`ue5-handoff/assets/house/SM_14431_Floor1.fbx`, `SM_14431_Floor2.fbx`, `SM_14431_Roof.fbx`, `SM_14431_FullHouse.fbx`) — true cut-out windows, open framed doorways into every room, dual-sided stucco/drywall walls, walkable stairs + open 2-story atrium, Screened Lanai, Huge 2F Balcony, and Side-Entry 3-Car Garage.
  2. **Driveway Fleet & Hero Props** (`ue5-handoff/assets/props/`) — Voodoo Blue **Toyota FJ Cruiser**, Silver **E46 BMW M3**, Black **Mk5 VW Golf GTI**, Champagne **'90s Toyota Camry** *(strictly zero trucks!)*, **Gnarled Florida Live Oaks**, **Tufted Charcoal Sectional**, and **61-bone Rigged Grizzly**.
  3. **21 Core UCF Crew MetaHuman Source Packs** (`ue5-handoff/metahumans/<id>/`) — cropped head-bust OBJs (`*_head_bust.obj`) + 4-view studio/Lightstage photos (`view1_front.jpg`..`view4_back.jpg`) across Waves 1–5 (including 11 **Tripo H3.5 Extreme 8K** natural curvy & varied-figure Wave 3–5 heroes via `tools/tripo.mjs`) for UE 5.7/5.8+ **Mesh to MetaHuman** conforming (plus full-body 80K GLBs in `web/models/` and Wave 4 hero party props `prop_dj_booth.glb`, `prop_firepit.glb`, `prop_pong_table.glb` in `web/models/props/`). *Note: Real character names are intentionally unbound until Dustin approves each MetaHuman.*
  4. **Canonical Game Data (`ue5-handoff/data/`) & Drop-In UE5 C++ (`ue5-handoff/cpp/`):**
     - `DT_Cast36.json` — All 36 characters (6-bedroom residents: Bed 1 Master Kelsey [Owner], Bed 2 Taran, Bed 3 Dustin [Player], Bed 4 Roddy, Bed 5 Trevor, Bed 6 Jason; plus Grizzly, main crew, and Dustin's second friend group including sisters Melanie & Lianna).
     - `DT_Rooms_14431.json` — Exact room centers (UE5 cm, Z-up) and interactive station IDs.
     - `DT_HouseEvents.json` — Consequence Director drama hooks.
     - `DT_Dialogue_FridayNight.json` — 7 complete Friday-Night UCF house-party scenes (21 branching choices across Garage Beer Pong, Living Room DJ Booth, Kitchen Island, Screened Lanai Sister Alliance, 2F Movie Room, 2F Balcony SR-528 Run, and Grizzly).
     - **Ready-to-compile UE5 C++ Core (`ue5-handoff/cpp/` — 17 files):**
       - `KnightHouseTypes.h`, `KnightHouseDirectorSubsystem.h/.cpp` — direct `UGameInstanceSubsystem` port of `server/director-core.mjs` with Melanie/Lianna Sister Alliance propagation and Blueprint delegates (`OnMetersUpdated`, `OnRippleTriggered`, `OnClutterChanged`).
       - `KnightHouseInteractable.h/.cpp` — reusable `AActor` room station with proximity `USphereComponent` trigger and Blueprint interact hooks for Beer Pong, DJ Booth, Movie Projector, Kitchen Island, and Balcony stations.
       - `KnightHouseCharacterBase.h/.cpp` — MetaHuman NPC base `ACharacter` wired directly to `UKnightHouseDirectorSubsystem` + `DT_Cast36` mood/trust/loyalty updates, plus `UpdateDynamicMoodMaterialParams` (`SkinSheen`/`BlushAmount`/`FatigueAmount`) and `BP_ApplyPartyShaderState`.
       - `KnightHouseSaveGame.h/.cpp` — Mac & iOS `USaveGame` slot storing all 36 character relationships, meters, completed scenes, Beer Pong best score, and DJ Deck best combo.
       - `KnightHouseHUDWidgetBase.h/.cpp` — UMG `UUserWidget` base auto-bound to `UKnightHouseDirectorSubsystem` (`OnMetersChangedBP`, `OnRippleAlertBP`).
       - `KnightHouseLocalLLMClient.h/.cpp` — Zero-cost **Local 70B LLM NPC Brain** wired for Ollama / llama.cpp (`http://127.0.0.1:11434/api/chat`) on your **Mac M5 Max 128 GB** for unscripted MetaHuman voice/Audio2Face conversations!
       - `KnightHouseGossipSubsystem.h/.cpp` — Living Gossip Engine `UGameInstanceSubsystem` propagating rumors across the 36-member cast with Sister Alliance express hops and `GetRumorsHeardBy` escalation queries.
       - `KnightHouseAudioReactiveComponent.h/.cpp` — Audio-reactive spectrum analyzer component pushing sub/mid/high FFT levels via `PushSpectrumLevels` to `MPC_KnightHouseParty` for real-time Lumen club lighting.
       - `ue5-handoff/scripts/import_lidar_room_props.py` — iPhone 18 Pro Max LiDAR `.usdz`/`.fbx`/`.obj`/`.glb` Nanite batch importer placing room scans directly into Bed 3 (`F2_Bed3_Dustin`).
       - Run `./ue5-handoff/scripts/setup_mac_m5_max.sh /path/to/KnightHouseUE` to verify Mac M5 Max readiness and copy all 17 C++ files straight into `Source/KnightHouseUE/`!

## Recommended Work Split for Claude Code on Mac M5 Max
1. **Drop in C++ Gameplay Core (`ue5-handoff/cpp/`):**
   - Run `./ue5-handoff/scripts/setup_mac_m5_max.sh /path/to/KnightHouseUE`, compile with Xcode on M5 Max, and wire `DT_Cast36` + `DT_Dialogue_FridayNight` to UMG widgets, `UKnightHouseGossipSubsystem`, `UKnightHouseAudioReactiveComponent`, `import_lidar_room_props.py`, & `UKnightHouseSaveGame`.
2. **Interactive 14431 Room Stations (TargetPoint anchors auto-spawned by `ue5_setup_knight_house.py`):**
   - **3-Car Garage Beer Pong** (`F1_Garage3Car`) — tap/throw arc mini-game spawning Solo cup clutter & boosting hype.
   - **Main Living Room DJ Booth** (`F1_MainLiving`) — music track/volume slider driving dynamic lights + Kelsey HOA noise heat after 11 PM.
   - **Upstairs Movie Room Projector** (`F2_MovieRoom`) — MediaPlayer video projection on 120" screen + chill 1-on-1 trust hangout.
   - **Tap-to-Talk NPC Dialogue UI (UMG):** Approach any MetaHuman → radial/branching UCF party dialogue choices wired into `UKnightHouseDirectorSubsystem`.
3. **MetaHuman Batch Setup & iOS Metal Optimization:**
   - Configure MetaHuman LOD thresholds (`LOD0–1` close-up on Mac, `LOD1–2` + Mobile Forward/Deferred Metal profile on **iPhone 18 Pro Max** at 60 FPS).
   - Wire `DT_Cast36` rows to Dustin's assembled MetaHuman Blueprints once he confirms names.
4. **30-Second Spatial Pin QA Port (Optional):**
   - Port our Spatial Pin Debugger (`web/pin-debugger.mjs`) to a quick UE5 debug shortcut so Dustin can drop XYZ bug pins while playtesting on Mac or iPhone.
