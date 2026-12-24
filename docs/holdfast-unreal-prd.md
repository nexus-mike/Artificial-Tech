# HOLDFAST Unreal PRD

**Product:** HOLDFAST  
**Engine:** Unreal Engine 5.9  
**Status:** Planning. The browser slice remains the playable spec.  
**Tagline:** The machines do the work. You keep the seat.

This PRD locks the Unreal version of HOLDFAST. The fantasy, factions, harvest, gates, and win conditions stay the same as `2060-strategy-concept.md`. Unreal replaces the canvas renderer, sprite sheets, and browser UI with a 3D battlefield that can look like a 2026 game.

---

## 1. Why Unreal

The browser slice proved the rules: place a seat, raise walls, hold a gate, harvest, train, and win a skirmish. It also showed the limit of 2D sprites. Walls need to join as real fort pieces. Vehicles need to face the way they travel. Ground, water, and mountains need depth and light.

Unreal is the production path for that look. Development happens on a local PC with an RTX 3080, 32 GB RAM, and an Intel 10900K. That machine meets Epic’s Unreal Editor recommendation and can run Lumen and Nanite.

The current cloud workspace has no Unreal install and no dedicated GPU. It can write these documents and keep the browser spec. It cannot host the Unreal editor.

---

## 2. Player fantasy

In 2060, AI runs yards, trucks, sensors, and most of the fighting. The player is the human in the command seat. They decide what ground to hold, who may pass a gate, and when force is allowed.

The player places the plan, marks harvest, opens or seals the gate, and authorizes fire. Machines haul, build, repair, and fight under those orders.

A screenshot succeeds when it reads as a human seat holding a machine-built fort in 2060. A screenshot fails when it reads as Red Alert with a filter.

---

## 3. Locked design decisions

These decisions are now set for the Unreal build.

| Decision | Lock |
| --- | --- |
| Camera | Fixed isometric-style 3D camera. Orthographic. Yaw 45°. Pitch about 35° so wall height and gate openings read. Pan and zoom. No free orbit in the first slice. |
| Scale | One map tile is one wall bay and about one vehicle length. In Unreal, one tile is 400 cm. |
| First faction | Holdfast Wardens. Teaching missions use Wardens only. |
| Launch factions | Holdfast Wardens, Deepcut, Signal Compact. |
| Human role | AI executes. The player intervenes. |
| Campaign | Solo teaching missions, then skirmish. |
| Skirmish win | Destroy every enemy unit and every enemy command seat. |
| Harvest | Power cells, rare metals, model cores. AI haulers carry them home. |
| Tech | Grade 1 Model Hall, Grade 2 datacenter, Grade 3 fiber. Grade stays visible on the map. |
| Map target | About 256 × 256 tiles for 1 to 4 commanders, with rivers, canals, bridges, and mountains. |
| Tunnels | Deepcut only. |
| Team play | Up to four seats, free-for-all or 2v2. Shared fiber and relay convoys. |
| Browser slice | Keep it playable as the rules spec until Unreal matches it. |
| Online services | Later. Local computer opponents and local human seats come first. |
| Fourth faction | Later. Not designed now. |
| Dead zones | Later. Medium jamming remains the concept default. |

The concept recommended classic isometric readability. Unreal keeps that scan and uses real wall height, so the camera sits a little lower than a flat sprite view.

---

## 4. First Unreal slice

The first Unreal slice is done when a player can open the project on the local PC and finish this loop:

1. Start Mission 1 and place a command seat and a power mast.
2. Raise connected Warden walls and one gate.
3. Open and seal that gate.
4. Send haulers to harvest.
5. Repair a cracked wall.
6. Raise a Model Hall and train a Sentry.
7. Train a Bastion UGV and a Gate tank.
8. Hold the ridge against a small assault.
9. Start a two-seat Warden skirmish against the computer and win by destroying every enemy unit and the enemy seat.

The first slice uses a smaller map than 256 × 256 if that keeps the fort readable. The later launch map still grows to about 256 × 256.

Deepcut, Signal Compact, tunnels, 2v2, relay convoys, and local human seats are out of the first slice. They stay in the full Unreal roadmap.

---

## 5. Core loop

1. Survey the ground.
2. Raise the holdfast: seat, power, wall, gate.
3. Harvest cells, metals, and cores.
4. Train models and raise tech grade.
5. Expand defenses and production.
6. In team play, share fiber and run a relay convoy.
7. Scout, hold crossings, and strike.
8. Win by breaking every enemy seat and army.

Building comes first. Harvest, tech, and combat test whether the building was smart.

---

## 6. Missions

Campaign stays solo. Each early mission adds one building idea.

| ID | Name | Complete when |
| --- | --- | --- |
| 1 | First Seat | A command seat and a power mast are placed. |
| 2 | The First Wall | At least four walls and one gate stand. |
| 3 | Haulers and Repair | Every player wall is at full health. |
| 4 | The First Harvest | Haulers have brought home at least 16 cells and 16 metals. |
| 5 | The Model Hall | A Model Hall stands and a Sentry is trained. |
| 6 | The Yard | At least one UGV and one line vehicle have been trained. |
| 7 | Hold the Ridge | The assault has spawned, no enemy units remain, and the seat still stands. |
| 8 | Skirmish | Every enemy unit and enemy command seat are gone. |

Mission unlocks stay in order. Skirmish unlocks after Hold the Ridge.

---

## 7. Buildings and units

Starting slice numbers come from the browser game. Unreal data tables own these values so balance can change without a code rewrite.

### Buildings

| Building | Size | HP | Cells | Metals | Cores |
| --- | --- | --- | --- | --- | --- |
| Command seat | 2 × 2 | 640 | 20 | 16 | 0 |
| Power mast | 1 × 1 | 160 | 12 | 6 | 0 |
| Model Hall | 2 × 2 | 220 | 16 | 12 | 0 |
| Cell Bank | 1 × 1 | 180 | 8 | 8 | 0 |
| Metal Yard | 1 × 1 | 180 | 8 | 8 | 0 |
| Core Vault | 1 × 1 | 180 | 8 | 8 | 0 |
| Datacenter | 2 × 2 | 240 | 8 | 12 | 10 |
| Fiber spine | 1 × 1 | 160 | 6 | 14 | 16 |
| Yard | 2 × 2 | 200 | 14 | 14 | 0 |
| Wall | 1 × 1 | faction | 0 | faction | 0 |
| Gate | 1 × 1 | faction | 10 | faction | 0 |
| Turret | 1 × 1 | 120 | 8 | 10 | 0 |

### Faction wall and gate values

| Faction | Wall HP | Gate HP | Wall metals | Gate metals |
| --- | --- | --- | --- | --- |
| Holdfast Wardens | 210 | 260 | 10 | 14 |
| Deepcut | 78 | 108 | 5 | 8 |
| Signal Compact | 88 | 118 | 6 | 9 |

### Units

| Unit | HP | Speed | Range | Damage | Cells | Metals |
| --- | --- | --- | --- | --- | --- | --- |
| Hauler | 70 | 2.4 | 0 | 0 | 10 | 6 |
| Light UGV | 110 | 3.1 | 3.4 | 14 | 12 | 10 |
| Line vehicle | 190 | 2.3 | 4.2 | 24 | 18 | 16 |
| Relay convoy | 80 | 1.5 | 0 | 0 | 0 | 0 |

Warden combat units use HP × 1.28, speed × 0.82, and damage × 1.12. Warden names: Bastion UGV, Gate tank, Ceramic wall.

A sealed gate blocks movement. An open gate lets friendly units through. Fire can be held or authorized.

---

## 8. Factions

Players must tell factions apart by silhouette, materials, and doctrine.

- **Holdfast Wardens.** Thick ceramic walls, heavy amber gates, slow strong defense. Teaching faction. Cannot drill.
- **Deepcut.** Thin sheet walls, dusty industrial yards, bore rigs, mountain tunnels. Faster crawlers.
- **Signal Compact.** Pale glass walls, cyan compute halls, cheaper tech, sharper models. Starts with a datacenter and Sentry in the current skirmish slice.

Signal Compact tech discount in the browser slice is 4 cores, with a minimum of 4. Grade bonus is +0.12.

---

## 9. Presentation

The Unreal battlefield uses 3D meshes, materials, and light.

- Modular wall pieces snap to the grid and join at corners and gates.
- Vehicles turn in real space and face their travel direction.
- Ground is continuous terrain, with water in rivers and canals.
- Bridges and canal locks are contested crossings.
- Mountains are landforms. Deepcut tunnels cut through them later.
- Command UI is clean glass: stockpiles, tech grade, gate state, radar, Build / Produce / Command.
- Cyan marks model and fiber systems. Amber marks human control and allied convoys. Red marks hostile contact.

Placeholder meshes are allowed in the first editor bring-up. The first slice is not done while walls still look like disconnected props.

---

## 10. Technical approach

- Unreal Engine 5.9, C++ project named `Holdfast`.
- C++ owns match rules: seats, grid, pathing, harvest, combat, gates, win checks.
- Data tables own faction, building, unit, mission, and tech numbers.
- UMG owns the command UI.
- Blueprints may assemble presentation, cameras, and simple actor wiring.
- One File Per Actor is on, so maps stay reviewable in Git.
- Git LFS stores `.uasset`, `.umap`, meshes, and textures.
- Unreal MCP is experimental and local-only. It may help place and inspect editor content. It does not replace playtesting.

Pathing uses the tile grid. Units move in world space and rotate to their velocity. Walls and closed gates occupy tiles.

---

## 11. Out of scope for the first Unreal slice

- Deepcut and Signal Compact gameplay
- Mountain drilling
- 2v2, shared fiber, and relay convoys
- Local human seat switching
- Online multiplayer
- The fourth harvest-and-convoy faction
- Dead zones and EMP
- A full 256 × 256 art pass
- Shipping a public store build

---

## 12. Success criteria

The Unreal migration is on track when:

1. The local PC opens `Holdfast.uproject` in Unreal Engine 5.9.
2. A Warden fort shows connected walls and a gate that opens and seals.
3. A hauler drives through an open gate, faces its path, and brings harvest home.
4. Missions 1 to 7 can be completed.
5. A two-seat Warden skirmish can be won and lost.
6. The browser slice still opens, so rules can be compared.

The Unreal game is ready to replace the browser slice as the main build when those checks pass and the fort reads as 2060 hardware under dusk light.
