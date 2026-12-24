# HOLDFAST Unreal playtest checks

Run these in Play In Editor on the local PC. A stage is done only when its checks pass.

Compare with the browser slice when a rule is unclear.

---

## Stage 1. Editor bring-up

- `Holdfast.uproject` opens in Unreal Engine 5.9
- The C++ project compiles
- Play In Editor starts
- The RTX 3080 is the active GPU

## Stage 2. Camera and fort

- Camera yaw stays near 45° and pitch stays near 35°
- Pan and zoom work
- Warden walls join at corners
- Wall bays meet the gate with no gap
- The fort reads as one structure from play zoom

## Stage 3. Missions 1 and 2

- Mission 1 completes after a seat and a mast are placed
- Mission 2 completes after four walls and one gate stand
- The gate opens and seals
- A unit can pass an open gate and is blocked by a sealed gate

## Stage 4. Missions 3 and 4

- A cracked wall can be repaired to full health
- Haulers harvest cells and metals
- Haulers face the direction they travel
- Mission 4 completes at 16 harvested cells and 16 harvested metals

## Stage 5. Missions 5 to 7

- Model Hall can be raised and a Sentry trained
- Yard can train one UGV and one line vehicle
- Fire can be held and authorized
- Mission 7 assault spawns, and the mission completes if the seat survives and enemy units are gone

## Stage 6. Warden skirmish

- Two-seat Warden versus computer starts
- The computer harvests, builds, and attacks
- The match is won when every enemy unit and the enemy seat are gone
- The match is lost when the player seat falls

## Stage 7. Factions

- Deepcut, Wardens, and Signal Compact start with distinct walls and units
- Deepcut can drill a tunnel
- Signal Compact can reach Grade 2 and Grade 3
- Tech grade is readable on the map

## Stage 8. Teams and map

- A local human can take a second seat
- 2v2 allies can share fiber
- A relay convoy pays both allied seats and can be destroyed
- Bridges and mountains matter to pathing

## Stage 9. Packaged build

- A Windows package launches without the editor
- Teaching missions and skirmish both run
- The RTX 3080 holds a smooth play camera on the skirmish map
