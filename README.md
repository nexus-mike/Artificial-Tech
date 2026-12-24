# HOLDFAST

A browser real-time strategy game set in 2060. You hold a **Holdfast Wardens** seat: thick walls, a heavy gate, harvest, and a few machines.

The Unreal Engine rebuild is planned in [`docs/holdfast-unreal-index.md`](docs/holdfast-unreal-index.md). The browser slice stays the playable spec until that Unreal slice can carry the same missions and skirmish.

Campaign missions teach building first. Skirmish unlocks after Hold the Ridge. Skirmish supports Holdfast Wardens, Deepcut, and Signal Compact, 2 to 4 seats, free-for-all or 2v2, model cores, and tech grades 1 to 3. Extra seats can be computer or local human commanders. Switch human seats with the command buttons or keys 1 to 4. The fourth harvest-and-convoy faction is still later.

Factions play differently in skirmish:

- **Holdfast Wardens:** thick ceramic walls, a heavy gate, extra turrets, slower gate tanks.
- **Deepcut:** cheap sheet walls, an extra hauler, no starting turret, and mountain drilling.
- **Signal Compact:** fragile glass walls, a starting datacenter and Sentry model, cheaper tech, faster rail platforms.

## Play locally

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000).

## How to play

Start from the mission menu. Missions unlock in order:

1. First Seat
2. The First Wall
3. Haulers and Repair
4. The First Harvest
5. The Model Hall
6. The Yard
7. Hold the Ridge
8. Skirmish

- **Select** a unit or building with left click. Use **Select army** to order every fighting unit at once.
- **Move / attack**: select a fighting unit, then left-click ground or an enemy.
- **Harvest**: select a hauler, then click a power-cell cache or metal scrap. Haulers also auto-harvest if left idle.
- **Build**: choose Wall or Turret, then click a free tile near your base.
- **Train**: use Hauler, Light UGV, or Line vehicle. Units leave the yard.
- **Gate**: click the amber gate, or use Seal / Open gate. A sealed gate blocks the enemy. An open gate lets your haulers out.
- **Fire**: Hold fire / Authorize fire.
- **Camera**: WASD, arrow keys, or drag with the middle mouse / right-drag.
- **Win**: destroy every enemy unit and the enemy command seat.
- **Lose**: your command seat falls.

Power cells, rare metals, and model cores pay for walls, turrets, units, and tech. Grade 1 is the Model Hall GPU racks. A datacenter raises Grade 2. A fiber spine raises Grade 3. Higher grades make fire sharper.
