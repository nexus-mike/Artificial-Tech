(() => {
  const MAP_W = 48;
  const MAP_H = 48;
  const TILE_W = 54;
  const TILE_H = 28;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const BUILD = {
    seat: { name: "Command seat", hp: 640, w: 2, h: 2, color: "#c9843a", cells: 20, metals: 16 },
    mast: { name: "Power mast", hp: 160, w: 1, h: 1, color: "#b08958", cells: 12, metals: 6 },
    hall: { name: "Model Hall", hp: 220, w: 2, h: 2, color: "#3aa8b0", cells: 16, metals: 12 },
    bank: { name: "Cell Bank", hp: 180, w: 1, h: 1, color: "#d2b15a", cells: 8, metals: 8 },
    yardmetal: { name: "Metal Yard", hp: 180, w: 1, h: 1, color: "#b9a48a", cells: 8, metals: 8 },
    vault: { name: "Core Vault", hp: 180, w: 1, h: 1, color: "#6aa7c9", cells: 8, metals: 8 },
    datacenter: { name: "Datacenter", hp: 240, w: 2, h: 2, color: "#2f8f98", cells: 8, metals: 12, cores: 10 },
    fiber: { name: "Fiber spine", hp: 160, w: 1, h: 1, color: "#4fd2d8", cells: 6, metals: 14, cores: 16 },
    yard: { name: "Yard", hp: 200, w: 2, h: 2, color: "#8d7a62", cells: 14, metals: 14 },
    wall: { name: "Wall", hp: 140, w: 1, h: 1, color: "#8b8680", cells: 0, metals: 8 },
    gate: { name: "Gate", hp: 180, w: 1, h: 1, color: "#d0923e", cells: 10, metals: 12 },
    turret: { name: "Turret", hp: 120, w: 1, h: 1, color: "#6f7d86", cells: 8, metals: 10 },
  };

  const MISSIONS = [
    { id: 1, name: "First Seat", brief: "Place the command seat and a power mast. The holdfast lives only while the seat is occupied and powered." },
    { id: 2, name: "The First Wall", brief: "Raise a short wall and one gate. A gate is a door you control." },
    { id: 3, name: "Haulers and Repair", brief: "Select the cracked wall and repair it. You mark what matters. The machines do the work." },
    { id: 4, name: "The First Harvest", brief: "Send haulers to a power-cell cache and a metal scrap. Walls, units, and models all cost stockpile." },
    { id: 5, name: "The Model Hall", brief: "Raise the Model Hall and train a Sentry model. Models are part of the base." },
    { id: 6, name: "The Yard", brief: "Bring up production. Train a light UGV and a line vehicle." },
    { id: 7, name: "Hold the Ridge", brief: "A small assault is coming. Use walls, the gate, harvest, and authorized fire together." },
    { id: 8, name: "Skirmish", brief: "Endless match versus the computer. Destroy every enemy unit and the enemy seat." },
  ];

  const UNIT = {
    hauler: { name: "Hauler", hp: 70, speed: 2.4, range: 0, dmg: 0, costCells: 10, costMetals: 6 },
    ugv: { name: "Light UGV", hp: 110, speed: 3.1, range: 3.4, dmg: 14, costCells: 12, costMetals: 10 },
    line: { name: "Line vehicle", hp: 190, speed: 2.3, range: 4.2, dmg: 24, costCells: 18, costMetals: 16 },
    convoy: { name: "Relay convoy", hp: 80, speed: 1.5, range: 0, dmg: 0, costCells: 0, costMetals: 0 },
  };

  const FACTION = {
    wardens: {
      name: "Holdfast Wardens",
      doctrine: "Thick walls, heavy gates, slow strong defense.",
      wallHp: 210,
      gateHp: 260,
      wallMetals: 10,
      gateMetals: 14,
      unitHp: 1.28,
      unitSpeed: 0.82,
      unitDmg: 1.12,
      turretDmg: 1.25,
      techDiscount: 0,
      gradeBonus: 0,
      ugvName: "Bastion UGV",
      lineName: "Gate tank",
      wallName: "Ceramic wall",
    },
    deepcut: {
      name: "Deepcut",
      doctrine: "Thin industrial walls, bore rigs, tunnels, and faster crawlers.",
      wallHp: 78,
      gateHp: 108,
      wallMetals: 5,
      gateMetals: 8,
      unitHp: 0.92,
      unitSpeed: 1.18,
      unitDmg: 1,
      turretDmg: 0.95,
      techDiscount: 0,
      gradeBonus: 0,
      ugvName: "Crawler",
      lineName: "Demolition rig",
      wallName: "Sheet wall",
    },
    signal: {
      name: "Signal Compact",
      doctrine: "Fragile glass walls, faster tech, sharper models.",
      wallHp: 88,
      gateHp: 118,
      wallMetals: 6,
      gateMetals: 9,
      unitHp: 0.84,
      unitSpeed: 1.22,
      unitDmg: 0.92,
      turretDmg: 0.88,
      techDiscount: 4,
      gradeBonus: 0.12,
      ugvName: "Hover drone",
      lineName: "Rail platform",
      wallName: "Glass wall",
    },
  };

  const keys = new Set();
  let nextId = 1;
  let state = null;
  let lastTs = 0;
  let dragging = false;
  let dragStart = null;
  let mouse = { x: 0, y: 0 };
  const sprites = {};
  const hostileSprites = {};
  const SPRITE_FILES = [
    "mast", "seat-shared", "wall-shared", "hall-shared", "yard-shared", "datacenter-shared",
    "bank", "yardmetal", "vault", "turret-shared", "fiber-shared",
    "unit-line-shared", "unit-ugv-shared", "unit-hauler-shared", "unit-drone-shared",
    "wardens-gate", "wardens-seat", "wardens-wall", "wardens-hall", "wardens-ugv",
    "wardens-line", "wardens-hauler", "wardens-turret",
    "deepcut-hall", "deepcut-gate", "deepcut-yard", "deepcut-seat", "deepcut-wall",
    "deepcut-ugv", "deepcut-line", "deepcut-hauler", "deepcut-bore", "deepcut-tunnel",
    "signal-seat", "signal-hall", "signal-wall", "signal-datacenter", "signal-yard",
    "signal-mast", "signal-fiber", "signal-line", "signal-ugv", "signal-hauler",
    "tile-dirt", "tile-ground", "tile-water", "tile-canal", "tile-mountain",
    "tile-dirt-fill", "tile-water-fill",
    "bridge", "tunnel", "lock", "node-cell", "node-core", "node-metal", "node-scrap",
    "fx-beam", "fx-tracer-blue", "fx-tracer-red", "fx-muzzle", "fx-blast", "fx-smoke",
    "fx-dust", "fx-ring", "fx-spark", "fx-flash", "fx-bore-dust",
  ];

  function tintHostile(image) {
    const canvasTint = document.createElement("canvas");
    canvasTint.width = image.width;
    canvasTint.height = image.height;
    const tintCtx = canvasTint.getContext("2d");
    tintCtx.drawImage(image, 0, 0);
    tintCtx.globalCompositeOperation = "source-atop";
    tintCtx.fillStyle = "rgba(196, 64, 52, 0.34)";
    tintCtx.fillRect(0, 0, canvasTint.width, canvasTint.height);
    return canvasTint;
  }

  function loadSprites() {
    SPRITE_FILES.forEach((name) => {
      const image = new Image();
      image.onload = () => {
        sprites[name] = image;
        hostileSprites[name] = tintHostile(image);
      };
      image.src = `assets/${name}.png`;
    });
  }

  function spriteFor(name, hostile) {
    if (hostile && hostileSprites[name]) return hostileSprites[name];
    return sprites[name] || null;
  }

  function uid() {
    nextId += 1;
    return nextId;
  }

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function tileCenter(tx, ty) {
    return { x: tx + 0.5, y: ty + 0.5 };
  }

  function isoToScreen(x, y) {
    return {
      x: (x - y) * (TILE_W / 2) + state.cam.x,
      y: (x + y) * (TILE_H / 2) + state.cam.y,
    };
  }

  function screenToIso(sx, sy) {
    const x = sx - state.cam.x;
    const y = sy - state.cam.y;
    return {
      x: (x / (TILE_W / 2) + y / (TILE_H / 2)) / 2,
      y: (y / (TILE_H / 2) - x / (TILE_W / 2)) / 2,
    };
  }

  function inMap(tx, ty) {
    return tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H;
  }

  function makeMap(full = false) {
    const tiles = [];
    for (let y = 0; y < MAP_H; y += 1) {
      const row = [];
      for (let x = 0; x < MAP_W; x += 1) {
        const riverBand = Math.abs(x - y - 1) <= 1 && x > 14 && x < 34 && y > 14 && y < 34;
        const riverBridge = riverBand && x >= 20 && x <= 25;
        const canalBand = full && (y === 22 || y === 23) && x >= 8 && x <= 40;
        const canalBridge = canalBand && x >= 30 && x <= 32;
        const mountain = full && x >= 28 && x <= 34 && y >= 28 && y <= 34;
        const dirt = (x * 13 + y * 7) % 11 === 0;
        let kind = dirt ? "dirt" : "ground";
        let walk = true;
        if (mountain) {
          kind = "mountain";
          walk = false;
        } else if (riverBridge || canalBridge) {
          kind = "bridge";
          walk = true;
        } else if (riverBand) {
          kind = "river";
          walk = false;
        } else if (canalBand) {
          kind = "canal";
          walk = false;
        }
        row.push({ kind, walk });
      }
      tiles.push(row);
    }
    return tiles;
  }

  function teamOf(owner) {
    if (!state.teams) return owner;
    if (owner === "player" || owner === "ally") return "team-a";
    return "team-b";
  }

  function isHostile(a, b) {
    return teamOf(a) !== teamOf(b);
  }

  function hostileOwners() {
    return (state.seats || ["enemy"]).filter((owner) => isHostile("player", owner));
  }

  function occupy(building) {
    const spec = BUILD[building.type];
    for (let y = building.ty; y < building.ty + spec.h; y += 1) {
      for (let x = building.tx; x < building.tx + spec.w; x += 1) {
        if (inMap(x, y)) state.occ[y][x] = building.id;
      }
    }
  }

  function clearOccupy(building) {
    const spec = BUILD[building.type];
    for (let y = building.ty; y < building.ty + spec.h; y += 1) {
      for (let x = building.tx; x < building.tx + spec.w; x += 1) {
        if (inMap(x, y) && state.occ[y][x] === building.id) state.occ[y][x] = 0;
      }
    }
  }

  function factionOf(owner) {
    return ownerState(owner).faction || state.faction || "wardens";
  }

  function factionSpec(owner) {
    return FACTION[factionOf(owner)] || FACTION.wardens;
  }

  function addBuilding(owner, type, tx, ty) {
    const spec = BUILD[type];
    const faction = factionSpec(owner);
    let hp = spec.hp;
    if (type === "wall") hp = faction.wallHp;
    if (type === "gate") hp = faction.gateHp;
    const building = {
      id: uid(),
      owner,
      type,
      tx,
      ty,
      hp,
      maxHp: hp,
      cooldown: 0,
    };
    state.buildings.push(building);
    occupy(building);
    return building;
  }

  function addUnit(owner, type, x, y) {
    const spec = UNIT[type];
    const faction = factionSpec(owner);
    const combat = type === "ugv" || type === "line";
    const hp = Math.round(spec.hp * (combat ? faction.unitHp : type === "hauler" && factionOf(owner) === "deepcut" ? 1.1 : 1));
    const unit = {
      id: uid(),
      owner,
      type,
      x,
      y,
      hp,
      maxHp: hp,
      speed: spec.speed * (combat || type === "hauler" ? faction.unitSpeed : 1),
      dmg: spec.dmg * (combat ? faction.unitDmg : 1),
      range: spec.range,
      path: [],
      order: "idle",
      targetId: 0,
      harvestId: 0,
      cargo: 0,
      cargoKind: "",
      cooldown: 0,
    };
    state.units.push(unit);
    return unit;
  }

  function addNode(kind, tx, ty, amount) {
    state.nodes.push({
      id: uid(),
      kind,
      tx,
      ty,
      amount,
      max: amount,
    });
  }

  function placeFort(owner, ox, oy, gateSide) {
    const size = 10;
    addBuilding(owner, "seat", ox + 2, oy + 3);
    addBuilding(owner, "hall", ox + 6, oy + 2);
    addBuilding(owner, "yard", ox + 2, oy + 6);
    addBuilding(owner, "bank", ox + 6, oy + 6);
    addBuilding(owner, "yardmetal", ox + 7, oy + 6);
    addBuilding(owner, "vault", ox + 5, oy + 6);
    addBuilding(owner, "mast", ox + 2, oy + 2);
    const faction = ownerState(owner).faction || "wardens";
    if (faction !== "deepcut") addBuilding(owner, "turret", ox + 7, oy + 4);
    if (faction === "wardens") addBuilding(owner, "turret", ox + 1, oy + 4);

    for (let i = 0; i < size; i += 1) {
      for (const [tx, ty] of [
        [ox + i, oy],
        [ox + i, oy + size - 1],
        [ox, oy + i],
        [ox + size - 1, oy + i],
      ]) {
        const exists = state.buildings.some((b) => b.tx === tx && b.ty === ty);
        if (!exists) addBuilding(owner, "wall", tx, ty);
      }
    }

    const gatePos = gateSide === "north"
      ? { tx: ox + 4, ty: oy }
      : { tx: ox + 4, ty: oy + size - 1 };
    const wall = state.buildings.find((b) => b.tx === gatePos.tx && b.ty === gatePos.ty && b.type === "wall");
    if (wall) {
      clearOccupy(wall);
      state.buildings = state.buildings.filter((b) => b.id !== wall.id);
    }
    addBuilding(owner, "gate", gatePos.tx, gatePos.ty);

    addUnit(owner, "hauler", ox + 4.4, oy + 5.4);
    addUnit(owner, "hauler", ox + 3.6, oy + 5.6);
    addUnit(owner, "hauler", ox + 4.8, oy + 4.6);
    if (faction === "deepcut") addUnit(owner, "hauler", ox + 3.2, oy + 4.8);
    const ugv = addUnit(owner, "ugv", ox + 5.3, oy + 5.2);
    const line = addUnit(owner, "line", ox + 4.5, oy + 7.3);
    ugv.order = "hold";
    line.order = "hold";
    if (owner === "player") {
      const line2 = addUnit(owner, "line", ox + 5.5, oy + 7.4);
      line2.order = "hold";
    }
  }

  function blankState(message) {
    nextId = 1;
    state = {
      tiles: makeMap(),
      occ: Array.from({ length: MAP_H }, () => Array(MAP_W).fill(0)),
      buildings: [],
      units: [],
      nodes: [],
      shots: [],
      cam: { x: 640, y: 80 },
      selected: [],
      buildMode: "",
      player: { cells: 48, metals: 44, cores: 8, gateOpen: true, fire: true, sentry: false, harvestedCells: 0, harvestedMetals: 0, harvestedCores: 0, faction: "wardens" },
      enemy: { cells: 28, metals: 22, cores: 6, gateOpen: true, fire: true, think: 0, wave: 0, faction: "wardens" },
      bags: {},
      seats: ["enemy"],
      teams: false,
      faction: "wardens",
      drill: null,
      convoy: null,
      humans: ["player"],
      control: "player",
      seatOrder: ["player"],
      shareFiber: false,
      time: 0,
      over: "",
      mode: "skirmish",
      missionId: 0,
      assaultSpawned: false,
      trained: { ugv: 0, line: 0 },
      allowed: ["wall", "turret", "hauler", "ugv", "line", "gatebtn", "fire", "army", "repair", "sentry"],
      message,
    };
  }

  function focusOn(tx, ty) {
    const p = isoToScreen(tx, ty);
    state.cam.x += 520 - p.x;
    state.cam.y += 380 - p.y;
  }

  function newGame() {
    startSkirmish();
  }

  function startSkirmish(setup = {}) {
    blankState("Raise the holdfast. Harvest, hold the gate, then break the enemy seat.");
    state.mode = "skirmish";
    state.missionId = 8;
    state.tiles = makeMap(true);
    state.occ = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(0));
    state.faction = setup.faction || "wardens";
    state.player.faction = state.faction;
    const seats = Number(setup.seats || 2);
    state.teams = setup.teams === "2v2" && seats === 4;
    state.seats = [];
    state.humans = ["player"];
    state.control = "player";
    state.seatOrder = [];
    const humanFlags = [true, setup.seat2 === "human", setup.seat3 === "human", setup.seat4 === "human"];
    const spots = [
      ["player", 3, 34, "north"],
      ["enemy", 35, 3, "south"],
      ["enemy2", 35, 34, "north"],
      [state.teams ? "ally" : "enemy3", 3, 3, "south"],
    ];
    for (let i = 0; i < seats; i += 1) {
      const [owner, ox, oy, gate] = spots[i];
      state.seatOrder.push(owner);
      if (owner !== "player") state.seats.push(owner);
      if (humanFlags[i] && owner !== "player") state.humans.push(owner);
      const bag = ownerState(owner);
      bag.faction = owner === "player" ? state.faction : (i === 2 ? "deepcut" : i === 3 ? "signal" : "wardens");
      bag.sentry = false;
      placeFort(owner, ox, oy, gate);
      if (bag.faction === "signal") {
        addBuilding(owner, "datacenter", ox + 5, oy + 4);
        bag.sentry = true;
      }
    }
    if (state.enemy) state.bags.enemy = state.enemy;

    addNode("cells", 16, 30, 48);
    addNode("metals", 18, 28, 48);
    addNode("cells", 24, 18, 56);
    addNode("metals", 26, 16, 56);
    addNode("cells", 30, 12, 48);
    addNode("metals", 22, 10, 48);
    addNode("cells", 10, 16, 40);
    addNode("metals", 36, 24, 40);
    addNode("cores", 20, 26, 36);
    addNode("cores", 27, 20, 36);

    const seat = state.buildings.find((b) => b.owner === "player" && b.type === "seat");
    focusOn(seat.tx + 1, seat.ty + 1);
    const haulers = state.units.filter((u) => u.type === "hauler");
    haulers.forEach((hauler, index) => {
      const prefer = index % 3 === 0 ? "cells" : index % 3 === 1 ? "metals" : "cores";
      const node = nearestNode(hauler, prefer) || nearestNode(hauler);
      if (node) issueHarvest(hauler, node);
    });
    hideOverlays();
    syncHud();
  }

  function unlockedMission() {
    return Number(localStorage.getItem("holdfast-unlocked") || "1");
  }

  function markMissionDone(id) {
    const next = Math.max(unlockedMission(), id + 1);
    localStorage.setItem("holdfast-unlocked", String(next));
  }

  function hideOverlays() {
    document.getElementById("menu-screen").classList.add("hidden");
    document.getElementById("end-screen").classList.add("hidden");
    document.getElementById("btn-next").classList.add("hidden");
  }

  function showMenu() {
    if (!state) blankState("Choose a mission.");
    state.mode = "menu";
    state.over = "";
    document.getElementById("end-screen").classList.add("hidden");
    document.getElementById("menu-screen").classList.remove("hidden");
    const list = document.getElementById("mission-list");
    const unlocked = unlockedMission();
    list.innerHTML = MISSIONS.map((mission) => {
      const locked = mission.id > unlocked;
      return `<button type="button" data-mission="${mission.id}" ${locked ? "disabled" : ""}>${mission.id}. ${mission.name}${locked ? " · locked" : ""}</button>`;
    }).join("");
    list.querySelectorAll("[data-mission]").forEach((btn) => {
      btn.addEventListener("click", () => startMission(Number(btn.getAttribute("data-mission"))));
    });
    const setup = document.getElementById("skirmish-setup");
    if (setup) setup.classList.toggle("hidden", unlocked < 8);
  }

  function showSkirmishSetup() {
    showMenu();
    if (unlockedMission() < 8) return;
    const setup = document.getElementById("skirmish-setup");
    if (setup) setup.classList.remove("hidden");
  }

  function placeCore(withHall, withYard, withWalls) {
    addBuilding("player", "seat", 7, 23);
    addBuilding("player", "mast", 7, 21);
    addBuilding("player", "bank", 10, 26);
    addBuilding("player", "yardmetal", 11, 26);
    if (withHall) addBuilding("player", "hall", 10, 21);
    if (withYard) addBuilding("player", "yard", 7, 26);
    if (withWalls) {
      for (let i = 0; i < 9; i += 1) {
        addBuilding("player", "wall", 5 + i, 20);
        addBuilding("player", "wall", 5 + i, 30);
        if (i > 0 && i < 8) {
          addBuilding("player", "wall", 5, 20 + i);
          addBuilding("player", "wall", 13, 20 + i);
        }
      }
      const north = state.buildings.find((b) => b.tx === 9 && b.ty === 20 && b.type === "wall");
      if (north) {
        clearOccupy(north);
        state.buildings = state.buildings.filter((b) => b.id !== north.id);
      }
      addBuilding("player", "gate", 9, 20);
    }
    focusOn(9, 25);
  }

  function startMission(id) {
    if (id === 8) {
      showSkirmishSetup();
      return;
    }
    const mission = MISSIONS.find((item) => item.id === id);
    blankState("Follow the objective.");
    state.mode = "mission";
    state.missionId = id;
    state.player.cells = 60;
    state.player.metals = 56;

    if (id === 1) {
      state.allowed = ["seat", "mast"];
      focusOn(10, 24);
    } else if (id === 2) {
      placeCore(false, false, false);
      state.allowed = ["wall", "gate"];
    } else if (id === 3) {
      placeCore(false, false, true);
      const wall = state.buildings.find((b) => b.owner === "player" && b.type === "wall");
      if (wall) wall.hp = 40;
      addUnit("player", "hauler", 9.5, 25.5);
      state.allowed = ["repair"];
    } else if (id === 4) {
      placeCore(false, false, true);
      addUnit("player", "hauler", 9.4, 25.4);
      addUnit("player", "hauler", 10.2, 25.6);
      addNode("cells", 14, 22, 40);
      addNode("metals", 15, 26, 40);
      state.allowed = [];
      state.player.cells = 8;
      state.player.metals = 8;
      const harvestHaulers = state.units.filter((u) => u.type === "hauler");
      harvestHaulers.forEach((hauler, index) => {
        const prefer = index % 3 === 0 ? "cells" : index % 3 === 1 ? "metals" : "cores";
        const node = nearestNode(hauler, prefer) || nearestNode(hauler);
        if (node) issueHarvest(hauler, node);
      });
    } else if (id === 5) {
      placeCore(false, false, true);
      state.allowed = ["hall", "sentry"];
    } else if (id === 6) {
      placeCore(true, true, true);
      state.allowed = ["ugv", "line"];
    } else if (id === 7) {
      placeCore(true, true, true);
      addBuilding("player", "turret", 11, 20);
      addUnit("player", "hauler", 9.4, 25.4);
      const ugv = addUnit("player", "ugv", 9.2, 26.2);
      const line = addUnit("player", "line", 10.2, 26.4);
      ugv.order = "hold";
      line.order = "hold";
      addNode("cells", 14, 22, 40);
      addNode("metals", 15, 26, 40);
      const ridgeHaulers = state.units.filter((u) => u.type === "hauler");
      ridgeHaulers.forEach((hauler, index) => {
        const prefer = index % 3 === 0 ? "cells" : index % 3 === 1 ? "metals" : "cores";
        const node = nearestNode(hauler, prefer) || nearestNode(hauler);
        if (node) issueHarvest(hauler, node);
      });
      state.allowed = ["wall", "turret", "hauler", "ugv", "line", "gatebtn", "fire", "army", "repair"];
    }

    hideOverlays();
    document.getElementById("panel-title").textContent = mission.name;
    document.getElementById("objective-line").textContent = mission.brief;
    syncHud();
  }

  function missionComplete() {
    const id = state.missionId;
    if (id === 1) {
      return state.buildings.some((b) => b.type === "seat") && state.buildings.some((b) => b.type === "mast");
    }
    if (id === 2) {
      return state.buildings.filter((b) => b.type === "wall").length >= 4 && state.buildings.some((b) => b.type === "gate");
    }
    if (id === 3) {
      return state.buildings.filter((b) => b.type === "wall").every((b) => b.hp >= b.maxHp);
    }
    if (id === 4) {
      return state.player.harvestedCells >= 16 && state.player.harvestedMetals >= 16;
    }
    if (id === 5) {
      return state.buildings.some((b) => b.type === "hall") && state.player.sentry;
    }
    if (id === 6) {
      return state.trained.ugv >= 1 && state.trained.line >= 1;
    }
    if (id === 7) {
      return state.assaultSpawned && livingUnits("enemy").length === 0 && state.buildings.some((b) => b.type === "seat");
    }
    return false;
  }

  function spawnAssault() {
    if (state.assaultSpawned || state.time < 8) return;
    state.assaultSpawned = true;
    addUnit("enemy", "ugv", 9.5, 16.5);
    addUnit("enemy", "line", 11.5, 16.2);
    addUnit("enemy", "ugv", 13.2, 17.1);
    const seat = state.buildings.find((b) => b.owner === "player" && b.type === "seat");
    for (const unit of livingUnits("enemy")) issueAttack(unit, seat);
    state.message = "Assault on the ridge. Hold the gate and authorize fire.";
  }

  function checkMission() {
    if (state.mode !== "mission" || state.over) return;
    if (state.missionId === 7) spawnAssault();
    if (!missionComplete()) return;
    state.over = "win";
    markMissionDone(state.missionId);
    const next = MISSIONS.find((item) => item.id === state.missionId + 1);
    showEnd("Lesson complete", next ? `Next: ${next.name}.` : "Campaign lessons complete.");
    if (next) document.getElementById("btn-next").classList.remove("hidden");
  }

  function buildingAt(tx, ty) {
    if (!inMap(tx, ty) || !state.occ[ty][tx]) return null;
    return state.buildings.find((b) => b.id === state.occ[ty][tx]) || null;
  }

  function walkable(tx, ty, owner, ignoreGate) {
    if (!inMap(tx, ty) || !state.tiles[ty][tx].walk) return false;
    const b = buildingAt(tx, ty);
    if (!b) return true;
    if (b.type === "gate") {
      const open = ownerState(b.owner).gateOpen;
      if (ignoreGate) return true;
      if (open) return true;
      return false;
    }
    return false;
  }

  function findPath(sx, sy, gx, gy, owner) {
    const start = { x: clamp(Math.floor(sx), 0, MAP_W - 1), y: clamp(Math.floor(sy), 0, MAP_H - 1) };
    let goal = { x: clamp(Math.floor(gx), 0, MAP_W - 1), y: clamp(Math.floor(gy), 0, MAP_H - 1) };
    if (!walkable(goal.x, goal.y, owner)) {
      const near = nearestWalkable(goal.x, goal.y, owner);
      if (!near) return [];
      goal = near;
    }
    const key = (x, y) => `${x},${y}`;
    const open = [{ x: start.x, y: start.y, g: 0, f: 0 }];
    const came = new Map();
    const best = new Map([[key(start.x, start.y), 0]]);
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

    while (open.length) {
      open.sort((a, b) => a.f - b.f);
      const cur = open.shift();
      if (cur.x === goal.x && cur.y === goal.y) {
        const path = [];
        let k = key(cur.x, cur.y);
        let node = { x: cur.x, y: cur.y };
        while (node) {
          path.push(tileCenter(node.x, node.y));
          const prev = came.get(k);
          if (!prev) break;
          node = prev;
          k = key(node.x, node.y);
        }
        return path.reverse();
      }
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (!walkable(nx, ny, owner)) continue;
        const step = dx && dy ? 1.4 : 1;
        const g = cur.g + step;
        const nk = key(nx, ny);
        if (best.has(nk) && best.get(nk) <= g) continue;
        best.set(nk, g);
        came.set(nk, { x: cur.x, y: cur.y });
        const h = Math.hypot(goal.x - nx, goal.y - ny);
        open.push({ x: nx, y: ny, g, f: g + h });
      }
    }
    return [];
  }

  function nearestWalkable(tx, ty, owner) {
    for (let r = 1; r <= 6; r += 1) {
      for (let y = ty - r; y <= ty + r; y += 1) {
        for (let x = tx - r; x <= tx + r; x += 1) {
          if (walkable(x, y, owner)) return { x, y };
        }
      }
    }
    return null;
  }

  function cmd() {
    return (state && state.control) || "player";
  }

  function isHuman(owner) {
    return (state.humans || ["player"]).includes(owner);
  }

  function ownerState(owner) {
    if (owner === "player") return state.player;
    if (!state.bags) state.bags = {};
    if (!state.bags[owner]) {
      state.bags[owner] = { cells: 28, metals: 22, cores: 6, gateOpen: true, fire: true, think: 0, wave: 0, faction: "wardens" };
    }
    return state.bags[owner];
  }

  function stockpileFor(owner, kind) {
    const type = kind === "cells" ? "bank" : kind === "cores" ? "vault" : "yardmetal";
    return state.buildings.find((b) => b.owner === owner && b.type === type);
  }

  function setPath(unit, x, y) {
    unit.path = findPath(unit.x, unit.y, x, y, unit.owner);
  }

  function issueMove(unit, x, y) {
    unit.order = "move";
    unit.targetId = 0;
    unit.harvestId = 0;
    setPath(unit, x, y);
  }

  function issueHarvest(unit, node) {
    if (unit.type !== "hauler" || !node || node.amount <= 0) return;
    unit.order = "harvest";
    unit.harvestId = node.id;
    unit.cargoKind = node.kind;
    setPath(unit, node.tx + 0.5, node.ty + 0.5);
  }

  function issueAttack(unit, target) {
    if (UNIT[unit.type].dmg <= 0) return;
    unit.order = "attack";
    unit.targetId = target.id;
    setPath(unit, target.x ?? target.tx + 0.5, target.y ?? target.ty + 0.5);
  }

  function livingUnits(owner) {
    return state.units.filter((u) => u.owner === owner && u.hp > 0);
  }

  function livingBuildings(owner, type) {
    return state.buildings.filter((b) => b.owner === owner && b.type === type && b.hp > 0).length;
  }

  function findTarget(id) {
    return state.units.find((u) => u.id === id) || state.buildings.find((b) => b.id === id) || null;
  }

  function targetPos(target) {
    if (!target) return null;
    if (target.x != null) return { x: target.x, y: target.y };
    const spec = BUILD[target.type];
    return { x: target.tx + spec.w / 2, y: target.ty + spec.h / 2 };
  }

  function hurt(target, dmg) {
    target.hp -= dmg;
    if (target.hp > 0) return;
    target.hp = 0;
    if (target.type && BUILD[target.type]) {
      clearOccupy(target);
      state.buildings = state.buildings.filter((b) => b.id !== target.id);
    } else {
      state.units = state.units.filter((u) => u.id !== target.id);
    }
    state.selected = state.selected.filter((id) => id !== target.id);
  }

  function fireAt(from, target, dmg) {
    const pos = targetPos(target);
    if (!pos) return;
    state.shots.push({
      x1: from.x,
      y1: from.y,
      x2: pos.x,
      y2: pos.y,
      life: 0.18,
      owner: from.owner,
    });
    hurt(target, dmg);
  }

  function nearestEnemy(unit, range) {
    let best = null;
    let bestD = range;
    for (const other of state.units) {
      if (!isHostile(unit.owner, other.owner) || other.hp <= 0) continue;
      const d = dist(unit, other);
      if (d < bestD) {
        best = other;
        bestD = d;
      }
    }
    for (const b of state.buildings) {
      if (!isHostile(unit.owner, b.owner) || b.hp <= 0) continue;
      const pos = targetPos(b);
      const d = dist(unit, pos);
      if (d < bestD) {
        best = b;
        bestD = d;
      }
    }
    return best;
  }

  function updateHauler(unit, dt) {
    const node = state.nodes.find((n) => n.id === unit.harvestId);
    if (unit.cargo >= 8) {
      const pile = stockpileFor(unit.owner, unit.cargoKind || "cells");
      if (!pile) return;
      const pos = targetPos(pile);
      if (dist(unit, pos) < 1.9) {
        const bag = ownerState(unit.owner);
        if (unit.cargoKind === "metals") {
          bag.metals += unit.cargo;
          if (unit.owner === "player") bag.harvestedMetals += unit.cargo;
        } else if (unit.cargoKind === "cores") {
          bag.cores += unit.cargo;
          if (unit.owner === "player") bag.harvestedCores += unit.cargo;
        } else {
          bag.cells += unit.cargo;
          if (unit.owner === "player") bag.harvestedCells += unit.cargo;
        }
        unit.cargo = 0;
        if (node && node.amount > 0) issueHarvest(unit, node);
        else unit.order = "idle";
      } else if (!unit.path.length) {
        setPath(unit, pos.x, pos.y);
      }
      moveAlong(unit, dt);
      return;
    }
    if (!node || node.amount <= 0) {
      const next = nearestNode(unit, unit.cargoKind) || nearestNode(unit);
      if (next) issueHarvest(unit, next);
      else unit.order = "idle";
      return;
    }
    const npos = { x: node.tx + 0.5, y: node.ty + 0.5 };
    if (dist(unit, npos) < 1.4) {
      unit.cooldown -= dt;
      if (unit.cooldown <= 0) {
        const take = Math.min(2, node.amount, 8 - unit.cargo);
        node.amount -= take;
        unit.cargo += take;
        unit.cargoKind = node.kind;
        unit.cooldown = 0.45;
      }
    } else if (!unit.path.length) {
      setPath(unit, npos.x, npos.y);
    }
    moveAlong(unit, dt);
  }

  function nearestNode(unit, kind) {
    let best = null;
    let bestD = 999;
    for (const node of state.nodes) {
      if (node.amount <= 0) continue;
      if (kind && node.kind !== kind) continue;
      const d = dist(unit, { x: node.tx + 0.5, y: node.ty + 0.5 });
      if (d < bestD) {
        best = node;
        bestD = d;
      }
    }
    return best;
  }

  function moveAlong(unit, dt) {
    if (!unit.path.length) return;
    const spec = UNIT[unit.type];
    while (unit.path.length && dist(unit, unit.path[0]) < 0.12) {
      unit.path.shift();
    }
    if (!unit.path.length) return;
    const dest = unit.path[0];
    const d = dist(unit, dest);
    const step = (unit.speed || spec.speed) * dt;
    if (d <= step) {
      unit.x = dest.x;
      unit.y = dest.y;
      unit.path.shift();
    } else {
      unit.x += ((dest.x - unit.x) / d) * step;
      unit.y += ((dest.y - unit.y) / d) * step;
    }
  }

  function updateUnit(unit, dt) {
    const bag = ownerState(unit.owner);
    if (unit.type === "hauler") {
      if (unit.order === "idle" || unit.order === "harvest") updateHauler(unit, dt);
      else moveAlong(unit, dt);
      return;
    }
    if (unit.type === "convoy") {
      moveAlong(unit, dt);
      return;
    }

    unit.cooldown = Math.max(0, unit.cooldown - dt);
    let target = unit.targetId ? findTarget(unit.targetId) : null;
    if (target && target.hp <= 0) target = null;
    const sentryBonus = ownerState(unit.owner).sentry ? 1.2 : 0;
    const watch = (unit.order === "attack" ? 7 : unit.order === "hold" ? 8 : UNIT[unit.type].range + 2.4) + sentryBonus;
    if (!target && bag.fire) target = nearestEnemy(unit, watch);
    if (target && bag.fire) {
      const pos = targetPos(target);
      const range = UNIT[unit.type].range;
      if (dist(unit, pos) <= range) {
        unit.path = [];
        if (unit.cooldown <= 0) {
          fireAt(unit, target, (unit.dmg || UNIT[unit.type].dmg) * gradeBonus(unit.owner));
          unit.cooldown = unit.type === "line" ? 0.7 : 0.5;
        }
      } else if (!unit.path.length) {
        setPath(unit, pos.x, pos.y);
        if (!unit.path.length) {
          const fallback = nearestEnemy(unit, 8);
          if (fallback) {
            const fpos = targetPos(fallback);
            if (dist(unit, fpos) <= range && unit.cooldown <= 0) {
              fireAt(unit, fallback, unit.dmg || UNIT[unit.type].dmg);
              unit.cooldown = 0.6;
            } else {
              setPath(unit, fpos.x, fpos.y);
            }
          }
        }
      }
    }
    moveAlong(unit, dt);
  }

  function updateTurrets(dt) {
    for (const turret of state.buildings.filter((b) => b.type === "turret")) {
      turret.cooldown = Math.max(0, turret.cooldown - dt);
      const bag = ownerState(turret.owner);
      if (!bag.fire || turret.cooldown > 0) continue;
      const from = { ...targetPos(turret), owner: turret.owner, x: targetPos(turret).x, y: targetPos(turret).y };
      let best = null;
      let bestD = ownerState(turret.owner).sentry ? 6.6 : 5.6;
      for (const unit of state.units) {
        if (!isHostile(turret.owner, unit.owner)) continue;
        const d = dist(from, unit);
        if (d < bestD) {
          best = unit;
          bestD = d;
        }
      }
      if (best) {
        fireAt(from, best, 16 * gradeBonus(turret.owner) * factionSpec(turret.owner).turretDmg);
        turret.cooldown = 0.55;
      }
    }
  }

  function canPay(owner, cells, metals, cores = 0) {
    const bag = ownerState(owner);
    return bag.cells >= cells && bag.metals >= metals && (bag.cores || 0) >= cores;
  }

  function pay(owner, cells, metals, cores = 0) {
    const bag = ownerState(owner);
    bag.cells -= cells;
    bag.metals -= metals;
    bag.cores = (bag.cores || 0) - cores;
  }

  function techGrade(owner) {
    const has = (who, type) => state.buildings.some((b) => b.owner === who && b.type === type);
    let grade = 0;
    if (has(owner, "fiber") && has(owner, "datacenter")) grade = 3;
    else if (has(owner, "datacenter")) grade = 2;
    else if (has(owner, "hall")) grade = 1;
    if (state.shareFiber && state.teams) {
      const partner = owner === "player" ? "ally" : owner === "ally" ? "player" : null;
      if (partner) {
        let other = 0;
        if (has(partner, "fiber") && has(partner, "datacenter")) other = 3;
        else if (has(partner, "datacenter")) other = 2;
        else if (has(partner, "hall")) other = 1;
        grade = Math.max(grade, other);
      }
    }
    return grade;
  }

  function gradeBonus(owner) {
    return 1 + Math.max(0, techGrade(owner) - 1) * 0.18 + factionSpec(owner).gradeBonus;
  }

  function buildCost(owner, type) {
    const spec = BUILD[type];
    const faction = factionSpec(owner);
    let cells = spec.cells || 0;
    let metals = spec.metals || 0;
    let cores = spec.cores || 0;
    if (type === "wall") metals = faction.wallMetals;
    if (type === "gate") metals = faction.gateMetals;
    if ((type === "datacenter" || type === "fiber") && faction.techDiscount) {
      cores = Math.max(4, cores - faction.techDiscount);
    }
    return { cells, metals, cores };
  }

  function unitLabel(owner, type) {
    const faction = factionSpec(owner);
    if (type === "ugv") return faction.ugvName;
    if (type === "line") return faction.lineName;
    return UNIT[type].name;
  }

  function tryTrain(owner, type) {
    const spec = UNIT[type];
    if (!canPay(owner, spec.costCells, spec.costMetals)) {
      if (isHuman(owner)) state.message = "Not enough stockpile to train that unit.";
      return false;
    }
    const yard = state.buildings.find((b) => b.owner === owner && b.type === "yard");
    if (!yard) {
      if (isHuman(owner)) state.message = "Need a yard before training units.";
      return false;
    }
    const mast = state.buildings.find((b) => b.owner === owner && b.type === "mast");
    if (!mast) {
      if (isHuman(owner)) state.message = "Need a power mast before training units.";
      return false;
    }
    pay(owner, spec.costCells, spec.costMetals);
    const spawn = nearestWalkable(yard.tx, yard.ty + 2, owner) || { x: yard.tx, y: yard.ty + 2 };
    addUnit(owner, type, spawn.x + 0.5, spawn.y + 0.5);
    if (isHuman(owner)) {
      if (owner === "player" && (type === "ugv" || type === "line")) state.trained[type] += 1;
      state.message = `${unitLabel(owner, type)} leaves the yard.`;
    }
    return true;
  }

  function footprintFree(type, tx, ty) {
    const spec = BUILD[type];
    for (let y = ty; y < ty + spec.h; y += 1) {
      for (let x = tx; x < tx + spec.w; x += 1) {
        if (!inMap(x, y) || !state.tiles[y][x].walk || buildingAt(x, y)) return false;
      }
    }
    return true;
  }

  function tryBuild(owner, type, tx, ty) {
    const spec = BUILD[type];
    if (!spec) return false;
    if (isHuman(owner) && state.mode !== "skirmish" && state.allowed && !state.allowed.includes(type)) {
      state.message = "That building is not part of this lesson.";
      return false;
    }
    if (type === "datacenter" && !state.buildings.some((b) => b.owner === owner && b.type === "hall")) {
      if (isHuman(owner)) state.message = "Raise the Model Hall before a datacenter.";
      return false;
    }
    if (type === "fiber" && !state.buildings.some((b) => b.owner === owner && b.type === "datacenter")) {
      if (isHuman(owner)) state.message = "Raise a datacenter before fiber.";
      return false;
    }
    const cost = buildCost(owner, type);
    if (!canPay(owner, cost.cells, cost.metals, cost.cores)) {
      if (isHuman(owner)) state.message = "Not enough stockpile to build that.";
      return false;
    }
    if (!footprintFree(type, tx, ty)) {
      if (isHuman(owner)) state.message = "That ground cannot take a foundation.";
      return false;
    }
    const seat = state.buildings.find((b) => b.owner === owner && b.type === "seat");
    if (type !== "seat" && (!seat || dist({ x: tx, y: ty }, targetPos(seat)) > 12)) {
      if (isHuman(owner)) state.message = "Build closer to your command seat.";
      return false;
    }
    if (type === "seat" && seat) {
      if (isHuman(owner)) state.message = "The command seat is already placed.";
      return false;
    }
    pay(owner, cost.cells, cost.metals, cost.cores);
    addBuilding(owner, type, tx, ty);
    if (isHuman(owner)) state.message = `${type === "wall" ? factionSpec(owner).wallName : BUILD[type].name} raised.`;
    return true;
  }

  function tryRepair() {
    const target = state.selected.map(findTarget).find((item) => item && item.owner === cmd() && BUILD[item.type]);
    if (!target) {
      state.message = "Select a damaged building to repair.";
      return false;
    }
    if (target.hp >= target.maxHp) {
      state.message = "That building is already whole.";
      return false;
    }
    if (!canPay(cmd(), 0, 4)) {
      state.message = "Not enough metals to repair.";
      return false;
    }
    pay(cmd(), 0, 4);
    target.hp = target.maxHp;
    state.message = `${BUILD[target.type].name} repaired.`;
    return true;
  }

  function trySentry() {
    const hall = state.buildings.find((b) => b.owner === cmd() && b.type === "hall");
    if (!hall) {
      state.message = "Raise the Model Hall before training Sentry.";
      return false;
    }
    const bag = ownerState(cmd());
    if (bag.sentry) {
      state.message = "Sentry is already trained.";
      return false;
    }
    if (!canPay(cmd(), 12, 0)) {
      state.message = "Not enough power cells to train Sentry.";
      return false;
    }
    pay(cmd(), 12, 0);
    bag.sentry = true;
    state.message = "Sentry trained. Patrols and targeting are sharper.";
    return true;
  }

  function enemyThink(dt) {
    if (state.mode !== "skirmish") return;
    for (const owner of [...(state.seats || ["enemy"])]) {
      if (!isHuman(owner)) thinkSeat(owner, dt);
    }
    updateConvoy(dt);
    updateDrill(dt);
  }

  function thinkSeat(owner, dt) {
    const ai = ownerState(owner);
    ai.think -= dt;
    if (ai.think > 0) return;
    ai.think = 1.4;
    const enemySeat = state.buildings.find((b) => b.owner === owner && b.type === "seat");
    if (!enemySeat) return;

    for (const hauler of livingUnits(owner).filter((u) => u.type === "hauler")) {
      if (hauler.order === "idle") {
        const node = nearestNode(hauler);
        if (node) issueHarvest(hauler, node);
      }
    }
    ai.gateOpen = true;

    const wallChance = factionOf(owner) === "wardens" ? 0.55 : factionOf(owner) === "deepcut" ? 0.28 : 0.18;
    if (ai.metals >= factionSpec(owner).wallMetals && Math.random() < wallChance) {
      const seat = state.buildings.find((b) => b.owner === owner && b.type === "seat");
      if (seat) {
        const tx = seat.tx + Math.floor(Math.random() * 9) - 3;
        const ty = seat.ty + 6 + Math.floor(Math.random() * 3);
        tryBuild(owner, "wall", tx, ty);
      }
    }
    if (factionOf(owner) === "wardens" && livingBuildings(owner, "turret") < 3 && canPay(owner, 8, 10)) {
      const seat = state.buildings.find((b) => b.owner === owner && b.type === "seat");
      if (seat) tryBuild(owner, "turret", seat.tx + 4, seat.ty + 2);
    }
    if (factionOf(owner) === "deepcut" && !state.drill && state.time > 18) tryDrill(owner);

    if (livingUnits(owner).filter((u) => u.type !== "hauler").length < 4) {
      if (canPay(owner, 18, 16)) tryTrain(owner, "line");
      else if (canPay(owner, 12, 10)) tryTrain(owner, "ugv");
    }
    const haulerCap = factionOf(owner) === "deepcut" ? 4 : 3;
    if (livingUnits(owner).filter((u) => u.type === "hauler").length < haulerCap && canPay(owner, 10, 6)) {
      tryTrain(owner, "hauler");
    }
    const dcCost = buildCost(owner, "datacenter");
    if (techGrade(owner) < 2 && canPay(owner, dcCost.cells, dcCost.metals, dcCost.cores)) {
      const hall = state.buildings.find((b) => b.owner === owner && b.type === "hall");
      if (hall) tryBuild(owner, "datacenter", hall.tx - 3, hall.ty + 3);
    }
    const fiberCost = buildCost(owner, "fiber");
    if (techGrade(owner) === 2 && canPay(owner, fiberCost.cells, fiberCost.metals, fiberCost.cores)) {
      const dc = state.buildings.find((b) => b.owner === owner && b.type === "datacenter");
      if (dc) tryBuild(owner, "fiber", dc.tx, dc.ty + 2);
    }

    ai.wave += 1;
    if (state.time > 55 && ai.wave % 12 === 0) {
      ai.gateOpen = true;
      const targetSeat = state.buildings.find((b) => isHostile(owner, b.owner) && b.type === "seat");
      const fighters = livingUnits(owner).filter((u) => u.type !== "hauler");
      if (targetSeat) {
        for (const unit of fighters.slice(1)) {
          issueAttack(unit, targetSeat);
        }
      }
    }
  }

  function updateConvoy(dt) {
    if (!state.teams) return;
    const playerSeat = state.buildings.find((b) => b.owner === "player" && b.type === "seat");
    const allySeat = state.buildings.find((b) => b.owner === "ally" && b.type === "seat");
    if (!playerSeat || !allySeat) return;
    let convoy = state.units.find((u) => u.type === "convoy" && u.owner === "player");
    const gatesOpen = state.player.gateOpen && ownerState("ally").gateOpen;
    if (!convoy) {
      state.convoy = (state.convoy || 0) + dt;
      if (!gatesOpen || state.convoy < 4 || state.player.cells < 6) return;
      state.convoy = 0;
      state.player.cells -= 4;
      const gate = state.buildings.find((b) => b.owner === "player" && b.type === "gate") || playerSeat;
      convoy = addUnit("player", "convoy", gate.tx + 0.5, gate.ty + 0.5);
      convoy.order = "convoy";
      convoy.leg = "to-ally";
      setPath(convoy, allySeat.tx + 1, allySeat.ty + 1);
      if (!state.drill) state.message = "Relay convoy leaving for the allied seat.";
      return;
    }
    if (!gatesOpen) {
      convoy.path = [];
      return;
    }
    const dest = convoy.leg === "to-ally" ? allySeat : playerSeat;
    if (dist(convoy, targetPos(dest)) < 2.2) {
      state.player.cells += 3;
      state.player.metals += 2;
      ownerState("ally").cells += 3;
      ownerState("ally").metals += 2;
      convoy.leg = convoy.leg === "to-ally" ? "to-player" : "to-ally";
      const next = convoy.leg === "to-ally" ? allySeat : playerSeat;
      setPath(convoy, next.tx + 1, next.ty + 1);
      if (!state.drill) state.message = "Relay convoy arrived. Both allied seats gained stockpile.";
    } else if (!convoy.path.length) {
      setPath(convoy, dest.tx + 1, dest.ty + 1);
    }
  }

  function updateDrill(dt) {
    if (!state.drill) return;
    state.drill.time -= dt;
    if (state.drill.time > 0) return;
    const { tx, ty, exitX, exitY } = state.drill;
    for (const [x, y] of [[tx, ty], [exitX, exitY]]) {
      if (inMap(x, y)) {
        state.tiles[y][x].kind = "tunnel";
        state.tiles[y][x].walk = true;
      }
    }
    state.message = "Deepcut tunnel opened.";
    state.drill = null;
  }

  function switchSeat(owner) {
    if (!isHuman(owner)) return;
    state.control = owner;
    state.selected = [];
    const seat = state.buildings.find((b) => b.owner === owner && b.type === "seat");
    if (seat) focusOn(seat.tx + 1, seat.ty + 1);
    state.message = `Now commanding ${owner}.`;
  }

  function tryDrill(owner) {
    if (typeof owner !== "string") owner = cmd();
    if (factionOf(owner) !== "deepcut") {
      if (isHuman(owner)) state.message = "Only Deepcut can drill mountain tunnels.";
      return false;
    }
    if (state.drill) {
      if (isHuman(owner)) state.message = "A bore is already underway.";
      return false;
    }
    const mountain = state.tiles.flatMap((row, y) => row.map((tile, x) => ({ tile, x, y }))).find((item) => item.tile.kind === "mountain");
    if (!mountain) {
      state.message = "No mountain left to drill.";
      return false;
    }
    state.drill = { tx: mountain.x, ty: mountain.y, exitX: Math.min(MAP_W - 2, mountain.x + 8), exitY: mountain.y, time: 8 };
    state.message = "Deepcut bore started. The tunnel will open shortly.";
    return true;
  }

  function checkEnd() {
    if (state.mode === "menu") return;
    const livingHumans = (state.humans || ["player"]).filter((owner) => state.buildings.some((b) => b.owner === owner && b.type === "seat"));
    if (state.mode === "mission") {
      if (!livingHumans.length && state.missionId !== 1) {
        state.over = "lose";
        showEnd("Seat lost", "The command seat went dark. The holdfast cannot stand.");
      }
      return;
    }
    if (!livingHumans.includes(state.control) && livingHumans.length) switchSeat(livingHumans[0]);
    const view = livingHumans[0] || "player";
    const enemySeats = state.buildings.filter((b) => b.type === "seat" && isHostile(view, b.owner));
    const enemyUnits = state.units.filter((u) => isHostile(view, u.owner)).length;
    if (!livingHumans.length) {
      state.over = "lose";
      showEnd("Seat lost", "The command seat went dark. The holdfast cannot stand.");
    } else if (enemySeats.length === 0 && enemyUnits === 0) {
      state.over = "win";
      markMissionDone(8);
      showEnd("Holdfast kept", "Every enemy unit and the enemy command seat are gone.");
    } else if (enemySeats.length === 0 && enemyUnits > 0) {
      state.message = `Enemy seats down. ${enemyUnits} enemy units still remain.`;
    }
  }

  function showEnd(title, body) {
    document.getElementById("end-title").textContent = title;
    document.getElementById("end-body").textContent = body;
    document.getElementById("end-screen").classList.remove("hidden");
  }

  function update(dt) {
    if (!state || state.mode === "menu" || state.over) return;
    state.time += dt;
    panFromKeys(dt);
    for (const unit of state.units) updateUnit(unit, dt);
    updateTurrets(dt);
    enemyThink(dt);
    state.shots = state.shots.filter((s) => {
      s.life -= dt;
      return s.life > 0;
    });
    state.nodes = state.nodes.filter((n) => n.amount > 0);
    checkEnd();
    checkMission();
    syncHud();
  }

  function panFromKeys(dt) {
    const speed = 280 * dt;
    if (keys.has("w") || keys.has("arrowup")) state.cam.y += speed;
    if (keys.has("s") || keys.has("arrowdown")) state.cam.y -= speed;
    if (keys.has("a") || keys.has("arrowleft")) state.cam.x += speed;
    if (keys.has("d") || keys.has("arrowright")) state.cam.x -= speed;
  }

  function drawDiamond(x, y, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + TILE_W / 2, y + TILE_H / 2);
    ctx.lineTo(x, y + TILE_H);
    ctx.lineTo(x - TILE_W / 2, y + TILE_H / 2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function isoPoly(points, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function drawPrism(tx, ty, w, h, height, left, right, top) {
    const n = isoToScreen(tx, ty);
    const e = isoToScreen(tx + w, ty);
    const s = isoToScreen(tx + w, ty + h);
    const west = isoToScreen(tx, ty + h);
    isoPoly([
      { x: west.x, y: west.y - height },
      { x: s.x, y: s.y - height },
      { x: s.x, y: s.y },
      { x: west.x, y: west.y },
    ], left);
    isoPoly([
      { x: s.x, y: s.y - height },
      { x: e.x, y: e.y - height },
      { x: e.x, y: e.y },
      { x: s.x, y: s.y },
    ], right);
    isoPoly([
      { x: n.x, y: n.y - height },
      { x: e.x, y: e.y - height },
      { x: s.x, y: s.y - height },
      { x: west.x, y: west.y - height },
    ], top, "rgba(0,0,0,0.25)");
  }

  function factionTone(owner) {
    const faction = ownerState(owner).faction || "wardens";
    if (faction === "deepcut") return { wall: "#6d5644", wallTop: "#8a6d52", accent: "#c4843a", hall: "#5a4638" };
    if (faction === "signal") return { wall: "#8ea0a6", wallTop: "#d5e2e6", accent: "#4fd2d8", hall: "#3d7f88" };
    return { wall: "#6d7174", wallTop: "#9aa0a4", accent: "#b86a32", hall: "#3a6d74" };
  }

  function drawTileImage(img, x, y, width) {
    const p = isoToScreen(x, y);
    if (!img) return false;
    const height = width * (img.height / img.width);
    ctx.drawImage(img, p.x - width / 2, p.y + TILE_H / 2 - height / 2, width, height);
    return true;
  }

  function addDiamondPath(px, py, pad = 0) {
    ctx.moveTo(px, py - pad);
    ctx.lineTo(px + TILE_W / 2 + pad, py + TILE_H / 2);
    ctx.lineTo(px, py + TILE_H + pad);
    ctx.lineTo(px - TILE_W / 2 - pad, py + TILE_H / 2);
    ctx.closePath();
  }

  function clipDiamondPath(px, py, pad = 0) {
    ctx.beginPath();
    addDiamondPath(px, py, pad);
  }

  function isWaterTile(kind) {
    return kind === "river" || kind === "canal" || kind === "bridge";
  }

  function drawFillTexture(img, minX, minY, maxX, maxY) {
    if (!img) return;
    const scale = 0.38;
    const tw = img.width * scale;
    const th = img.height * scale;
    const firstX = Math.floor((minX - state.cam.x) / tw) * tw;
    const firstY = Math.floor((minY - state.cam.y) / th) * th;
    const lastX = maxX - state.cam.x;
    const lastY = maxY - state.cam.y;
    for (let ty = firstY; ty < lastY; ty += th) {
      for (let tx = firstX; tx < lastX; tx += tw) {
        ctx.drawImage(img, state.cam.x + tx, state.cam.y + ty, tw, th);
      }
    }
  }

  let waterMask = null;
  let waterBlur = null;
  let waterLayer = null;

  function ensureWaterCanvases() {
    if (waterMask && waterMask.width === canvas.width && waterMask.height === canvas.height) return;
    waterMask = document.createElement("canvas");
    waterBlur = document.createElement("canvas");
    waterLayer = document.createElement("canvas");
    for (const layer of [waterMask, waterBlur, waterLayer]) {
      layer.width = canvas.width;
      layer.height = canvas.height;
    }
  }

  function drawWaterRegion() {
    const img = sprites["tile-water-fill"];
    const pad = 6;
    ensureWaterCanvases();
    const maskCtx = waterMask.getContext("2d");
    const blurCtx = waterBlur.getContext("2d");
    const layerCtx = waterLayer.getContext("2d");
    maskCtx.clearRect(0, 0, canvas.width, canvas.height);
    maskCtx.fillStyle = "#ffffff";
    let found = false;
    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        if (!isWaterTile(state.tiles[y][x].kind)) continue;
        found = true;
        const p = isoToScreen(x, y);
        maskCtx.beginPath();
        maskCtx.moveTo(p.x, p.y - pad);
        maskCtx.lineTo(p.x + TILE_W / 2 + pad, p.y + TILE_H / 2);
        maskCtx.lineTo(p.x, p.y + TILE_H + pad);
        maskCtx.lineTo(p.x - TILE_W / 2 - pad, p.y + TILE_H / 2);
        maskCtx.closePath();
        maskCtx.fill();
      }
    }
    if (!found) return;

    blurCtx.clearRect(0, 0, canvas.width, canvas.height);
    blurCtx.filter = "blur(8px)";
    blurCtx.drawImage(waterMask, 0, 0);
    blurCtx.filter = "none";

    layerCtx.clearRect(0, 0, canvas.width, canvas.height);
    layerCtx.fillStyle = "#245664";
    layerCtx.fillRect(0, 0, canvas.width, canvas.height);
    if (img) {
      const scale = 0.38;
      const tw = img.width * scale;
      const th = img.height * scale;
      const firstX = Math.floor((-state.cam.x) / tw) * tw;
      const firstY = Math.floor((-state.cam.y) / th) * th;
      for (let ty = firstY; ty < canvas.height - state.cam.y; ty += th) {
        for (let tx = firstX; tx < canvas.width - state.cam.x; tx += tw) {
          layerCtx.drawImage(img, state.cam.x + tx, state.cam.y + ty, tw, th);
        }
      }
    }
    layerCtx.fillStyle = "rgba(12, 48, 62, 0.14)";
    layerCtx.fillRect(0, 0, canvas.width, canvas.height);
    layerCtx.globalCompositeOperation = "destination-in";
    layerCtx.drawImage(waterBlur, 0, 0);
    layerCtx.globalCompositeOperation = "source-over";
    ctx.drawImage(waterLayer, 0, 0);
  }

  function drawGroundFill(img, x, y, fallback, overlay, pad = 0) {
    const p = isoToScreen(x, y);
    if (pad <= 0) drawDiamond(p.x, p.y, fallback, "rgba(0,0,0,0.10)");
    else {
      ctx.fillStyle = fallback;
      clipDiamondPath(p.x, p.y, pad);
      ctx.fill();
    }
    if (!img) return;
    const worldX = (x - y) * (TILE_W / 2);
    const worldY = (x + y) * (TILE_H / 2);
    ctx.save();
    clipDiamondPath(p.x, p.y, pad);
    ctx.clip();
    drawFillTexture(
      img,
      state.cam.x + worldX - TILE_W / 2 - pad,
      state.cam.y + worldY - pad,
      state.cam.x + worldX + TILE_W / 2 + pad,
      state.cam.y + worldY + TILE_H + pad,
    );
    if (overlay) {
      ctx.fillStyle = overlay;
      ctx.fillRect(p.x - TILE_W / 2 - pad, p.y - pad, TILE_W + pad * 2, TILE_H + pad * 2);
    }
    ctx.restore();
  }

  function drawAnchored(img, cx, footY, width) {
    if (!img) return 0;
    const height = width * (img.height / img.width);
    ctx.drawImage(img, cx - width / 2, footY - height, width, height);
    return height;
  }

  function buildingSpriteName(building) {
    const faction = factionOf(building.owner);
    const specific = `${faction}-${building.type}`;
    if (sprites[specific]) return specific;
    if (building.type === "mast" && sprites["signal-mast"] && faction === "signal") return "signal-mast";
    if (building.type === "fiber" && faction === "signal") return "signal-fiber";
    if (building.type === "datacenter" && faction === "signal") return "signal-datacenter";
    if (building.type === "turret" && faction === "wardens") return "wardens-turret";
    if (building.type === "gate") return "wardens-gate";
    const shared = {
      seat: "seat-shared",
      mast: "mast",
      hall: "hall-shared",
      bank: "bank",
      yardmetal: "yardmetal",
      vault: "vault",
      datacenter: "datacenter-shared",
      fiber: "fiber-shared",
      yard: "yard-shared",
      wall: "wall-shared",
      turret: "turret-shared",
    };
    return shared[building.type] || null;
  }

  function unitSpriteName(unit) {
    const faction = factionOf(unit.owner);
    const kind = unit.type === "convoy" ? "hauler" : unit.type;
    const specific = `${faction}-${kind}`;
    if (sprites[specific]) return specific;
    return `unit-${kind}-shared`;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, "#1a1410");
    sky.addColorStop(0.45, "#14181a");
    sky.addColorStop(1, "#0c1012");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!state || state.mode === "menu") return;
    ctx.imageSmoothingEnabled = true;

    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        const p = isoToScreen(x, y);
        const tile = state.tiles[y][x];
        let fill = "#3a4036";
        if (tile.kind === "river" || tile.kind === "canal") fill = (x + y) % 2 ? "#1d4652" : "#245664";
        else if (tile.kind === "bridge") fill = "#7a6548";
        else if (tile.kind === "tunnel") fill = "#b08958";
        else if (tile.kind === "mountain") fill = (x + y) % 2 ? "#4a4742" : "#5a564f";
        else if (tile.kind === "dirt") fill = (x + y) % 2 ? "#4a4336" : "#554c3c";
        else fill = (x + y) % 2 ? "#343b32" : "#3d4638";
        const dirtFill = isWaterTile(tile.kind) ? ((x + y) % 2 ? "#343b32" : "#3d4638") : fill;
        const overlay = tile.kind === "dirt" ? "rgba(70, 48, 28, 0.16)" : tile.kind === "mountain" ? "rgba(40, 38, 34, 0.22)" : null;
        drawGroundFill(sprites["tile-dirt-fill"], x, y, dirtFill, overlay);
      }
    }
    drawWaterRegion();

    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        const tile = state.tiles[y][x];
        const p = isoToScreen(x, y);
        if (tile.kind === "mountain" && (x + y) % 2 === 0) {
          drawAnchored(sprites["tile-mountain"], p.x, p.y + TILE_H + 4, 62);
        } else if (tile.kind === "bridge" && ((x === 22 && y === 21) || (x === 31 && y === 22))) {
          drawAnchored(sprites.bridge, p.x, p.y + TILE_H + 8, 96);
        } else if (tile.kind === "tunnel") {
          drawAnchored(sprites["deepcut-tunnel"] || sprites.tunnel, p.x, p.y + TILE_H + 2, 70);
        }
      }
    }

    if (state.drill) {
      const p = isoToScreen(state.drill.tx, state.drill.ty);
      drawAnchored(sprites["deepcut-bore"], p.x, p.y + TILE_H + 4, 78);
      drawAnchored(sprites["fx-bore-dust"], p.x + 18, p.y + TILE_H, 36);
    }

    for (const node of state.nodes) {
      const p = isoToScreen(node.tx + 0.5, node.ty + 0.5);
      const nodeSprite = node.kind === "cells" ? sprites["node-cell"] : node.kind === "cores" ? sprites["node-core"] : sprites["node-metal"] || sprites["node-scrap"];
      if (!drawAnchored(nodeSprite, p.x, p.y + 16, 42)) {
        ctx.fillStyle = "#2a2c28";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 12, 14, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = node.kind === "cells" ? "#e0c15a" : node.kind === "cores" ? "#7fd4ea" : "#b7a48a";
        ctx.fillRect(p.x - 8, p.y - 2, 7, 12);
        ctx.fillRect(p.x + 1, p.y + 1, 7, 9);
      }
      ctx.fillStyle = "#f4efe4";
      ctx.font = "10px sans-serif";
      ctx.fillText(node.kind === "cells" ? "CELL" : node.kind === "cores" ? "CORE" : "METAL", p.x - 14, p.y - 10);
    }

    const drawables = [
      ...state.buildings.map((b) => ({ kind: "b", z: b.tx + b.ty, ref: b })),
      ...state.units.map((u) => ({ kind: "u", z: u.x + u.y, ref: u })),
    ].sort((a, b) => a.z - b.z);

    for (const item of drawables) {
      if (item.kind === "b") drawBuilding(item.ref);
      else drawUnit(item.ref);
    }

    for (const shot of state.shots) {
      drawShot(shot);
    }

    if (state.buildMode) {
      const iso = screenToIso(mouse.x, mouse.y);
      const tx = Math.floor(iso.x);
      const ty = Math.floor(iso.y);
      if (inMap(tx, ty)) {
        const p = isoToScreen(tx, ty);
        drawDiamond(p.x, p.y, "rgba(224,162,74,0.35)");
      }
    }
    drawMinimap();
  }

  function drawShot(shot) {
    const a = isoToScreen(shot.x1, shot.y1);
    const b = isoToScreen(shot.x2, shot.y2);
    const friendly = !isHostile(cmd(), shot.owner);
    const beam = friendly ? sprites["fx-beam"] : sprites["fx-tracer-red"];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const length = Math.max(18, Math.hypot(b.x - a.x, b.y - a.y));
    ctx.save();
    ctx.translate(a.x, a.y - 10);
    ctx.rotate(angle);
    if (beam) ctx.drawImage(beam, 0, -6, length, 12);
    else {
      ctx.strokeStyle = friendly ? "#9be7ea" : "#e07a6a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(length, 0);
      ctx.stroke();
    }
    ctx.restore();
    if (sprites["fx-muzzle"]) ctx.drawImage(sprites["fx-muzzle"], a.x - 10, a.y - 22, 20, 16);
    if (sprites["fx-spark"]) ctx.drawImage(sprites["fx-spark"], b.x - 12, b.y - 22, 24, 20);
  }

  function drawMinimap() {
    const radar = document.getElementById("minimap");
    if (!radar || !state || state.mode === "menu") return;
    const rctx = radar.getContext("2d");
    const w = radar.width;
    const h = radar.height;
    rctx.fillStyle = "#0a1014";
    rctx.fillRect(0, 0, w, h);
    const sx = w / MAP_W;
    const sy = h / MAP_H;
    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        const kind = state.tiles[y][x].kind;
        rctx.fillStyle = kind === "river" || kind === "canal" ? "#245664" : kind === "bridge" ? "#8a7350" : kind === "mountain" ? "#5a564f" : "#343b32";
        rctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
      }
    }
    for (const b of state.buildings) {
      rctx.fillStyle = b.owner === cmd() ? "#e0a24a" : isHostile(cmd(), b.owner) ? "#d45a4a" : "#d7e0b0";
      rctx.fillRect(b.tx * sx, b.ty * sy, Math.max(2, sx * 1.4), Math.max(2, sy * 1.4));
    }
    for (const u of state.units) {
      rctx.fillStyle = u.owner === cmd() ? "#f0e2c4" : isHostile(cmd(), u.owner) ? "#ff8a78" : "#d7e0b0";
      rctx.fillRect(u.x * sx, u.y * sy, 2, 2);
    }
    const view = screenToIso(canvas.width / 2, canvas.height / 2);
    rctx.strokeStyle = "#f0e2c4";
    rctx.strokeRect((view.x - 6) * sx, (view.y - 6) * sy, 12 * sx, 12 * sy);
  }

  function drawBuilding(b) {
    const spec = BUILD[b.type];
    const selected = state.selected.includes(b.id);
    const tone = factionTone(b.owner);
    const p = isoToScreen(b.tx + spec.w / 2, b.ty + spec.h / 2);
    const hostile = isHostile(cmd(), b.owner);
    const sprite = spriteFor(buildingSpriteName(b), hostile);
    const footY = p.y + spec.h * 10;
    let height = 18;

    if (sprite) {
      const width = spec.w > 1 ? 122 : (b.type === "mast" || b.type === "fiber" ? 54 : 74);
      if (selected && sprites["fx-ring"]) {
        ctx.globalAlpha = 0.72;
        ctx.drawImage(sprites["fx-ring"], p.x - 42, footY - 26, 84, 42);
        ctx.globalAlpha = 1;
      }
      if (b.type === "gate" && ownerState(b.owner).gateOpen) ctx.globalAlpha = 0.7;
      height = drawAnchored(sprite, p.x, footY, width);
      ctx.globalAlpha = 1;
      if (b.type === "gate") {
        ctx.fillStyle = ownerState(b.owner).gateOpen ? "#9be7ea" : "#f0c27a";
        ctx.font = "10px sans-serif";
        ctx.fillText(ownerState(b.owner).gateOpen ? "OPEN" : "SEALED", p.x - 16, footY + 12);
      }
    } else if (b.type === "wall") {
      const faction = factionOf(b.owner);
      height = faction === "wardens" ? 40 : faction === "deepcut" ? 22 : 26;
      drawPrism(b.tx, b.ty, 1, 1, height, "#4e5256", tone.wall, selected ? "#f0e2c4" : tone.wallTop);
      ctx.fillStyle = tone.accent;
      ctx.fillRect(p.x - 3, p.y - height + 6, 6, faction === "deepcut" ? 10 : 16);
      ctx.fillStyle = faction === "signal" ? "rgba(79,210,216,0.85)" : "rgba(224,162,74,0.85)";
      ctx.fillRect(p.x - 8, p.y - 8, 4, 3);
      ctx.fillRect(p.x + 4, p.y - 8, 4, 3);
      if (faction === "deepcut") {
        ctx.fillStyle = "#5a4638";
        ctx.fillRect(p.x - 10, p.y - 4, 8, 5);
      }
    } else if (b.type === "gate") {
      const open = ownerState(b.owner).gateOpen;
      const faction = factionOf(b.owner);
      height = open ? (faction === "wardens" ? 26 : 18) : (faction === "wardens" ? 48 : faction === "deepcut" ? 28 : 32);
      drawPrism(b.tx, b.ty, 1, 1, height, "#4a3420", "#6a4a28", selected ? "#f0e2c4" : tone.accent);
      ctx.fillStyle = open ? "rgba(240,194,122,0.35)" : "#2a1c10";
      ctx.fillRect(p.x - 10, p.y - height + 10, 20, open ? 8 : 24);
      ctx.strokeStyle = "#f0c27a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 6, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#f0c27a";
      ctx.fillRect(p.x - 12, p.y - height - 4, 5, 8);
      ctx.fillRect(p.x + 7, p.y - height - 4, 5, 8);
    } else if (b.type === "seat") {
      height = 34;
      drawPrism(b.tx, b.ty, 2, 2, height, "#3f3428", "#5c4a38", selected ? "#f0e2c4" : "#8a7358");
      ctx.fillStyle = "#2a241c";
      ctx.fillRect(p.x - 10, p.y - height + 8, 20, 10);
      ctx.fillStyle = "#e0a24a";
      ctx.beginPath();
      ctx.arc(p.x, p.y - height + 2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f0c27a";
      ctx.fillRect(p.x - 14, p.y - 6, 6, 4);
      ctx.fillRect(p.x + 8, p.y - 6, 6, 4);
    } else if (b.type === "hall" || b.type === "datacenter") {
      const faction = factionOf(b.owner);
      height = b.type === "hall" ? (faction === "signal" ? 22 : faction === "deepcut" ? 24 : 30) : (faction === "signal" ? 36 : 32);
      drawPrism(b.tx, b.ty, 2, 2, height, "#2c4448", tone.hall, selected ? "#f0e2c4" : faction === "signal" ? "#d5e2e6" : "#6f9aa0");
      ctx.fillStyle = faction === "deepcut" ? "rgba(196,132,58,0.8)" : "rgba(79,210,216,0.85)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - height + 2, faction === "signal" ? 18 : 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.type === "turret") {
      height = 16;
      drawPrism(b.tx, b.ty, 1, 1, height, "#3e464c", "#59646c", selected ? "#f0e2c4" : "#7d8a92");
      ctx.fillStyle = "#cfd6da";
      ctx.fillRect(p.x - 2, p.y - height - 8, 4, 12);
      ctx.fillRect(p.x - 1, p.y - height - 10, 12, 3);
    } else if (b.type === "mast" || b.type === "fiber") {
      height = 12;
      drawPrism(b.tx, b.ty, 1, 1, height, "#4a4034", "#6a5844", "#8a7358");
      ctx.strokeStyle = b.type === "fiber" ? "#4fd2d8" : "#e0a24a";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 4);
      ctx.lineTo(p.x, p.y - 28);
      ctx.stroke();
      ctx.fillStyle = b.type === "fiber" ? "#4fd2d8" : "#e0a24a";
      ctx.fillRect(p.x - 3, p.y - 32, 6, 6);
    } else if (b.type === "yard") {
      height = 16;
      drawPrism(b.tx, b.ty, 2, 2, height, "#4a4034", "#655848", selected ? "#f0e2c4" : "#8a7a62");
      ctx.strokeStyle = "#c4b49a";
      ctx.strokeRect(p.x - 12, p.y - height - 2, 24, 10);
      ctx.fillStyle = "#e0a24a";
      ctx.fillRect(p.x - 2, p.y - height - 10, 4, 12);
    } else {
      height = 20;
      const top = b.type === "bank" ? "#d2b15a" : b.type === "vault" ? "#7fd4ea" : "#b7a48a";
      drawPrism(b.tx, b.ty, spec.w, spec.h, height, "#4a463c", "#6a6458", selected ? "#f0e2c4" : top);
      ctx.fillStyle = top;
      ctx.fillRect(p.x - 6, p.y - height - 6, 12, 6);
    }

    if (b.type === "hall" || b.type === "datacenter" || b.type === "fiber") {
      const grade = techGrade(b.owner);
      ctx.fillStyle = "#4fd2d8";
      ctx.fillRect(p.x - 10, p.y - height - 22, 6 * Math.max(1, grade), 4);
      ctx.fillStyle = "#d7ffff";
      ctx.font = "10px sans-serif";
      ctx.fillText(`G${Math.max(1, grade)}`, p.x - 7, p.y - height - 26);
    }
    if (b.hp < b.maxHp) {
      ctx.fillStyle = "#222";
      ctx.fillRect(p.x - 14, p.y - height - 12, 28, 4);
      ctx.fillStyle = !isHostile(cmd(), b.owner) ? "#7dce82" : "#d45a4a";
      ctx.fillRect(p.x - 14, p.y - height - 12, 28 * (b.hp / b.maxHp), 4);
    }
    if (b.type !== "wall") {
      ctx.fillStyle = "rgba(244,239,228,0.9)";
      ctx.font = "10px sans-serif";
      const label = b.type === "seat" ? "SEAT" : b.type === "hall" ? "HALL" : b.type === "yard" ? "YARD" : "";
      if (label) ctx.fillText(label, p.x - 12, p.y + 18);
    }
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = clamp((n >> 16) + amt, 0, 255);
    const g = clamp(((n >> 8) & 255) + amt, 0, 255);
    const b = clamp((n & 255) + amt, 0, 255);
    return `rgb(${r},${g},${b})`;
  }

  function drawUnit(u) {
    const p = isoToScreen(u.x, u.y);
    const selected = state.selected.includes(u.id);
    const friendly = !isHostile(cmd(), u.owner);
    const faction = factionOf(u.owner);
    const hull = friendly ? (faction === "deepcut" ? "#8a6d52" : faction === "signal" ? "#d5e2e6" : "#c5c0a8") : "#c46a5c";
    const accent = friendly ? (faction === "signal" ? "#4fd2d8" : faction === "deepcut" ? "#c4843a" : "#e0a24a") : "#d45a4a";
    const sprite = spriteFor(unitSpriteName(u), !friendly);
    if (sprite) {
      if (selected && sprites["fx-ring"]) {
        ctx.globalAlpha = 0.75;
        ctx.drawImage(sprites["fx-ring"], p.x - 28, p.y - 8, 56, 28);
        ctx.globalAlpha = 1;
      }
      const width = u.type === "line" ? 72 : u.type === "convoy" || u.type === "hauler" ? 66 : 60;
      const height = drawAnchored(sprite, p.x, p.y + 14, width);
      if (selected) {
        ctx.strokeStyle = "#f0e2c4";
        ctx.strokeRect(p.x - width / 2 - 2, p.y + 14 - height - 2, width + 4, height + 4);
      }
      if (u.hp < u.maxHp) {
        ctx.fillStyle = "#222";
        ctx.fillRect(p.x - 12, p.y + 8 - height, 24, 3);
        ctx.fillStyle = "#7dce82";
        ctx.fillRect(p.x - 12, p.y + 8 - height, 24 * (u.hp / u.maxHp), 3);
      }
      return;
    }
    ctx.fillStyle = "#141614";
    ctx.fillRect(p.x - 16, p.y + 6, 32, 6);
    ctx.fillStyle = hull;
    if (u.type === "line") {
      const bodyH = faction === "wardens" ? 15 : faction === "signal" ? 10 : 12;
      ctx.fillRect(p.x - 16, p.y - 6, 32, bodyH);
      ctx.fillStyle = faction === "signal" ? "#9ad7dc" : "#8d9690";
      ctx.fillRect(p.x - 6, p.y - 14, faction === "wardens" ? 15 : 13, 9);
      ctx.fillStyle = accent;
      ctx.fillRect(p.x + 5, p.y - 11, faction === "signal" ? 18 : 16, 3);
    } else if (u.type === "ugv") {
      ctx.fillRect(p.x - 13, p.y - 4, 26, faction === "signal" ? 8 : 11);
      ctx.fillStyle = faction === "signal" ? "#9ad7dc" : "#8d9690";
      ctx.fillRect(p.x - 5, p.y - 11, 10, 7);
      ctx.fillStyle = accent;
      ctx.fillRect(p.x + 3, p.y - 9, 10, 2);
      if (faction === "deepcut") {
        ctx.fillStyle = "#5a4638";
        ctx.fillRect(p.x - 14, p.y + 2, 6, 4);
        ctx.fillRect(p.x + 8, p.y + 2, 6, 4);
      }
    } else {
      ctx.fillStyle = friendly ? "#b08958" : "#8a5348";
      ctx.fillRect(p.x - 14, p.y - 6, 28, 13);
      ctx.fillStyle = accent;
      ctx.fillRect(p.x - 8, p.y - 12, 16, 6);
      ctx.fillStyle = "#2a241c";
      ctx.fillRect(p.x - 4, p.y - 2, 8, 6);
    }
    if (selected) {
      ctx.strokeStyle = "#f0e2c4";
      ctx.strokeRect(p.x - 18, p.y - 16, 36, 30);
    }
    if (u.hp < u.maxHp) {
      ctx.fillStyle = "#222";
      ctx.fillRect(p.x - 12, p.y - 16, 24, 3);
      ctx.fillStyle = "#7dce82";
      ctx.fillRect(p.x - 12, p.y - 16, 24 * (u.hp / u.maxHp), 3);
    }
  }

  function actionAllowed(name) {
    if (!state.allowed) return true;
    if (state.mode === "skirmish") return true;
    return state.allowed.includes(name);
  }

  function syncHud() {
    if (!state || state.mode === "menu") return;
    const bag = ownerState(cmd());
    document.getElementById("stock-cells").textContent = String(Math.floor(bag.cells));
    document.getElementById("stock-metals").textContent = String(Math.floor(bag.metals));
    document.getElementById("stock-cores").textContent = String(Math.floor(bag.cores || 0));
    const grade = techGrade(cmd());
    const gradeName = grade >= 3 ? "Fiber spine" : grade === 2 ? "Datacenter" : "GPU racks";
    document.getElementById("stock-grade").textContent = `${Math.max(1, grade)} · ${gradeName}`;
    document.getElementById("stock-gate").textContent = bag.gateOpen ? "Open" : "Sealed";
    document.getElementById("btn-gate").innerHTML = bag.gateOpen ? "<b>Seal gate</b>" : "<b>Open gate</b>";
    document.getElementById("btn-fire").innerHTML = bag.fire ? "<b>Hold fire</b>" : "<b>Authorize fire</b>";
    document.getElementById("status-line").textContent = state.message;
    document.getElementById("mode-label").textContent = state.mode === "mission"
      ? `Mission ${state.missionId} · ${MISSIONS[state.missionId - 1].name}`
      : `${factionSpec(cmd()).name} · ${state.teams ? "2v2" : "skirmish"}`;
    if (state.mode === "mission") {
      document.getElementById("objective-line").textContent = MISSIONS[state.missionId - 1].brief;
    } else {
      document.getElementById("panel-title").textContent = factionSpec(cmd()).name;
      document.getElementById("objective-line").textContent = factionSpec(cmd()).doctrine;
    }
    const wallBtn = document.querySelector('[data-build="wall"]');
    const gateBtn = document.querySelector('[data-build="gate"]');
    const dcBtn = document.querySelector('[data-build="datacenter"]');
    const fiberBtn = document.querySelector('[data-build="fiber"]');
    const ugvBtn = document.querySelector('[data-train="ugv"]');
    const lineBtn = document.querySelector('[data-train="line"]');
    if (wallBtn) wallBtn.innerHTML = `<b>${factionSpec(cmd()).wallName}</b><small>${factionSpec(cmd()).wallMetals} metals</small>`;
    if (gateBtn) gateBtn.innerHTML = `<b>Gate</b><small>10 cells · ${factionSpec(cmd()).gateMetals} metals</small>`;
    if (dcBtn) dcBtn.innerHTML = `<b>Datacenter</b><small>${buildCost(cmd(), "datacenter").cores} cores · 12 metals</small>`;
    if (fiberBtn) fiberBtn.innerHTML = `<b>Fiber spine</b><small>${buildCost(cmd(), "fiber").cores} cores · 14 metals</small>`;
    if (ugvBtn) ugvBtn.innerHTML = `<b>${factionSpec(cmd()).ugvName}</b><small>12 cells · 10 metals</small>`;
    if (lineBtn) lineBtn.innerHTML = `<b>${factionSpec(cmd()).lineName}</b><small>18 cells · 16 metals</small>`;
    document.querySelectorAll("[data-build]").forEach((btn) => {
      btn.classList.toggle("hidden", !actionAllowed(btn.getAttribute("data-build")));
    });
    document.querySelectorAll("[data-train]").forEach((btn) => {
      btn.classList.toggle("hidden", !actionAllowed(btn.getAttribute("data-train")));
    });
    document.getElementById("btn-repair").classList.toggle("hidden", !actionAllowed("repair"));
    document.getElementById("btn-sentry").classList.toggle("hidden", !actionAllowed("sentry"));
    document.getElementById("btn-drill").classList.toggle("hidden", state.mode !== "skirmish" || (ownerState(cmd()).faction || state.faction) !== "deepcut");
    ["btn-seat1", "btn-seat2", "btn-seat3", "btn-seat4"].forEach((id, index) => {
      const owner = (state.seatOrder || ["player"])[index];
      const btn = document.getElementById(id);
      btn.classList.toggle("hidden", state.mode !== "skirmish" || !owner || !isHuman(owner));
      btn.innerHTML = owner === state.control ? `<b>Seat ${index + 1}</b><small>Active</small>` : `<b>Seat ${index + 1}</b><small>Switch</small>`;
    });
    document.getElementById("btn-fiber-share").classList.toggle("hidden", state.mode !== "skirmish" || !state.teams);
    document.getElementById("btn-fiber-share").innerHTML = state.shareFiber ? "<b>Fiber shared</b>" : "<b>Share fiber</b>";
    document.getElementById("btn-gate").classList.toggle("hidden", state.mode === "mission" && !actionAllowed("gatebtn") && state.missionId < 2);
    document.getElementById("btn-fire").classList.toggle("hidden", state.mode === "mission" && state.missionId < 7);
    document.getElementById("btn-army").classList.toggle("hidden", state.mode === "mission" && state.missionId < 7);
    const sel = state.selected.map(findTarget).filter(Boolean);
    const box = document.getElementById("selection");
    if (!sel.length) {
      box.textContent = "Nothing selected.";
      return;
    }
    box.innerHTML = sel.map((item) => {
      const name = item.type && UNIT[item.type] ? unitLabel(item.owner, item.type) : item.type === "wall" ? factionSpec(item.owner).wallName : BUILD[item.type].name;
      return `<div>${name} · ${item.owner} · ${Math.ceil(item.hp)} hp</div>`;
    }).join("");
  }

  function resize() {
    canvas.width = Math.max(640, window.innerWidth - 280);
    canvas.height = window.innerHeight;
  }

  function pick(sx, sy) {
    const iso = screenToIso(sx, sy);
    const tx = Math.floor(iso.x);
    const ty = Math.floor(iso.y);
    let bestUnit = null;
    let bestD = 1.05;
    for (const unit of state.units) {
      const d = dist(unit, iso);
      if (d < bestD) {
        bestUnit = unit;
        bestD = d;
      }
    }
    if (bestUnit) return { unit: bestUnit };
    let bestBuilding = null;
    let bestPx = 26;
    for (const building of state.buildings) {
      const spec = BUILD[building.type];
      const p = isoToScreen(building.tx + spec.w / 2, building.ty + spec.h / 2);
      const d = Math.hypot(sx - p.x, sy - (p.y - 8));
      if (d < bestPx) {
        bestBuilding = building;
        bestPx = d;
      }
    }
    if (bestBuilding) return { building: bestBuilding };
    const building = buildingAt(tx, ty);
    if (building) return { building };
    const node = state.nodes.find((n) => n.tx === tx && n.ty === ty);
    if (node) return { node };
    return { tx, ty, iso };
  }

  function onClick(ev) {
    if (!state || state.mode === "menu" || state.over) return;
    const rect = canvas.getBoundingClientRect();
    const sx = ev.clientX - rect.left;
    const sy = ev.clientY - rect.top;
    const hit = pick(sx, sy);

    if (state.buildMode && hit.tx != null) {
      tryBuild(cmd(), state.buildMode, hit.tx, hit.ty);
      state.buildMode = "";
      return;
    }

    if (hit.building && hit.building.owner === cmd() && hit.building.type === "gate") {
      const bag = ownerState(cmd());
      bag.gateOpen = !bag.gateOpen;
      state.message = bag.gateOpen ? "Gate open." : "Gate sealed.";
      state.selected = [hit.building.id];
      return;
    }

    const selectedUnits = state.selected.map(findTarget).filter((t) => t && t.x != null && t.owner === cmd());

    if (hit.unit && hit.unit.owner === cmd()) {
      state.selected = [hit.unit.id];
      return;
    }
    if (hit.building && hit.building.owner === cmd()) {
      state.selected = [hit.building.id];
      return;
    }
    if (hit.node && selectedUnits.some((u) => u.type === "hauler")) {
      for (const unit of selectedUnits.filter((u) => u.type === "hauler")) issueHarvest(unit, hit.node);
      state.message = "Haulers rolling to harvest.";
      return;
    }
    if ((hit.unit && isHostile(cmd(), hit.unit.owner)) || (hit.building && isHostile(cmd(), hit.building.owner))) {
      const target = hit.unit || hit.building;
      for (const unit of selectedUnits) issueAttack(unit, target);
      return;
    }
    if (hit.iso && selectedUnits.length) {
      for (const unit of selectedUnits) issueMove(unit, hit.iso.x, hit.iso.y);
    } else {
      state.selected = [];
    }
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function bind() {
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", (e) => {
      keys.add(e.key.toLowerCase());
      if (e.key.toLowerCase() === "h") state.message = "Click a cache or scrap pile to harvest.";
      if (["1", "2", "3", "4"].includes(e.key) && state.mode === "skirmish") {
        const owner = (state.seatOrder || [])[Number(e.key) - 1];
        if (owner) switchSeat(owner);
      }
    });
    window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
    canvas.addEventListener("mousedown", (e) => {
      if (e.button === 1 || e.button === 2) {
        dragging = true;
        dragStart = { x: e.clientX, y: e.clientY, camX: state.cam.x, camY: state.cam.y };
      }
    });
    window.addEventListener("mouseup", () => {
      dragging = false;
    });
    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      if (dragging && dragStart) {
        state.cam.x = dragStart.camX + (e.clientX - dragStart.x);
        state.cam.y = dragStart.camY + (e.clientY - dragStart.y);
      }
    });
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (!state || state.mode === "menu" || state.over) return;
      const rect = canvas.getBoundingClientRect();
      const hit = pick(e.clientX - rect.left, e.clientY - rect.top);
      const selectedUnits = state.selected.map(findTarget).filter((t) => t && t.x != null && t.owner === cmd());
      if (hit.node) {
        for (const unit of selectedUnits.filter((u) => u.type === "hauler")) issueHarvest(unit, hit.node);
      } else if ((hit.unit && isHostile(cmd(), hit.unit.owner)) || (hit.building && isHostile(cmd(), hit.building.owner))) {
        for (const unit of selectedUnits) issueAttack(unit, hit.unit || hit.building);
      } else if (hit.iso) {
        for (const unit of selectedUnits) issueMove(unit, hit.iso.x, hit.iso.y);
      }
    });
    document.querySelectorAll("[data-build]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.buildMode = btn.getAttribute("data-build");
        state.message = `Place a ${state.buildMode} on free ground near the seat.`;
      });
    });
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item === tab));
        document.querySelectorAll("[data-panel]").forEach((panel) => {
          panel.classList.toggle("hidden", panel.getAttribute("data-panel") !== tab.getAttribute("data-tab"));
        });
      });
    });
    document.getElementById("minimap").addEventListener("click", (e) => {
      if (!state || state.mode === "menu") return;
      const radar = e.currentTarget;
      const rect = radar.getBoundingClientRect();
      const tx = ((e.clientX - rect.left) / rect.width) * MAP_W;
      const ty = ((e.clientY - rect.top) / rect.height) * MAP_H;
      const p = isoToScreen(tx, ty);
      state.cam.x += canvas.width / 2 - p.x;
      state.cam.y += canvas.height / 2 - p.y;
    });
    document.querySelectorAll("[data-train]").forEach((btn) => {
      btn.addEventListener("click", () => tryTrain(cmd(), btn.getAttribute("data-train")));
    });
    document.getElementById("btn-gate").addEventListener("click", () => {
      const bag = ownerState(cmd());
      bag.gateOpen = !bag.gateOpen;
      state.message = bag.gateOpen ? "Gate open." : "Gate sealed.";
    });
    document.getElementById("btn-fire").addEventListener("click", () => {
      const bag = ownerState(cmd());
      bag.fire = !bag.fire;
      state.message = bag.fire ? "Fire authorized." : "Fire held.";
    });
    document.getElementById("btn-army").addEventListener("click", () => {
      state.selected = livingUnits(cmd()).filter((u) => u.type !== "hauler").map((u) => u.id);
      state.message = "Army selected. Click ground to move, or an enemy to attack.";
    });
    document.getElementById("btn-repair").addEventListener("click", tryRepair);
    document.getElementById("btn-drill").addEventListener("click", tryDrill);
    ["btn-seat1", "btn-seat2", "btn-seat3", "btn-seat4"].forEach((id, index) => {
      document.getElementById(id).addEventListener("click", () => {
        const owner = (state.seatOrder || [])[index];
        if (owner) switchSeat(owner);
      });
    });
    document.getElementById("btn-fiber-share").addEventListener("click", () => {
      state.shareFiber = !state.shareFiber;
      state.message = state.shareFiber ? "Allied fiber shared." : "Fiber kept private.";
    });
    document.getElementById("btn-start-skirmish").addEventListener("click", () => {
      startSkirmish({
        faction: document.getElementById("setup-faction").value,
        seats: document.getElementById("setup-seats").value,
        teams: document.getElementById("setup-teams").value,
        seat2: document.getElementById("setup-seat2").value,
        seat3: document.getElementById("setup-seat3").value,
        seat4: document.getElementById("setup-seat4").value,
      });
    });
    document.getElementById("btn-sentry").addEventListener("click", trySentry);
    document.getElementById("btn-menu").addEventListener("click", showMenu);
    document.getElementById("btn-end-menu").addEventListener("click", showMenu);
    document.getElementById("btn-restart").addEventListener("click", () => {
      if (state.mode === "mission") startMission(state.missionId);
      else startSkirmish();
    });
    document.getElementById("btn-next").addEventListener("click", () => {
      startMission(state.missionId + 1);
    });
  }

  window.HOLDFAST = {
    getState: () => state,
    newGame,
    startMission,
    startSkirmish,
    tryDrill,
    switchSeat,
    showMenu,
    tryTrain,
    tryBuild,
    tryRepair,
    trySentry,
    issueHarvest,
    issueAttack,
    livingUnits,
    missionComplete,
  };

  loadSprites();
  resize();
  bind();
  blankState("Choose a mission.");
  showMenu();
  requestAnimationFrame(loop);
})();
