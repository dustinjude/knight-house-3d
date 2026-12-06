# Claude Code — Knight House UE5 Handoff Brief (Mac M5 Max 128 GB)

## Project Summary
- **Title:** Knight House (UCF East Orlando Life Sim)
- **Hero Location:** Real 2-story 6-bedroom house at **14431 Stamford Cir, Orlando, FL 32826** (University Estates Unit 1)
- **Hardware:** Apple **Mac M5 Max 128 GB** (native Metal 3/4 Lumen + Nanite + in-editor MetaHuman Creator) + **iPhone 18 Pro Max** (native iOS Metal target via Xcode)
- **What's Already Built & Verified in This Repo:**
  1. **Exact 14431 Stamford Cir 3D Architecture** (`ue5-handoff/assets/house/SM_14431_Floor1.fbx`, `SM_14431_Floor2.fbx`, `SM_14431_Roof.fbx`, `SM_14431_FullHouse.fbx`) — true cut-out windows, open framed doorways into every room, dual-sided stucco/drywall walls, walkable stairs + open 2-story atrium, Screened Lanai, Huge 2F Balcony, and Side-Entry 3-Car Garage.
  2. **Driveway Fleet & Hero Props** (`ue5-handoff/assets/props/`) — Voodoo Blue **Toyota FJ Cruiser**, Silver **E46 BMW M3**, Black **Mk5 VW Golf GTI**, Champagne **'90s Toyota Camry** *(strictly zero trucks!)*, **Gnarled Florida Live Oaks**, **Tufted Charcoal Sectional**, and **61-bone Rigged Grizzly**.
  3. **10 Core UCF Crew MetaHuman Source Packs** (`ue5-handoff/metahumans/<id>/`) — cropped head-bust OBJs (`*_head_bust.obj`) + 4-view 2K Lightstage photos (`view1_front.jpg`..`view4_back.jpg`) for UE 5.7/5.8+ **Mesh to MetaHuman** conforming (plus full-body 80K GLBs in `web/models/`). *Note: Real character names are intentionally unbound until Dustin approves each MetaHuman.*
  4. **Canonical Game Data (`ue5-handoff/data/`):**
     - `DT_Cast36.json` — All 36 characters (6-bedroom residents: Bed 1 Master Kelsey [Owner], Bed 2 Taran, Bed 3 Dustin [Player], Bed 4 Roddy, Bed 5 Trevor, Bed 6 Jason; plus Grizzly, main crew, and Dustin's second friend group including sisters Melanie & Lianna).
     - `DT_Rooms_14431.json` — Exact room centers (UE5 cm, Z-up) and interactive station IDs.
     - `DT_HouseEvents.json` — Consequence Director drama hooks.
     - Reference JS Consequence Director logic: `server/director-core.mjs` (port this cleanly to a UE5 `UGameInstanceSubsystem` in C++ or Blueprint!).

## Recommended Work Split for Claude Code on Mac M5 Max
1. **Consequence Director Subsystem (`UKnightHouseDirectorSubsystem`):**
   - Port `server/director-core.mjs` into UE5 C++ / Blueprints backed by `DT_Cast36` + `SaveGame` (tracks `KelseyHeat`, `PartyEnergy`, per-character `Trust`/`Drama`, Melanie+Lianna sister alliance rule, cross-group collision detection, and persistent party clutter).
2. **Interactive 14431 Room Stations:**
   - **3-Car Garage Beer Pong** (`F1_Garage3Car`) — tap/throw arc mini-game spawning Solo cup clutter & boosting hype.
   - **Main Living Room DJ Booth** (`F1_MainLiving`) — music track/volume slider driving dynamic lights + Kelsey HOA noise heat after 11 PM.
   - **Upstairs Movie Room Projector** (`F2_MovieRoom`) — MediaPlayer video projection on 120" screen + chill 1-on-1 trust hangout.
   - **Tap-to-Talk NPC Dialogue UI (UMG):** Approach any MetaHuman → radial/branching UCF party dialogue choices wired into `UKnightHouseDirectorSubsystem`.
3. **MetaHuman Batch Setup & iOS Metal Optimization:**
   - Configure MetaHuman LOD thresholds (`LOD0–1` close-up on Mac, `LOD1–2` + Mobile Forward/Deferred Metal profile on **iPhone 18 Pro Max** at 60 FPS).
   - Wire `DT_Cast36` rows to Dustin's assembled MetaHuman Blueprints once he confirms names.
4. **30-Second Spatial Pin QA Port (Optional):**
   - Port our Spatial Pin Debugger (`web/pin-debugger.mjs`) to a quick UE5 debug shortcut so Dustin can drop XYZ bug pins while playtesting on Mac or iPhone.
