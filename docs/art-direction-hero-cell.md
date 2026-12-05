# Knight House — Hero Cell Art Direction Brief (`WP_EastOrlando_UCF`)

## Hero Cell: Kelsey's 6-Bedroom Off-Campus House & Cul-de-Sac
**Location:** Quiet Florida stucco cul-de-sac 4 minutes off University Blvd & Alafaya Trail near UCF (East Orlando).  
**Visual Benchmark:** GTA 6 Florida realism — warm subtropical humidity, sun-bleached stucco, live oak & sabal palm silhouettes, crisp turquoise pool bounce, lived-in college clutter, zero clean showroom sterility.

---

## Architectural Layout (Single Seamless Cell — Zero Loading Screens)
| Zone | Footprint | Key Storytelling Props & Interactive Hooks |
|---|---|---|
| **Open Living Room + Aux/DJ Corner** | Center (`x: -6..4, z: -4..3`) | L-shaped charcoal sectional, coffee table, 65" wall TV, dual subwoofers + DJ controller (`crank_bass` -> `Event.KelseyHouseWarning`), Grizzly's rug |
| **Kitchen Island + Beer-Pong Arena** | East wing (`x: 2..8, z: -4..3`) | Quartz island counter, bar stools, 2.4m regulation beer-pong table with red Solo cup racks (`beer_pong_challenge`), stainless fridge |
| **Bedroom 1 — Kelsey (Owner Master)** | SW (`x: -11..-6, z: -6..-1`) | King bed, warm amber lamp, tidy owner anchor space, patio view |
| **Bedroom 2 — Taran** | NW (`x: -11..-6, z: 0..5`) | Queen bed, UCF gold/black pennant, sneakers by door, party cooler |
| **Bedroom 3 — Dustin (Player)** | North (`x: -5..0, z: 4..8`) | Queen bed, gaming/music desk, dual-screen glow, keys & phone hub |
| **Bedroom 4 — Roddy** | NE (`x: 1..6, z: 4..8`) | Studio monitor speakers, LED cyan wall wash, record crates |
| **Bedroom 5 — Trevor** | East (`x: 7..11, z: -1..4`) | Neon sign glow, beer-pong trophy shelf, open laundry pile |
| **Bedroom 6 — Jason** | SE (`x: 7..11, z: -6..-1`) | Clean desk, car keys rack, beach chairs & Lazy Moon boxes |
| **Attached 2-Car Garage & Driveway** | South/Front (`x: -9..9, z: 8..16`) | Florida stucco facade, barrel terracotta roof trim, lifted pickup + student sedan, cul-de-sac asphalt + St. Augustine front lawn (`park_on_lawn` tire tracks) |
| **Backyard Pool Deck & Firepit** | North/Back (`x: -10..10, z: -15..-6`) | Recessed turquoise pool with animated GLSL caustics, 2700K Edison string lights draped on catenary cables, circular stone firepit with rising ember particles, loungers, cedar privacy fence, Florida palms |

---

## Four Lighting & Mood Presets (Cycles Look-Dev -> Real-Time WebGL/UE5 Match)
1. **`Golden_Hour_PreGame`** *(6:45 PM)*: Low warm amber sun (`2900K`, elevation 14°), humid magenta-peach Florida sky gradient, long palm shadows across the pool deck, Edison lights flickering on early.
2. **`11PM_Rager_Night`** *(11:15 PM)*: Deep humid midnight sky (`#091021`), warm `2700K` Edison string light pools, glowing turquoise underwater pool light casting cyan bounce onto stucco eaves, vivid magenta/cyan DJ wash spilling from living room sliders, flickering firepit embers.
3. **`230AM_Aftermath`** *(2:30 AM)*: Post-storm blue-hour mist, sudden Florida rain wet-asphalt roughness drop (`roughness 0.14`) with crisp specular streetlamp reflections on the cul-de-sac, dimmed indoor lamps, scattered Solo cups.
4. **`Sunday_Noon_Recovery`** *(12:10 PM)*: High-key subtropical zenith sun (`5800K`), vivid cobalt sky, intense turquoise pool caustics, bleached Florida concrete patio glare.

---

## Character & Asset Rules (Phone-First High Fidelity + UE5 Ready)
- **Humans (35 total):** Wait for real crew photos/descriptions before generating via `tools/meshy.mjs` (`text-to-image --multi-view --pose-mode a-pose` -> 4K/8K Meshy-7 -> 35K remesh -> 66-bone Mixamo rig -> `pack-glb` ~7–9 MB 4K PBR + Skin SSS shader). Zero arm-to-hip cutting.
- **Grizzly (House Dog):** Golden Retriever / Lab mix generated at 4K/8K PBR -> 30K remesh -> Meshy `quadruped` rig with Walk/Run clips; roams Living Room <-> Kitchen <-> Pool Deck with interactive Pet / Treat / Chaos reactions.
- **30-Second Spatial Pin Debugger:** Pause anywhere, tap any 3D surface to store `(X, Y, Z)`, camera pose, lighting preset, screenshot, and 30s input/event ring buffer under `KH-PIN-101+`.
