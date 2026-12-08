# Knight House — Mac M5 Max (128 GB) First-Time Setup Guide

Welcome to your **Mac M5 Max 128 GB** — this machine is a legitimate AAA game dev workstation. It can run **Unreal Engine 5 (Lumen + Nanite + 10+ cinema-grade MetaHumans)** natively on Metal AND compile **native iOS apps straight to your iPhone 18 Pro Max**.

Follow these 5 steps in order (zero prior Mac or Unreal experience needed):

---

## Step 1 — Install the 4 Core Tools on Your Mac (~20 min)

1. **Xcode (from Mac App Store)** — Free. Needed to compile C++ for UE5 and deploy native Metal builds straight to your **iPhone 18 Pro Max**. Open Xcode once after installing to accept the license.
2. **Epic Games Launcher** (`epicgames.com`) → **Unreal Engine** tab → Install **UE 5.7 or 5.8+ (latest stable)**:
   - Click **Options** before installing and check:
     - **MetaHuman Creator Core Data** *(gives you photoreal faces, glass eyes, and real Groom hair natively inside UE5!)*
     - **Target Platforms → iOS** *(so you can run Knight House natively on your iPhone 18 Pro Max)*
3. **Homebrew + Git + Claude Code** (open the **Terminal** app via `Cmd + Space` → type `Terminal`):
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   brew install git node gh
   npm install -g @anthropic-ai/claude-code
   ```
4. **Clone this repo onto your Mac:**
   ```bash
   mkdir -p ~/Projects && cd ~/Projects
   git clone <YOUR_GITHUB_REPO_URL> knight-house
   ```

---

## Step 2 — Create Your Unreal Engine 5 Project (3 min)

1. Open **Unreal Engine 5** from Epic Games Launcher.
2. Choose **Games → Third Person** (or **First Person**), enable **Starter Content**, choose **Blueprint** (or **C++** once Xcode is installed), name it **`KnightHouseUE`**, and save it in `~/Projects/KnightHouseUE`.
3. Once the Editor opens, go to **Edit → Plugins** and enable:
   - **Python Editor Script Plugin**
   - **MetaHuman Creator** (and **MetaHuman Animator** if you want iPhone facial capture later!)
   - Restart Editor when prompted.

---

## Step 3 — Auto-Import 14431 Stamford Cir in 1 Click (2 min)

1. In Unreal Editor's top menu bar: **Tools → Execute Python Script...**
2. Select: `~/Projects/knight-house/ue5-handoff/scripts/ue5_setup_knight_house.py`
3. Unreal automatically:
   - Imports **14431 Stamford Cir** (Floor 1, Floor 2, Roof) with walkable collision through every doorway & up the stairs.
   - Spawns **Florida Golden Hour Lumen lighting** (real bounce light streaming through your cut-out windows!).
   - Places your **4 real UCF driveway cars** (FJ Cruiser, BMW M3, VW Golf, '90s Sedan — zero trucks!), Live Oaks, Sectional, and Grizzly.
   - Imports all **10 crew head-bust meshes** into `/Game/KnightHouse/MetaHumanSources/`.
4. Hit **Play (Green Triangle)** and walk through 14431 Stamford Cir with **Lumen Global Illumination**!

---

## Step 4 — Upgrade the House Materials with Free Fab / Megascans (10 min)

In UE5's bottom Content Drawer, click **Fab** (built right into Unreal, free Quixel Megascans):
Drag & drop photoreal Megascans materials straight onto our named material slots on 14431 Stamford Cir:
- `M_14431_Stucco_FL` → Search **"Florida Stucco / Plaster Beige"**
- `M_14431_OakHardwood` → Search **"Warm Oak Wood Planks"**
- `M_14431_GialloGranite` → Search **"Polished Speckled Granite"**
- `M_14431_TravertinePatio` → Search **"Travertine Stone Pavers"**
- `M_14431_RoofShingle_Charcoal` → Search **"Dark Asphalt Roof Shingles"**
- `M_14431_LedgerStone` → Search **"Stacked Ledger Stone"**
- Grab free **Fab Interior Furniture Packs** (stainless fridge/range, kitchen island stools, leather theater recliners, beds, bath vanities) and drop them straight into each room!

---

## Step 5 — Turn All 10 Crew into Real Photoreal MetaHumans (2 min each)

Inside Unreal Editor's Content Browser:
1. Right-click → **MetaHuman → MetaHuman Character** (or **MetaHuman Identity**).
2. Click **Conform → From Mesh** and pick any of our 10 imported meshes in `/Game/KnightHouse/MetaHumanSources/crew_guy1` .. `sister_b` *(or our full-body 80K GLBs in UE 5.8+)*.
3. Open the matching 4-view 2K Lightstage photos (`ue5-handoff/metahumans/<id>/view1_front.jpg`) side-by-side on your Mac screen to pick the exact **Groom strand hair**, **beard**, **eye color**, **skin pore preset**, and **UCF college party outfit**.
4. Hit **Assemble** — you now have a **GTA 6-grade photoreal character** with glossy eyes, real hair strands, and a full facial animation rig!

---

## Step 6 — Connect Live 2012–13 Story Director Server (1 min)

Run the Node Consequence Director backend (zero dependencies, 42 packs, 1,155 tests) alongside UE5:
```bash
node server/director-server.mjs --port 8787 --no-open
```
In Blueprint or C++, call **`UKnightHouseDirectorSubsystem::ConnectToDirectorServer("http://127.0.0.1:8787")`** — UE5 receives real-time SSE `view` / `ripple` events and can drive the year via `SendStartScenario`, `SendAdvanceBeat`, `SendChooseOption`, `SendWorldReaction`, and `SendMiniGameResult`, synced with the 3D/phone UI at the same time.

---

## Step 7 — Hand the Keys to Claude Code on Your Mac!

Open Terminal in `~/Projects/knight-house` and run `claude`, then paste:
> *"Read `ue5-handoff/CLAUDE_UE5_HANDOFF.md`, `ue5-handoff/data/DT_Cast36.json`, `DT_Venues33.json`, and `DT_Scenarios42.json`. My Unreal Engine project is at `~/Projects/KnightHouseUE` on a Mac M5 Max 128 GB. Help me wire `UKnightHouseDirectorSubsystem` (live HTTP/SSE mode at `http://127.0.0.1:8787`), interactive room activities (Garage Beer Pong, Living Room DJ Booth, Movie Room Projector), MetaHuman NPC dialogue triggers, and native iOS packaging for my iPhone 18 Pro Max."*
