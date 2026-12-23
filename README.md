# HOLDFAST — first playable slice

A browser real-time strategy slice set in 2060. You hold a **Holdfast Wardens** seat: thick walls, a heavy gate, harvest, and a few machines. A computer opponent holds the other seat.

This is the first slice only. Deepcut, Signal Compact, tunnels, team convoys, and four-player matches are not in this build.

## Play locally

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000).

## How to play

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

Power cells and rare metals pay for walls, turrets, and units. The Model Hall shows Grade 1 GPU racks.
