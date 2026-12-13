// Dead Quarantine — 5 Free Weapons Catalog & 3 Distinct Horror Levels
'use strict';

const WEAPONS = [
  {
    id: 'melee',
    slot: 1,
    name: 'Linggis Taktis',
    shortName: 'LINGGIS',
    isMelee: true,
    auto: false,
    damage: 58,
    headshotMult: 1.5,
    fireRate: 0.42,
    range: 2.9,
    knockback: 4.5,
    pellets: 1,
    spread: 0,
    magSize: 0,
    startReserve: 0,
    reloadTime: 0,
    adsFov: 64,
    isScope: false,
    recoilKick: 0.0
  },
  {
    id: 'pistol',
    slot: 2,
    name: 'Pistol 9mm',
    shortName: 'PISTOL',
    isMelee: false,
    auto: false,
    damage: 34,
    headshotMult: 2.0,
    fireRate: 0.26,
    range: 42,
    knockback: 1.4,
    pellets: 1,
    spread: 0.012,
    magSize: 12,
    startReserve: 84,
    reloadTime: 1.15,
    adsFov: 52,
    isScope: false,
    recoilKick: 0.045
  },
  {
    id: 'shotgun',
    slot: 3,
    name: 'Shotgun Pompa',
    shortName: 'SHOTGUN',
    isMelee: false,
    auto: false,
    damage: 22,
    headshotMult: 1.75,
    fireRate: 0.78,
    range: 22,
    knockback: 5.2,
    pellets: 6,
    spread: 0.072,
    magSize: 6,
    startReserve: 36,
    reloadTime: 1.75,
    adsFov: 56,
    isScope: false,
    recoilKick: 0.11
  },
  {
    id: 'rifle',
    slot: 4,
    name: 'Senapan Serbu',
    shortName: 'SERBU',
    isMelee: false,
    auto: true,
    damage: 25,
    headshotMult: 1.9,
    fireRate: 0.115,
    range: 50,
    knockback: 1.1,
    pellets: 1,
    spread: 0.025,
    magSize: 30,
    startReserve: 150,
    reloadTime: 1.55,
    adsFov: 48,
    isScope: false,
    recoilKick: 0.032
  },
  {
    id: 'sniper',
    slot: 5,
    name: 'Senapan Runduk',
    shortName: 'RUNDUK',
    isMelee: false,
    auto: false,
    damage: 118,
    headshotMult: 2.5,
    fireRate: 1.05,
    range: 80,
    knockback: 3.6,
    pellets: 1,
    spread: 0.002,
    magSize: 5,
    startReserve: 25,
    reloadTime: 2.0,
    adsFov: 20,
    isScope: true,
    recoilKick: 0.14
  }
];

const DIFFICULTY_PRESETS = {
  EASY:     { label: 'Mudah',    hpMult: 0.72, dmgMult: 0.62, speedMult: 0.88, dropChance: 0.62, extraZombies: -2 },
  NORMAL:   { label: 'Normal',   hpMult: 1.00, dmgMult: 1.00, speedMult: 1.00, dropChance: 0.46, extraZombies: 0 },
  HARDCORE: { label: 'Hardcore', hpMult: 1.38, dmgMult: 1.48, speedMult: 1.15, dropChance: 0.34, extraZombies: 4 }
};

function buildLevelData(levelId, difficultyKey) {
  const diff = DIFFICULTY_PRESETS[difficultyKey] || DIFFICULTY_PRESETS.NORMAL;
  const boxes = [];    // { x, y, z, w, h, d, tex, col, emi, solid }
  const spawns = [];   // { x, z }
  const pickups = [];  // { x, z, type }

  function addBox(x, y, z, w, h, d, tex, solid = true, col = [1, 1, 1], emi = null) {
    boxes.push({ x, y, z, w, h, d, tex, solid, col, emi });
  }

  if (levelId === 1) {
    // LEVEL 1: KORIDOR LAB TERBENGKALAI
    const half = 18;
    const wallH = 4.4;
    // Outer perimeter walls
    addBox(0, wallH / 2, -half, half * 2, wallH, 1.0, 'labWall', true);
    addBox(0, wallH / 2,  half, half * 2, wallH, 1.0, 'labWall', true);
    addBox(-half, wallH / 2, 0, 1.0, wallH, half * 2, 'labWall', true);
    addBox( half, wallH / 2, 0, 1.0, wallH, half * 2, 'labWall', true);

    // Narrow lab corridor partition walls
    addBox(-7.5, wallH / 2, -6.5, 1.0, wallH, 11.0, 'labWall', true);
    addBox( 7.5, wallH / 2, -6.5, 1.0, wallH, 11.0, 'labWall', true);
    addBox(-7.5, wallH / 2,  8.5, 1.0, wallH, 9.0,  'labWall', true);
    addBox( 7.5, wallH / 2,  8.5, 1.0, wallH, 9.0,  'labWall', true);
    addBox(0, wallH / 2, -10.5, 8.5, wallH, 1.0, 'labWall', true);

    // Concrete pillars & rusted lab crates
    const pillars = [[-3.5, -2.5], [3.5, -2.5], [-3.5, 5.5], [3.5, 5.5], [-13, 0], [13, 0]];
    for (const [px, pz] of pillars) {
      addBox(px, wallH / 2, pz, 1.15, wallH, 1.15, 'labWall', true, [0.85, 0.88, 0.9]);
    }
    const crates = [[-1.6, 1.2], [2.4, -6.2], [-11.5, -9], [12.0, 9.5], [-12.5, 8.0], [11.5, -8.5]];
    for (const [cx, cz] of crates) {
      addBox(cx, 0.65, cz, 1.3, 1.3, 1.3, 'crate', true);
    }

    // Ceiling emergency red beacon fixtures
    addBox(0, 4.15, -4, 0.55, 0.25, 0.55, 'solidWhite', false, [1, 0.15, 0.15], [1.2, 0.08, 0.08]);
    addBox(0, 4.15,  7, 0.55, 0.25, 0.55, 'solidWhite', false, [1, 0.15, 0.15], [1.2, 0.08, 0.08]);

    spawns.push(
      { x: -13, z: -13 }, { x: 13, z: -13 }, { x: 0, z: -14.5 },
      { x: -13, z: 13 }, { x: 13, z: 13 }, { x: -13, z: 2 }, { x: 13, z: -2 }
    );
    pickups.push(
      { x: -4.2, z: -6.5, type: 'ammo' },
      { x: 11.5, z: 2.0, type: 'herb' },
      { x: -11.5, z: -3.5, type: 'herb' },
      { x: 4.5, z: 11.0, type: 'ammo' }
    );

    const total = Math.max(8, 12 + diff.extraZombies);
    const waveQueue = [];
    for (let i = 0; i < total; i++) waveQueue.push('walker');

    return {
      id: 1,
      name: 'Koridor Lab Terbengkalai',
      halfSize: half,
      hasCeiling: true,
      ceilingHeight: wallH,
      floorTex: 'labFloor',
      ceilTex: 'labWall',
      fogColor: [0.032, 0.016, 0.018],
      fogDensity: 0.095,
      ambientColor: [0.09, 0.075, 0.08],
      beaconPos: [0, 3.8, -4],
      beaconColor: [1.1, 0.08, 0.08],
      beaconMode: 'blink',
      hasRain: false,
      hasLightning: false,
      playerStart: { x: 0, z: 13.5, yaw: 0 },
      boxes,
      spawns,
      initialPickups: pickups,
      waveQueue,
      maxConcurrent: 5,
      hasBoss: false
    };
  }

  if (levelId === 2) {
    // LEVEL 2: JALANAN KOTA BERKABUT
    const half = 24;
    const wallH = 7.5;
    // Tall dark city buildings enclosing street
    addBox(0, wallH / 2, -half, half * 2, wallH, 1.5, 'cityWall', true);
    addBox(0, wallH / 2,  half, half * 2, wallH, 1.5, 'cityWall', true);
    addBox(-half, wallH / 2, 0, 1.5, wallH, half * 2, 'cityWall', true);
    addBox( half, wallH / 2, 0, 1.5, wallH, half * 2, 'cityWall', true);

    // Wrecked cars (chassis + upper cabin)
    const cars = [
      [-6.5, -5, 2.3, 4.4],
      [7.5, 4.5, 2.3, 4.4],
      [-8.5, 9.5, 4.2, 2.2],
      [6.0, -11.5, 4.2, 2.2],
      [0.5, -1.5, 2.3, 4.2]
    ];
    for (const [cx, cz, cw, cd] of cars) {
      addBox(cx, 0.65, cz, cw, 1.1, cd, 'rustCar', true);
      addBox(cx, 1.48, cz, cw * 0.72, 0.65, cd * 0.56, 'rustCar', false, [0.75, 0.8, 0.85]);
    }

    // Street lamps & barricades
    const lamps = [[-13, -12], [13, -12], [-13, 10], [13, 10]];
    for (const [lx, lz] of lamps) {
      addBox(lx, 2.9, lz, 0.28, 5.8, 0.28, 'gunMetal', true);
      addBox(lx, 5.8, lz, 0.9, 0.22, 0.9, 'solidWhite', false, [1.0, 0.85, 0.55], [0.95, 0.68, 0.22]);
    }
    const crates = [[-15, 0], [15, -3], [0, 11], [-3, -15]];
    for (const [bx, bz] of crates) {
      addBox(bx, 0.7, bz, 2.6, 1.4, 1.0, 'crate', true);
    }

    spawns.push(
      { x: -18, z: -18 }, { x: 18, z: -18 }, { x: 0, z: -19 },
      { x: -19, z: 3 }, { x: 19, z: -4 }, { x: -17, z: 17 }, { x: 17, z: 17 }
    );
    pickups.push(
      { x: -11, z: -1, type: 'ammo' },
      { x: 11, z: -8, type: 'herb' },
      { x: -3, z: 13, type: 'ammo' },
      { x: 13, z: 13, type: 'herb' }
    );

    const total = Math.max(10, 15 + diff.extraZombies);
    const waveQueue = [];
    for (let i = 0; i < total; i++) {
      if (i % 4 === 2) waveQueue.push('spitter');
      else if (i % 2 === 1) waveQueue.push('runner');
      else waveQueue.push('walker');
    }

    return {
      id: 2,
      name: 'Jalanan Kota Berkabut',
      halfSize: half,
      hasCeiling: false,
      ceilingHeight: wallH,
      floorTex: 'asphalt',
      ceilTex: 'cityWall',
      fogColor: [0.032, 0.038, 0.048],
      fogDensity: 0.074,
      ambientColor: [0.10, 0.11, 0.13],
      beaconPos: [13, 5.4, -12],
      beaconColor: [1.0, 0.72, 0.3],
      beaconMode: 'flicker',
      hasRain: false,
      hasLightning: false,
      playerStart: { x: 0, z: 18.5, yaw: 0 },
      boxes,
      spawns,
      initialPickups: pickups,
      waveQueue,
      maxConcurrent: 6,
      hasBoss: false
    };
  }

  // LEVEL 3: HALAMAN KARANTINA (BOSS STAGE)
  const half = 24;
  const wallH = 5.5;
  addBox(0, wallH / 2, -half, half * 2, wallH, 1.2, 'fence', true);
  addBox(0, wallH / 2,  half, half * 2, wallH, 1.2, 'fence', true);
  addBox(-half, wallH / 2, 0, 1.2, wallH, half * 2, 'fence', true);
  addBox( half, wallH / 2, 0, 1.2, wallH, half * 2, 'fence', true);

  // Corner watchtowers & dead bare trees
  const towers = [[-20, -20], [20, -20], [-20, 20], [20, 20]];
  for (const [tx, tz] of towers) {
    addBox(tx, 3.8, tz, 2.4, 7.6, 2.4, 'cityWall', true, [0.7, 0.72, 0.76]);
  }
  const trees = [[-13, -9], [14, -7], [-14, 9], [13, 11]];
  for (const [tx, tz] of trees) {
    addBox(tx, 2.3, tz, 0.65, 4.6, 0.65, 'crate', true, [0.45, 0.42, 0.38]);
    addBox(tx + 0.9, 4.1, tz, 1.9, 0.25, 0.25, 'crate', false, [0.4, 0.38, 0.35]);
    addBox(tx - 0.8, 3.6, tz + 0.5, 1.6, 0.25, 0.25, 'crate', false, [0.4, 0.38, 0.35]);
  }

  // Cover crates in courtyard
  const crates = [[-6, -4], [6, -4], [-6, 7], [6, 7], [0, -11], [0, 3]];
  for (const [cx, cz] of crates) {
    addBox(cx, 0.85, cz, 2.1, 1.7, 1.5, 'crate', true);
  }

  spawns.push(
    { x: -16, z: -16 }, { x: 16, z: -16 }, { x: 0, z: -18 },
    { x: -18, z: 0 }, { x: 18, z: 0 }, { x: -15, z: 15 }, { x: 15, z: 15 }
  );
  pickups.push(
    { x: -9, z: 1, type: 'ammo' },
    { x: 9, z: 1, type: 'herb' },
    { x: 0, z: -6, type: 'ammo' },
    { x: -8, z: 13, type: 'herb' },
    { x: 8, z: -13, type: 'ammo' }
  );

  const escortCount = Math.max(10, 14 + diff.extraZombies);
  const waveQueue = [];
  for (let i = 0; i < escortCount; i++) {
    if (i % 3 === 0) waveQueue.push('runner');
    else if (i % 3 === 1) waveQueue.push('spitter');
    else waveQueue.push('walker');
  }
  // Boss Tiran Karantina spawns mid-late wave
  waveQueue.splice(Math.floor(waveQueue.length * 0.45), 0, 'boss');

  return {
    id: 3,
    name: 'Halaman Karantina',
    halfSize: half,
    hasCeiling: false,
    ceilingHeight: wallH,
    floorTex: 'quarantineGround',
    ceilTex: 'fence',
    fogColor: [0.022, 0.028, 0.038],
    fogDensity: 0.078,
    ambientColor: [0.095, 0.11, 0.135],
    beaconPos: [0, 6.2, -16],
    beaconColor: [0.95, 0.12, 0.15],
    beaconMode: 'blink',
    hasRain: true,
    hasLightning: true,
    playerStart: { x: 0, z: 18.0, yaw: 0 },
    boxes,
    spawns,
    initialPickups: pickups,
    waveQueue,
    maxConcurrent: 6,
    hasBoss: true
  };
}

window.WEAPONS = WEAPONS;
window.DIFFICULTY_PRESETS = DIFFICULTY_PRESETS;
window.buildLevelData = buildLevelData;
