# HOLDFAST migration map

This map says what the Unreal build keeps from the browser slice, what it rebuilds, and what it leaves behind.

The browser game lives in the repository root: `index.html`, `game.js`, `styles.css`, and `assets/`. Those files stay until the Unreal slice can carry the same rules.

---

## Keep as design

These are rules and content. Unreal reimplements them.

| Browser source | Unreal home |
| --- | --- |
| Mission list and unlock order | `DT_Missions` and campaign flow |
| Building costs, HP, and footprints | `DT_Buildings` |
| Unit HP, speed, range, damage, cost | `DT_Units` |
| Faction doctrine and modifiers | `DT_Factions` |
| Tech grades and Signal discount | `DT_TechGrades` |
| Win and lose checks | C++ match rules |
| Gate open / sealed | C++ gate state plus gate actor |
| Fire held / authorized | C++ fire authorization |
| Harvest loop | Hauler orders and stockpile actors |
| Teaching mission complete checks | Mission objectives |
| Skirmish setup: faction, seats, teams, human seats | Skirmish setup UI, after the first slice |

Current browser map size is 48 × 48. That is a slice map. The launch target remains about 256 × 256.

---

## Rebuild in Unreal

These browser systems exist, and Unreal replaces the implementation.

| Browser implementation | Unreal replacement |
| --- | --- |
| Canvas 2D renderer | 3D scene, camera, lights, meshes |
| PNG sprites and four-direction unit art | Skeletal or static meshes that rotate in world space |
| Sheared wall sprites | Modular wall, corner, post, and gate meshes on the grid |
| Cached terrain canvas | Landscape or terrain meshes, water, bridges, mountains |
| HTML sidebar | UMG command UI and radar |
| `localStorage` mission unlocks | Save game slot |
| A* on a 2D tile array | Grid navigation that still respects walls, gates, water, and mountains |
| Computer opponent in `game.js` | C++ or Behavior AI that harvests, walls, and attacks |

The browser pathfinder currently steps only on cardinal tiles so sprite headings match travel. Unreal units can turn through real angles. Grid occupancy and gate blocking stay.

---

## Use as reference, then retire

These files help the Unreal art pass. They are not Unreal game assets.

- Browser `assets/*.png` sprites
- Concept and production boards in the project media folder
- Browser screenshots of missions, factions, rivers, and combat

A sprite can guide silhouette and palette. The playable Unreal unit is a mesh.

---

## Leave in the browser slice only

- `python3 -m http.server` play flow
- Canvas camera stored as `state.cam`
- Hostile red tint applied to sprite pixels
- Cache-busting query strings on `game.js` and PNG files

---

## Current browser numbers to copy first

Skirmish start stockpile: 48 cells, 44 metals, 8 cores.  
Mission start stockpile: 60 cells, 56 metals, except Mission 4, which starts at 8 and 8.  
Player seat in the browser skirmish starts at tile 3, 34. Enemy seat starts at tile 35, 3.

Copy these into Unreal data tables, then retune after the first fort is playable.

---

## Suggested Unreal folders

```
Holdfast.uproject
Config/
Source/Holdfast/
Content/Data/
Content/Maps/
Content/Factions/Wardens/
Content/Factions/Deepcut/
Content/Factions/Signal/
Content/Terrain/
Content/UI/
Content/FX/
RawContent/
docs/
```

`RawContent/` holds FBX, textures, and concept boards before import. `Content/` holds imported Unreal assets.

---

## Cutover rule

The browser slice remains the rules authority until Unreal can complete Missions 1 to 7 and a two-seat Warden skirmish. After that, new rules land in Unreal first, and the browser slice is frozen except for critical fixes.
