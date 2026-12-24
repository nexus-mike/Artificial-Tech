# HOLDFAST Unreal roadmap

This roadmap sequences the Unreal rebuild. Each stage has a playable check. Later stages wait until the previous check passes.

The browser slice stays available during every stage.

---

## Stage 0. Lock the plan

**Goal:** Everyone building HOLDFAST uses the same Unreal rules.

**Deliverables:**

- PRD, roadmap, migration map, setup guide, art bible, MCP rules, playtest checks

**Done when:** The first Unreal slice, camera, scale, and machine setup are written down and accepted.

---

## Stage 1. Bring up the editor on the local PC

**Goal:** Unreal Engine 5.9 opens a C++ project named Holdfast.

**Work:**

- Install Unreal Engine 5.9, Visual Studio, Git LFS
- Create the Holdfast project
- Enable Unreal MCP and All Toolsets
- Confirm the editor runs on the RTX 3080 with DirectX 12

**Done when:** The empty project opens, compiles, and Play In Editor starts a blank map.

---

## Stage 2. Camera, grid, and one Warden fort

**Goal:** The battlefield reads as a 3D isometric holdfast.

**Work:**

- Locked orthographic camera, yaw 45°, pitch about 35°, pan and zoom
- 400 cm tile grid
- Ground plane with dusk light
- Modular Warden wall, corner, and gate meshes
- Command seat and power mast placeholders, then first-pass meshes

**Done when:** A player can pan around a fort whose walls join at corners and meet the gate with no gaps.

---

## Stage 3. Command, build, and gate

**Goal:** The human seat can raise and control a fort.

**Work:**

- Select buildings and units
- Place seat, mast, wall, and gate on free tiles
- Open and seal the gate
- Command glass HUD: cells, metals, cores, grade, gate state

**Done when:** Missions 1 and 2 can be completed in Unreal.

---

## Stage 4. Haulers, harvest, and repair

**Goal:** Machines do the work.

**Work:**

- Hauler movement that faces travel direction
- Harvest nodes for cells and metals
- Stockpile return
- Wall repair

**Done when:** Missions 3 and 4 can be completed.

---

## Stage 5. Model Hall, yard, and ridge defense

**Goal:** The teaching campaign works in Unreal.

**Work:**

- Model Hall and Sentry
- Yard production for Bastion UGV and Gate tank
- Turret fire
- Hold fire / authorize fire
- Mission 7 assault

**Done when:** Missions 5, 6, and 7 can be completed.

---

## Stage 6. Warden skirmish

**Goal:** The first Unreal slice can be won and lost.

**Work:**

- Two-seat map with river or canal flavor if cheap
- Computer opponent that harvests, walls, and attacks
- Win when every enemy unit and the enemy seat are gone
- Lose when the player seat falls

**Done when:** A Warden versus computer match can be played to a win and a loss.

This is the first Unreal slice. Stop here and play it before adding factions.

---

## Stage 7. Cores, grades, and the three factions

**Goal:** Skirmish matches the current browser faction slice.

**Work:**

- Model cores, datacenter, fiber, Grades 1 to 3
- Deepcut sheet walls, crawler, demolition rig, drill, tunnel
- Signal Compact glass walls, hover drone, rail platform, starting datacenter
- Distinct meshes and materials for each faction

**Done when:** Each faction can start a skirmish and be recognized from silhouette and doctrine.

---

## Stage 8. Seats, teams, and the larger map

**Goal:** Launch skirmish shape.

**Work:**

- 2 to 4 seats
- Local human commanders and seat switching
- 2v2, shared fiber, relay convoys
- Map growth toward 256 × 256 with bridges, canals, and mountains

**Done when:** A 2v2 match can run, a convoy can pay both allies, and a Deepcut tunnel can open.

---

## Stage 9. Premium pass

**Goal:** The game looks and feels like a 2026 release candidate.

**Work:**

- Final faction art, lighting, water, mountains, combat FX
- Command UI polish
- Audio
- Performance on the RTX 3080 at the target camera zoom
- Packaged Windows build

**Done when:** A new player can install the packaged build, finish the teaching missions, and play a skirmish without the editor.

---

## Later, after launch shape

- Dead zones and EMP
- Fourth harvest-and-convoy faction
- Online multiplayer
- Larger than four-seat matches
- Longer campaign missions: contested bridge, Deepcut dig, model theft, night assault

---

## Working rule

Do not start Stage 7 art for three factions while Stage 2 walls still show gaps. The Unreal rebuild earns the premium look by making one Warden fort solid first.
