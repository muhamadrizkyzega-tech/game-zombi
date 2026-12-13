// Dead Quarantine — Core 3D FPS Survival Horror Gameplay & Zombie AI
'use strict';

class DeadQuarantineGame {
  constructor() {
    this.canvas = document.getElementById('glCanvas');
    this.rainCanvas = document.getElementById('rainCanvas');
    this.rainCtx = this.rainCanvas.getContext('2d');

    this.engine = new WebGLEngine(this.canvas);
    this.tex = buildProceduralTextures(this.engine);
    this.audio = new SoundEngine();

    this.settings = {
      quality: 'MEDIUM',
      difficulty: 'NORMAL',
      autoFire: false,
      sensitivity: 1.0,
      volume: 0.85
    };

    this.running = false;
    this.paused = true;
    this.level = null;
    this.diff = DIFFICULTY_PRESETS.NORMAL;

    // Player state
    this.player = {
      x: 0, y: 1.68, z: 0,
      yaw: 0, pitch: 0,
      hp: 100, maxHp: 100,
      bobPhase: 0,
      stepTimer: 0,
      damageFlash: 0,
      shake: 0,
      heartbeatTimer: 0
    };

    // Input state (driven by hud.js touch + keyboard)
    this.input = {
      moveX: 0, moveY: 0,
      firing: false,
      ads: false
    };

    // Weapons runtime state
    this.weaponIdx = 1; // Start with Pistol 9mm (all 5 free & switchable anytime)
    this.ammoState = {};
    this.fireCooldown = 0;
    this.reloadTimer = 0;
    this.recoilAnim = 0;
    this.meleeAnim = 0;
    this.quickMeleeActive = false;
    this.muzzleTimer = 0;
    this.currentFov = 68;
    this.crosshairSpread = 0;
    this.autoFireCooldown = 0;

    // World dynamic entities
    this.zombies = [];
    this.waveQueue = [];
    this.spawnTimer = 0;
    this.pickups = [];
    this.spits = [];
    this.particles = [];
    this.rainDrops = [];

    // Storm & beacon timers
    this.time = 0;
    this.lightningTimer = 4.0;

    // Mission stats
    this.stats = { kills: 0, headshots: 0, shots: 0, hits: 0, elapsed: 0 };

    this.hud = new SurvivalHUD(this);
    this._initRainDrops();
    this._resizeAll();
    window.addEventListener('resize', () => this._resizeAll());

    this._lastTs = performance.now();
    requestAnimationFrame((ts) => this._loop(ts));

    if (window.AndroidBridge && window.AndroidBridge.onEngineReady) {
      window.AndroidBridge.onEngineReady();
    }
  }

  _initRainDrops() {
    this.rainDrops = [];
    for (let i = 0; i < 65; i++) {
      this.rainDrops.push({
        x: Math.random(),
        y: Math.random(),
        speed: 1.4 + Math.random() * 1.1,
        len: 12 + Math.random() * 14
      });
    }
  }

  _resizeAll() {
    this.engine.resize();
    this.rainCanvas.width = window.innerWidth;
    this.rainCanvas.height = window.innerHeight;
    if (this.hud) this.hud.resize();
  }

  applySettings(cfg) {
    if (!cfg) return;
    Object.assign(this.settings, cfg);
    this.engine.setQuality(this.settings.quality);
    this.audio.setVolume(this.settings.volume);
    this.diff = DIFFICULTY_PRESETS[this.settings.difficulty] || DIFFICULTY_PRESETS.NORMAL;
    if (this.hud) this.hud.syncSettings(this.settings);
  }

  startLevel(levelId, cfg) {
    if (cfg) this.applySettings(cfg);
    this.audio.unlock();
    this.level = buildLevelData(levelId, this.settings.difficulty);

    // Apply level lighting & fog
    this.engine.fogColor = this.level.fogColor;
    this.engine.fogDensity = this.level.fogDensity;
    this.engine.ambientColor = this.level.ambientColor;
    this.engine.beaconPos = this.level.beaconPos;
    this.engine.beaconColor = this.level.beaconColor;
    this.engine.lightningBoost = 0;

    // Reset player
    this.player.x = this.level.playerStart.x;
    this.player.z = this.level.playerStart.z;
    this.player.y = 1.68;
    this.player.yaw = this.level.playerStart.yaw;
    this.player.pitch = 0;
    this.player.hp = 100;
    this.player.damageFlash = 0;
    this.player.shake = 0;
    this.player.heartbeatTimer = 0;

    // Reset 5 free weapons ammo
    this.ammoState = {};
    for (const w of WEAPONS) {
      this.ammoState[w.id] = { mag: w.magSize, reserve: w.startReserve };
    }
    this.weaponIdx = 1; // Pistol 9mm
    this.fireCooldown = 0;
    this.reloadTimer = 0;
    this.recoilAnim = 0;
    this.meleeAnim = 0;
    this.quickMeleeActive = false;
    this.input.firing = false;
    this.input.ads = false;
    this.input.moveX = 0;
    this.input.moveY = 0;

    // Reset entities
    this.zombies = [];
    this.waveQueue = this.level.waveQueue.slice();
    this.spawnTimer = 0.8;
    this.spits = [];
    this.particles = [];
    this.pickups = this.level.initialPickups.map((p, i) => ({
      id: i, x: p.x, z: p.z, type: p.type, bob: Math.random() * 6
    }));

    this.stats = { kills: 0, headshots: 0, shots: 0, hits: 0, elapsed: 0 };
    this.running = true;
    this.paused = false;

    // Spawn first 3 zombies right away so action begins immediately
    for (let i = 0; i < 3 && this.waveQueue.length > 0; i++) {
      this._spawnNextZombie();
    }

    this.hud.showLevelIntro(this.level);
    this.hud.updateAll();
  }

  setPaused(flag) {
    this.paused = !!flag;
    if (this.paused) {
      this.input.firing = false;
      this.input.moveX = 0;
      this.input.moveY = 0;
    }
  }

  getActiveWeapon() {
    return WEAPONS[this.weaponIdx];
  }

  selectWeapon(idx) {
    if (idx < 0 || idx >= WEAPONS.length || idx === this.weaponIdx) return;
    this.weaponIdx = idx;
    this.reloadTimer = 0;
    this.quickMeleeActive = false;
    if (WEAPONS[idx].isMelee) this.input.ads = false;
    this.hud.updateWeaponUI();
  }

  toggleADS() {
    const w = this.getActiveWeapon();
    if (w.isMelee) return;
    this.input.ads = !this.input.ads;
    this.hud.updateScopeUI();
  }

  startReload() {
    const w = this.getActiveWeapon();
    if (w.isMelee || this.reloadTimer > 0) return;
    const st = this.ammoState[w.id];
    if (st.mag >= w.magSize || st.reserve <= 0) return;
    this.reloadTimer = w.reloadTime;
    this.input.ads = false;
    this.audio.playReload();
    this.hud.showToast('MENGISI ULANG...', '#f5b731');
    this.hud.updateScopeUI();
  }

  triggerQuickMelee() {
    if (this.fireCooldown > 0 || this.meleeAnim > 0.1) return;
    this.quickMeleeActive = true;
    this.input.ads = false;
    this.hud.updateScopeUI();
    this._performMelee(WEAPONS[0]);
  }

  tryFire(isManualTap = false) {
    if (!this.running || this.paused) return;
    if (this.fireCooldown > 0 || this.reloadTimer > 0) return;
    const w = this.getActiveWeapon();
    if (w.isMelee) {
      this.quickMeleeActive = false;
      this._performMelee(w);
      return;
    }
    const st = this.ammoState[w.id];
    if (st.mag <= 0) {
      if (isManualTap) {
        this.audio.playEmpty();
        if (st.reserve > 0) this.startReload();
        else this.hud.showToast('PELURU HABIS! GANTI SENJATA', '#ff3b4a');
      }
      return;
    }

    st.mag--;
    this.stats.shots++;
    this.fireCooldown = w.fireRate;
    this.recoilAnim = 1.0;
    this.muzzleTimer = 0.065;
    this.crosshairSpread = Math.min(26, this.crosshairSpread + (w.id === 'shotgun' ? 16 : 9));

    // Subtle upward recoil pitch
    const adsFactor = this.input.ads ? 0.55 : 1.0;
    this.player.pitch = Math.min(1.15, this.player.pitch + w.recoilKick * adsFactor * 0.45);
    this.audio.playWeapon(w.id);

    // Raycast pellets
    let anyHit = false;
    let anyHeadshot = false;
    const baseSpread = this.input.ads ? w.spread * 0.3 : w.spread;

    for (let p = 0; p < w.pellets; p++) {
      const sy = (Math.random() - 0.5) * 2 * baseSpread;
      const sp = (Math.random() - 0.5) * 2 * baseSpread;
      const res = this._castShotRay(this.player.yaw + sy, this.player.pitch + sp, w.range);
      if (res && res.zombie) {
        anyHit = true;
        const dmg = res.isHead ? w.damage * w.headshotMult : w.damage;
        if (res.isHead) anyHeadshot = true;
        this._damageZombie(res.zombie, dmg, w.knockback / w.pellets, res.hitX, res.hitY, res.hitZ, res.isHead);
      }
    }

    if (anyHit) {
      this.stats.hits++;
      this.hud.showHitmarker(anyHeadshot);
      if (anyHeadshot) {
        this.audio.playHeadshot();
        if (w.id === 'sniper') {
          this.hud.showToast('TEMBAKAN KEPALA! (2.5x)', '#ff2e43');
        }
      }
    }

    if (st.mag === 0 && st.reserve > 0) {
      setTimeout(() => {
        if (this.running && !this.paused) this.startReload();
      }, 220);
    }
    this.hud.updateWeaponUI();
  }

  _performMelee(w) {
    this.fireCooldown = w.fireRate;
    this.meleeAnim = 1.0;
    this.audio.playWeapon('melee');

    const res = this._castShotRay(this.player.yaw, this.player.pitch, w.range, 0.55);
    if (res && res.zombie) {
      this.audio.playMeleeHit();
      const dmg = res.isHead ? w.damage * w.headshotMult : w.damage;
      this._damageZombie(res.zombie, dmg, w.knockback, res.hitX, res.hitY, res.hitZ, res.isHead);
      this.hud.showHitmarker(res.isHead);
    }
  }

  _castShotRay(yaw, pitch, maxRange, extraRadius = 0.0) {
    const cp = Math.cos(pitch);
    const dx = -Math.sin(yaw) * cp;
    const dy = Math.sin(pitch);
    const dz = -Math.cos(yaw) * cp;
    const ox = this.player.x;
    const oy = this.player.y;
    const oz = this.player.z;

    // First find nearest wall hit distance so bullets cannot shoot through walls
    let wallDist = maxRange;
    for (const b of this.level.boxes) {
      if (!b.solid) continue;
      const t = this._rayAABB(ox, oy, oz, dx, dy, dz, b);
      if (t !== null && t < wallDist) wallDist = t;
    }

    let best = null;
    let bestT = wallDist;

    for (const z of this.zombies) {
      if (z.dead) continue;
      // Head hitbox sphere
      const hx = z.x, hy = z.headY, hz = z.z;
      const hr = z.headRadius + extraRadius * 0.5;
      const th = this._raySphere(ox, oy, oz, dx, dy, dz, hx, hy, hz, hr);
      if (th !== null && th < bestT) {
        bestT = th;
        best = { zombie: z, isHead: true, hitX: ox + dx * th, hitY: oy + dy * th, hitZ: oz + dz * th };
      }

      // Body hitbox cylinder/AABB approximation
      const bodyBox = {
        x: z.x, y: z.bodyH * 0.5, z: z.z,
        w: z.radius * 2.1 + extraRadius, h: z.bodyH, d: z.radius * 2.1 + extraRadius
      };
      const tb = this._rayAABB(ox, oy, oz, dx, dy, dz, bodyBox);
      if (tb !== null && tb < bestT) {
        bestT = tb;
        best = { zombie: z, isHead: false, hitX: ox + dx * tb, hitY: oy + dy * tb, hitZ: oz + dz * tb };
      }
    }
    return best;
  }

  _raySphere(ox, oy, oz, dx, dy, dz, cx, cy, cz, r) {
    const lx = ox - cx, ly = oy - cy, lz = oz - cz;
    const b = lx * dx + ly * dy + lz * dz;
    const c = lx * lx + ly * ly + lz * lz - r * r;
    const disc = b * b - c;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    return t > 0.05 ? t : null;
  }

  _rayAABB(ox, oy, oz, dx, dy, dz, box) {
    const minX = box.x - box.w * 0.5, maxX = box.x + box.w * 0.5;
    const minY = box.y - box.h * 0.5, maxY = box.y + box.h * 0.5;
    const minZ = box.z - box.d * 0.5, maxZ = box.z + box.d * 0.5;

    let tmin = 0.05, tmax = 999;
    const check = (o, d, mn, mx) => {
      if (Math.abs(d) < 1e-6) return o >= mn && o <= mx;
      let t1 = (mn - o) / d;
      let t2 = (mx - o) / d;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      return tmin <= tmax;
    };
    if (!check(ox, dx, minX, maxX)) return null;
    if (!check(oy, dy, minY, maxY)) return null;
    if (!check(oz, dz, minZ, maxZ)) return null;
    return tmin;
  }

  _damageZombie(z, dmg, knockback, hx, hy, hz, isHead) {
    z.hp -= dmg;
    z.hitFlash = 0.16;

    // Apply knockback away from player
    const kx = z.x - this.player.x;
    const kz = z.z - this.player.z;
    const len = Math.hypot(kx, kz) || 1;
    const kbResist = z.type === 'boss' ? 0.18 : 1.0;
    z.vx += (kx / len) * knockback * kbResist;
    z.vz += (kz / len) * knockback * kbResist;

    // Spawn blood particles
    const maxP = this.settings.quality === 'LOW' ? 40 : 75;
    const count = isHead ? 9 : 5;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= maxP) this.particles.shift();
      this.particles.push({
        x: hx, y: hy, z: hz,
        vx: (Math.random() - 0.5) * 3.8,
        vy: 1.0 + Math.random() * 2.8,
        vz: (Math.random() - 0.5) * 3.8,
        life: 0.42 + Math.random() * 0.25,
        size: isHead ? 0.11 : 0.08
      });
    }

    if (z.hp <= 0 && !z.dead) {
      z.dead = true;
      z.deathTimer = 0.65;
      this.stats.kills++;
      if (isHead) this.stats.headshots++;
      this.audio.playZombieGroan(z.type === 'boss');

      // Free ammo or Green Herb drop!
      if (Math.random() < this.diff.dropChance || z.type === 'boss') {
        const needHeal = this.player.hp < 65;
        const dropType = (needHeal && Math.random() < 0.6) ? 'herb' : (Math.random() < 0.38 ? 'herb' : 'ammo');
        this.pickups.push({
          id: Math.random(), x: z.x, z: z.z, type: dropType, bob: 0
        });
      }
      this.hud.updateRemainingUI();
    }
  }

  _spawnNextZombie() {
    if (this.waveQueue.length === 0) return;
    const type = this.waveQueue.shift();

    // Pick a spawn point reasonably far from the player
    let bestSpawn = this.level.spawns[0];
    let bestScore = -1;
    for (const sp of this.level.spawns) {
      const d = Math.hypot(sp.x - this.player.x, sp.z - this.player.z);
      const score = (d > 8 ? d : d * 0.2) + Math.random() * 8;
      if (score > bestScore) { bestScore = score; bestSpawn = sp; }
    }

    const dm = this.diff;
    let hp = 95, speed = 2.15, dmg = 14, radius = 0.42, bodyH = 1.48, headY = 1.72, headR = 0.27, tex = 'zombieWalker';
    if (type === 'runner') {
      hp = 72; speed = 4.15; dmg = 12; radius = 0.38; bodyH = 1.42; headY = 1.62; headR = 0.26; tex = 'zombieRunner';
    } else if (type === 'spitter') {
      hp = 80; speed = 2.55; dmg = 13; radius = 0.44; bodyH = 0.92; headY = 1.12; headR = 0.28; tex = 'zombieSpitter';
    } else if (type === 'boss') {
      hp = 720; speed = 2.65; dmg = 28; radius = 0.78; bodyH = 2.28; headY = 2.62; headR = 0.42; tex = 'bossTyrant';
      this.hud.showToast('PERINGATAN! BOS TIRAN KARANTINA MUNCUL!', '#ff2e43');
      this.audio.playZombieGroan(true);
    }

    this.zombies.push({
      type,
      x: bestSpawn.x + (Math.random() - 0.5) * 1.4,
      z: bestSpawn.z + (Math.random() - 0.5) * 1.4,
      vx: 0, vz: 0,
      yaw: 0,
      hp: Math.round(hp * dm.hpMult),
      maxHp: Math.round(hp * dm.hpMult),
      speed: speed * dm.speedMult,
      dmg: Math.round(dmg * dm.dmgMult),
      radius, bodyH, headY, headRadius: headR, tex,
      attackCd: 0.6,
      groanTimer: 2 + Math.random() * 4,
      walkPhase: Math.random() * 6,
      hitFlash: 0,
      dead: false,
      deathTimer: 0
    });
  }

  _resolveCircleBoxes(x, z, r) {
    let nx = x, nz = z;
    const lim = this.level.halfSize - r - 0.6;
    nx = Math.max(-lim, Math.min(lim, nx));
    nz = Math.max(-lim, Math.min(lim, nz));

    for (const b of this.level.boxes) {
      if (!b.solid) continue;
      const minX = b.x - b.w * 0.5, maxX = b.x + b.w * 0.5;
      const minZ = b.z - b.d * 0.5, maxZ = b.z + b.d * 0.5;
      const cx = Math.max(minX, Math.min(nx, maxX));
      const cz = Math.max(minZ, Math.min(nz, maxZ));
      const dx = nx - cx;
      const dz = nz - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 < r * r) {
        const d = Math.sqrt(d2);
        if (d > 0.0001) {
          const push = r - d;
          nx += (dx / d) * push;
          nz += (dz / d) * push;
        } else {
          nx += r;
        }
      }
    }
    return { x: nx, z: nz };
  }

  _update(dt) {
    this.time += dt;
    this.stats.elapsed += dt;

    // 1. Movement & Walk Bobbing
    const moveSpeed = this.input.ads ? 2.6 : 4.6;
    const sinY = Math.sin(this.player.yaw);
    const cosY = Math.cos(this.player.yaw);
    const mx = this.input.moveX;
    const my = this.input.moveY; // +1 forward, -1 backward

    const vx = (-sinY * my + cosY * mx) * moveSpeed;
    const vz = (-cosY * my - sinY * mx) * moveSpeed;

    const moved = Math.hypot(mx, my);
    if (moved > 0.08) {
      const res = this._resolveCircleBoxes(this.player.x + vx * dt, this.player.z + vz * dt, 0.48);
      this.player.x = res.x;
      this.player.z = res.z;
      this.player.bobPhase += dt * (this.input.ads ? 5.5 : 8.8);
      this.player.stepTimer -= dt;
      if (this.player.stepTimer <= 0) {
        this.audio.playFootstep();
        this.player.stepTimer = this.input.ads ? 0.56 : 0.38;
      }
    } else {
      this.player.bobPhase += dt * 1.4; // Idle subtle breathing
    }

    // Smooth camera eye height + flashlight bob
    const bobAmp = moved > 0.08 ? 0.055 : 0.012;
    this.player.y = 1.68 + Math.sin(this.player.bobPhase) * bobAmp;
    this.player.damageFlash = Math.max(0, this.player.damageFlash - dt * 2.2);
    this.player.shake = Math.max(0, this.player.shake - dt * 4.5);

    // Heartbeat sound when HP <= 50
    if (this.player.hp <= 55 && this.player.hp > 0) {
      this.player.heartbeatTimer -= dt;
      if (this.player.heartbeatTimer <= 0) {
        const crit = this.player.hp < 30;
        this.audio.playHeartbeat(crit);
        this.player.heartbeatTimer = crit ? 0.72 : 1.15;
      }
    }

    // 2. Weapon timers, FOV & Auto-Fire
    const w = this.getActiveWeapon();
    this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    this.recoilAnim = Math.max(0, this.recoilAnim - dt * 5.2);
    this.meleeAnim = Math.max(0, this.meleeAnim - dt * 3.4);
    if (this.meleeAnim <= 0.01) this.quickMeleeActive = false;
    this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);
    this.crosshairSpread = Math.max(0, this.crosshairSpread - dt * 36);

    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.reloadTimer = 0;
        const st = this.ammoState[w.id];
        const needed = w.magSize - st.mag;
        const take = Math.min(needed, st.reserve);
        st.mag += take;
        st.reserve -= take;
        this.hud.updateWeaponUI();
      }
    }

    // Smooth FOV zoom interpolation (Sniper Scope or standard ADS)
    const targetFov = this.input.ads ? w.adsFov : 68;
    this.currentFov += (targetFov - this.currentFov) * Math.min(1, dt * 14);

    // Manual full-auto hold (Assault Rifle)
    if (this.input.firing && w.auto && this.fireCooldown <= 0 && this.reloadTimer <= 0) {
      this.tryFire(false);
    }

    // Optional Auto-Fire when crosshair aims at zombie
    this.autoFireCooldown = Math.max(0, this.autoFireCooldown - dt);
    if (this.settings.autoFire && this.fireCooldown <= 0 && this.reloadTimer <= 0 && this.autoFireCooldown <= 0) {
      const checkRange = w.isMelee ? w.range : Math.min(w.range, 36);
      const aimCheck = this._castShotRay(this.player.yaw, this.player.pitch, checkRange, 0.08);
      if (aimCheck && aimCheck.zombie) {
        this.tryFire(false);
        this.autoFireCooldown = 0.04;
      }
    }

    // 3. Wave Spawner
    const liveZombies = this.zombies.filter((z) => !z.dead).length;
    if (this.waveQueue.length > 0 && liveZombies < this.level.maxConcurrent) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this._spawnNextZombie();
        this.spawnTimer = 1.65;
      }
    }

    // 4. Zombie AI Update
    let activeBoss = null;
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      z.hitFlash = Math.max(0, z.hitFlash - dt);

      if (z.dead) {
        z.deathTimer -= dt;
        if (z.deathTimer <= 0) this.zombies.splice(i, 1);
        continue;
      }
      if (z.type === 'boss') activeBoss = z;

      const dx = this.player.x - z.x;
      const dz = this.player.z - z.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      z.yaw = Math.atan2(dx, dz);

      // Groan occasionally when within hearing distance
      z.groanTimer -= dt;
      if (z.groanTimer <= 0 && dist < 18) {
        this.audio.playZombieGroan(z.type === 'boss');
        z.groanTimer = 3.5 + Math.random() * 4.5;
      }

      // Separation force from other zombies
      let sepX = 0, sepZ = 0;
      for (const o of this.zombies) {
        if (o === z || o.dead) continue;
        const sx = z.x - o.x, sz = z.z - o.z;
        const sd = Math.hypot(sx, sz);
        const minD = z.radius + o.radius + 0.25;
        if (sd > 0.001 && sd < minD) {
          sepX += (sx / sd) * (minD - sd) * 3.0;
          sepZ += (sz / sd) * (minD - sd) * 3.0;
        }
      }

      const stopDist = z.type === 'spitter' ? 7.2 : (z.radius + 0.72);
      let moveVx = 0, moveVz = 0;
      if (dist > stopDist) {
        moveVx = (dx / dist) * z.speed + sepX;
        moveVz = (dz / dist) * z.speed + sepZ;
        z.walkPhase += dt * (z.type === 'runner' ? 11.5 : 6.2);
      }

      // Apply knockback velocity decay
      z.vx *= Math.max(0, 1 - dt * 6.5);
      z.vz *= Math.max(0, 1 - dt * 6.5);

      const movedZ = this._resolveCircleBoxes(z.x + (moveVx + z.vx) * dt, z.z + (moveVz + z.vz) * dt, z.radius);
      z.x = movedZ.x;
      z.z = movedZ.z;

      // Attack logic
      z.attackCd -= dt;
      if (z.type === 'spitter' && dist < 12.5 && dist > 2.2 && z.attackCd <= 0) {
        // Launch glowing toxic acid spit toward player
        const spSpeed = 9.5;
        this.spits.push({
          x: z.x, y: 1.05, z: z.z,
          vx: (dx / dist) * spSpeed,
          vy: (this.player.y - 1.05) / (dist / spSpeed),
          vz: (dz / dist) * spSpeed,
          dmg: z.dmg,
          life: 2.2
        });
        z.attackCd = 2.6;
      } else if (dist <= z.radius + 1.05 && z.attackCd <= 0) {
        this._damagePlayer(z.dmg);
        z.attackCd = z.type === 'runner' ? 0.95 : 1.35;
      }
    }

    // 5. Acid Spit Projectiles (Level 2 & 3)
    for (let i = this.spits.length - 1; i >= 0; i--) {
      const s = this.spits[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      s.life -= dt;
      if (Math.hypot(s.x - this.player.x, s.z - this.player.z) < 0.72) {
        this._damagePlayer(s.dmg);
        this.spits.splice(i, 1);
        continue;
      }
      if (s.life <= 0) this.spits.splice(i, 1);
    }

    // 6. Pickups (Green Herb & Ammo Box)
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.bob += dt * 3.0;
      if (Math.hypot(p.x - this.player.x, p.z - this.player.z) < 1.35) {
        if (p.type === 'herb') {
          if (this.player.hp < this.player.maxHp) {
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 38);
            this.audio.playPickup(true);
            this.hud.showToast('HERBA HIJAU +38 HP', '#2ee58b');
            this.pickups.splice(i, 1);
          }
        } else {
          // Refill reserve ammo across all 4 firearms!
          this.ammoState.pistol.reserve += 18;
          this.ammoState.shotgun.reserve += 8;
          this.ammoState.rifle.reserve += 36;
          this.ammoState.sniper.reserve += 6;
          this.audio.playPickup(false);
          this.hud.showToast('KOTAK PELURU TERISI!', '#f5b731');
          this.hud.updateWeaponUI();
          this.pickups.splice(i, 1);
        }
      }
    }

    // 7. Blood Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      pt.vy -= 9.5 * dt;
      pt.life -= dt;
      if (pt.life <= 0 || pt.y < 0.05) this.particles.splice(i, 1);
    }

    // 8. Dynamic Level Lighting (Emergency Blink / Street Flicker / Storm Lightning)
    if (this.level.beaconMode === 'blink') {
      this.engine.beaconIntensity = (Math.sin(this.time * 4.5) > 0.15) ? 1.55 : 0.12;
    } else if (this.level.beaconMode === 'flicker') {
      this.engine.beaconIntensity = 0.85 + Math.sin(this.time * 19.0) * 0.18;
    }
    if (this.level.hasLightning) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.engine.lightningBoost = 1.0;
        this.audio.playThunder();
        this.lightningTimer = 5.5 + Math.random() * 6.5;
      }
      this.engine.lightningBoost = Math.max(0, this.engine.lightningBoost - dt * 2.8);
    }

    // 9. Update HUD Boss Bar & EKG
    this.hud.updateBossBar(activeBoss);
    this.hud.tick(dt);

    // 10. Check Mission Clear
    if (this.waveQueue.length === 0 && liveZombies === 0) {
      this.running = false;
      this.paused = true;
      const accuracy = this.stats.shots > 0 ? Math.round((this.stats.hits / this.stats.shots) * 100) : 100;
      const payload = JSON.stringify({
        levelId: this.level.id,
        kills: this.stats.kills,
        headshots: this.stats.headshots,
        accuracy,
        elapsedSec: Math.round(this.stats.elapsed)
      });
      if (window.AndroidBridge && window.AndroidBridge.onMissionClear) {
        window.AndroidBridge.onMissionClear(payload);
      }
    }
  }

  _damagePlayer(dmg) {
    if (!this.running) return;
    this.player.hp = Math.max(0, this.player.hp - dmg);
    this.player.damageFlash = 0.85;
    this.player.shake = 0.6;
    this.audio.playPlayerHit();

    if (this.player.hp <= 0) {
      this.running = false;
      this.paused = true;
      const accuracy = this.stats.shots > 0 ? Math.round((this.stats.hits / this.stats.shots) * 100) : 0;
      const payload = JSON.stringify({
        levelId: this.level.id,
        kills: this.stats.kills,
        headshots: this.stats.headshots,
        accuracy,
        elapsedSec: Math.round(this.stats.elapsed)
      });
      if (window.AndroidBridge && window.AndroidBridge.onPlayerDead) {
        window.AndroidBridge.onPlayerDead(payload);
      }
    }
  }

  _render() {
    const eng = this.engine;
    const p = this.player;

    // Camera forward vector & smooth flashlight sway
    const swayX = Math.cos(p.bobPhase * 0.5) * 0.032;
    const swayY = Math.sin(p.bobPhase) * 0.024;
    const cp = Math.cos(p.pitch + swayY);
    const fx = -Math.sin(p.yaw + swayX) * cp;
    const fy = Math.sin(p.pitch + swayY);
    const fz = -Math.cos(p.yaw + swayX) * cp;

    eng.flashPos = [p.x, p.y - 0.05, p.z];
    eng.flashDir = [fx, fy, fz];
    eng.muzzlePos = [p.x + fx * 1.0, p.y + fy * 1.0, p.z + fz * 1.0];
    eng.muzzleIntensity = this.muzzleTimer > 0 ? 1.0 : 0.0;

    const shakeRoll = p.shake > 0 ? Math.sin(this.time * 55) * p.shake * 0.07 : 0;
    eng.beginFrame(p.x, p.y, p.z, p.yaw, p.pitch, shakeRoll, this.currentFov);

    // 1. Floor & Optional Ceiling
    const arenaSize = this.level.halfSize * 2;
    eng.drawMesh(eng.geo.floorTile, this.tex[this.level.floorTex], 0, 0, 0, 0, 0, 0, arenaSize, 1, arenaSize);
    if (this.level.hasCeiling) {
      eng.drawMesh(eng.geo.ceilTile, this.tex[this.level.ceilTex], 0, this.level.ceilingHeight, 0, Math.PI, 0, 0, arenaSize, 1, arenaSize, [0.55, 0.58, 0.6]);
    }

    // 2. Arena Walls, Pillars, Crates, Wrecked Cars, Lamps
    for (const b of this.level.boxes) {
      const geo = (b.w > 6 || b.d > 6) ? eng.geo.wallTile : eng.geo.box;
      eng.drawMesh(geo, this.tex[b.tex], b.x, b.y, b.z, 0, 0, 0, b.w, b.h, b.d, b.col, b.emi, 0);
    }

    // 3. Glowing Pickups (Herba Hijau & Kotak Peluru)
    for (const pk of this.pickups) {
      const py = 0.42 + Math.sin(pk.bob) * 0.1;
      if (pk.type === 'herb') {
        eng.drawMesh(eng.geo.box, this.tex.herb, pk.x, py, pk.z, 0.25, pk.bob, 0.15, 0.46, 0.46, 0.46, [1, 1, 1], [0.12, 0.55, 0.25], 0);
      } else {
        eng.drawMesh(eng.geo.box, this.tex.ammoBox, pk.x, py, pk.z, 0, pk.bob * 0.8, 0, 0.54, 0.36, 0.42, [1, 1, 1], [0.42, 0.32, 0.06], 0);
      }
    }

    // 4. Articulated Low-Poly 3D Zombies
    for (const z of this.zombies) {
      this._drawZombie(z);
    }

    // 5. Toxic Spit Projectiles
    for (const s of this.spits) {
      eng.drawMesh(eng.geo.box, this.tex.solidWhite, s.x, s.y, s.z, this.time * 6, this.time * 4, 0, 0.24, 0.24, 0.24, [0.6, 1, 0.2], [0.45, 0.95, 0.12], 0);
    }

    // 6. Blood Particles
    for (const pt of this.particles) {
      eng.drawMesh(eng.geo.box, this.tex.solidWhite, pt.x, pt.y, pt.z, pt.life * 8, pt.life * 6, 0, pt.size, pt.size, pt.size, [0.75, 0.05, 0.08], [0.35, 0.02, 0.03], 0);
    }

    // 7. 3D First-Person POV Weapon (skip model when Sniper Scope overlay covers screen)
    const activeW = this.getActiveWeapon();
    const isScoped = this.input.ads && activeW.isScope;
    if (!isScoped) {
      eng.beginWeaponPass();
      this._drawPOVWeapon(this.quickMeleeActive ? WEAPONS[0] : activeW);
    }

    // 8. Rain Canvas Overlay (Level 3)
    this._drawRain();
  }

  _drawZombie(z) {
    const eng = this.engine;
    const isBoss = z.type === 'boss';
    const isSpitter = z.type === 'spitter';
    const scale = isBoss ? 1.55 : (isSpitter ? 0.82 : 1.0);
    const fallTilt = z.dead ? (1 - z.deathTimer / 0.65) * 1.45 : 0;
    const baseY = z.dead ? -fallTilt * 0.4 : 0;
    const swing = Math.sin(z.walkPhase) * (z.type === 'runner' ? 0.55 : 0.32);
    const hit = z.hitFlash > 0 ? 0.75 : 0;
    const bodyTex = this.tex[z.tex];
    const faceTex = isBoss ? this.tex.bossFace : this.tex.zombieFace;
    const eyeGlow = isBoss ? [0.85, 0.06, 0.08] : [0.22, 0.06, 0.02];

    const sinY = Math.sin(z.yaw), cosY = Math.cos(z.yaw);
    const offset = (lx, ly, lz) => [
      z.x + lx * cosY + lz * sinY,
      baseY + ly,
      z.z - lx * sinY + lz * cosY
    ];

    // Torso
    const tPos = offset(0, (isSpitter ? 0.62 : 1.05) * scale, 0);
    eng.drawMesh(eng.geo.box, bodyTex, tPos[0], tPos[1], tPos[2],
      isSpitter ? 0.65 : fallTilt, z.yaw, 0,
      0.56 * scale, 0.72 * scale, 0.32 * scale, [1, 1, 1], null, hit);

    // Head with glowing eyes
    const hPos = offset(0, (isSpitter ? 1.02 : 1.62) * scale, (isSpitter ? 0.34 : 0.06) * scale);
    eng.drawMesh(eng.geo.box, faceTex, hPos[0], hPos[1], hPos[2],
      fallTilt, z.yaw, 0,
      0.38 * scale, 0.40 * scale, 0.38 * scale, [1, 1, 1], eyeGlow, hit);

    // Left & Right Legs
    const legH = (isSpitter ? 0.45 : 0.68) * scale;
    const lLeg = offset(-0.15 * scale, legH * 0.5, swing * 0.25 * scale);
    const rLeg = offset( 0.15 * scale, legH * 0.5, -swing * 0.25 * scale);
    eng.drawMesh(eng.geo.box, bodyTex, lLeg[0], lLeg[1], lLeg[2], swing * 0.5 + fallTilt, z.yaw, 0, 0.2 * scale, legH, 0.22 * scale, [0.75, 0.75, 0.75], null, hit);
    eng.drawMesh(eng.geo.box, bodyTex, rLeg[0], rLeg[1], rLeg[2], -swing * 0.5 + fallTilt, z.yaw, 0, 0.2 * scale, legH, 0.22 * scale, [0.75, 0.75, 0.75], null, hit);

    // Outstretched Zombie Arms
    const armY = (isSpitter ? 0.75 : 1.24) * scale;
    const lArm = offset(-0.38 * scale, armY, 0.32 * scale);
    const rArm = offset( 0.38 * scale, armY, 0.32 * scale);
    eng.drawMesh(eng.geo.box, bodyTex, lArm[0], lArm[1], lArm[2], -1.25 + swing * 0.25, z.yaw, 0, 0.17 * scale, 0.62 * scale, 0.17 * scale, [0.95, 0.95, 0.95], null, hit);
    eng.drawMesh(eng.geo.box, bodyTex, rArm[0], rArm[1], rArm[2], -1.25 - swing * 0.25, z.yaw, 0, 0.17 * scale, 0.62 * scale, 0.17 * scale, [0.95, 0.95, 0.95], null, hit);
  }

  _drawPOVWeapon(w) {
    const eng = this.engine;
    const bobX = Math.cos(this.player.bobPhase * 0.5) * 0.012;
    const bobY = Math.sin(this.player.bobPhase) * 0.01;
    const reloadDip = this.reloadTimer > 0 ? Math.sin(Math.min(1, this.reloadTimer / w.reloadTime) * Math.PI) * 0.28 : 0;
    const recZ = this.recoilAnim * 0.085;
    const recPitch = this.recoilAnim * 0.18;

    const adsLerp = this.input.ads ? 1.0 : 0.0;
    const baseX = (0.28 * (1 - adsLerp * 0.75)) + bobX;
    const baseY = (-0.25 + adsLerp * 0.07) + bobY - reloadDip;
    const baseZ = -0.58 + recZ;

    if (w.id === 'melee') {
      // Tactical Crowbar with diagonal swing animation
      const sw = Math.sin(this.meleeAnim * Math.PI);
      const cx = 0.32 - sw * 0.42 + bobX;
      const cy = -0.26 + sw * 0.14 + bobY;
      const cz = -0.52 - sw * 0.18;
      // Shaft
      eng.drawMesh(eng.geo.box, this.tex.crowbar, cx, cy, cz, -0.35 - sw * 1.1, 0.15 + sw * 0.9, 0.35 + sw * 0.8, 0.045, 0.52, 0.045);
      // Curved pry hook
      eng.drawMesh(eng.geo.box, this.tex.gunMetal, cx - 0.04, cy + 0.22, cz - 0.06, -0.8 - sw * 1.1, 0.15 + sw * 0.9, 0.35 + sw * 0.8, 0.048, 0.14, 0.12);
      // Gloved hand
      eng.drawMesh(eng.geo.box, this.tex.gunGrip, cx + 0.02, cy - 0.18, cz + 0.04, -0.3, 0, 0.2, 0.09, 0.11, 0.11);
      return;
    }

    // Gloved support & grip hand
    eng.drawMesh(eng.geo.box, this.tex.gunGrip, baseX, baseY - 0.09, baseZ + 0.12, recPitch, 0, 0, 0.075, 0.14, 0.095);

    if (w.id === 'pistol') {
      // Slide & Barrel
      eng.drawMesh(eng.geo.box, this.tex.gunMetal, baseX, baseY + 0.02, baseZ - 0.02, recPitch, 0, 0, 0.055, 0.07, 0.32);
      eng.drawMesh(eng.geo.box, this.tex.gunGrip, baseX, baseY - 0.06, baseZ + 0.08, recPitch + 0.2, 0, 0, 0.048, 0.13, 0.085);
    } else if (w.id === 'shotgun') {
      // Receiver + Long Barrel + Pump Grip
      eng.drawMesh(eng.geo.box, this.tex.gunMetal, baseX, baseY + 0.02, baseZ - 0.14, recPitch, 0, 0, 0.075, 0.09, 0.62);
      eng.drawMesh(eng.geo.box, this.tex.crate, baseX, baseY - 0.03, baseZ - 0.18 + this.recoilAnim * 0.06, recPitch, 0, 0, 0.085, 0.065, 0.24, [0.7, 0.55, 0.42]);
    } else if (w.id === 'rifle') {
      // Tactical Assault Rifle Receiver + Magazine + Barrel + Sight
      eng.drawMesh(eng.geo.box, this.tex.gunMetal, baseX, baseY + 0.02, baseZ - 0.12, recPitch, 0, 0, 0.072, 0.095, 0.58);
      eng.drawMesh(eng.geo.box, this.tex.gunGrip, baseX, baseY - 0.10, baseZ - 0.04, recPitch - 0.18, 0, 0, 0.045, 0.18, 0.075);
      eng.drawMesh(eng.geo.box, this.tex.gunMetal, baseX, baseY + 0.09, baseZ - 0.02, recPitch, 0, 0, 0.045, 0.055, 0.12);
    } else if (w.id === 'sniper') {
      // Long Precision Barrel + Elevated Scope
      eng.drawMesh(eng.geo.box, this.tex.gunMetal, baseX, baseY + 0.01, baseZ - 0.22, recPitch, 0, 0, 0.062, 0.08, 0.78);
      eng.drawMesh(eng.geo.box, this.tex.gunGrip, baseX, baseY + 0.095, baseZ - 0.08, recPitch, 0, 0, 0.056, 0.058, 0.28);
    }

    // Muzzle flash starburst quad
    if (this.muzzleTimer > 0) {
      eng.drawMesh(eng.geo.quad, this.tex.muzzle, baseX, baseY + 0.03, baseZ - 0.56, 0, 0, this.time * 40, 0.28, 0.28, 1, [1, 0.92, 0.6], [1.4, 0.95, 0.35], 0);
    }
  }

  _drawRain() {
    const ctx = this.rainCtx;
    ctx.clearRect(0, 0, this.rainCanvas.width, this.rainCanvas.height);
    if (!this.level || !this.level.hasRain || !this.running) return;
    const w = this.rainCanvas.width;
    const h = this.rainCanvas.height;
    const count = this.settings.quality === 'LOW' ? 32 : 65;
    ctx.strokeStyle = 'rgba(180, 205, 225, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const r = this.rainDrops[i];
      r.y = (r.y + r.speed * 0.026) % 1.0;
      r.x = (r.x - 0.003 + 1.0) % 1.0;
      const sx = r.x * w;
      const sy = r.y * h;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 4, sy + r.len);
    }
    ctx.stroke();
  }

  _loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;

    if (this.level && !this.paused && this.running) {
      this._update(dt);
      this._render();
    } else if (this.level) {
      // Still render static scene behind pause menu
      this._render();
    }

    requestAnimationFrame((nextTs) => this._loop(nextTs));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new DeadQuarantineGame();
  window.DQApp = {
    startLevel(levelId, settingsJson) {
      let cfg = null;
      try { cfg = settingsJson ? JSON.parse(settingsJson) : null; } catch (_) {}
      game.startLevel(levelId, cfg);
    },
    updateSettings(settingsJson) {
      try { game.applySettings(JSON.parse(settingsJson)); } catch (_) {}
    },
    setPaused(paused) {
      game.setPaused(paused);
    }
  };
});
