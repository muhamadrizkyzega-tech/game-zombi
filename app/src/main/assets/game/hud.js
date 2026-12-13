// Dead Quarantine — Bahasa Indonesia Survival Horror HUD, Animated EKG & Multi-Touch + Keyboard Controls
'use strict';

class SurvivalHUD {
  constructor(game) {
    this.game = game;

    this.ekgCanvas = document.getElementById('ekgCanvas');
    this.ekgCtx = this.ekgCanvas.getContext('2d');
    this.ekgStatus = document.getElementById('ekgStatus');
    this.hpNum = document.getElementById('hpNum');
    this.levelLabel = document.getElementById('levelLabel');
    this.remainLabel = document.getElementById('remainLabel');
    this.weaponName = document.getElementById('weaponName');
    this.ammoText = document.getElementById('ammoText');
    this.bossBarWrap = document.getElementById('bossBarWrap');
    this.bossBarFill = document.getElementById('bossBarFill');
    this.toastEl = document.getElementById('toastBox');
    this.crosshairEl = document.getElementById('crosshair');
    this.hitmarkerEl = document.getElementById('hitmarker');
    this.scopeOverlay = document.getElementById('scopeOverlay');
    this.vignetteEl = document.getElementById('damageVignette');
    this.adsBtn = document.getElementById('btnAds');
    this.autoBadge = document.getElementById('autoBadge');
    this.joyBase = document.getElementById('joyBase');
    this.joyKnob = document.getElementById('joyKnob');
    this.aimPad = document.getElementById('aimPad');
    this.weaponBar = document.getElementById('weaponBar');

    this.ekgPhase = 0;
    this.ekgPoints = new Float32Array(90);
    this.toastTimer = 0;
    this.hitTimer = 0;

    // Multi-touch state
    this.joyTouchId = null;
    this.joyOriginX = 0;
    this.joyOriginY = 0;
    this.aimTouchId = null;
    this.aimLastX = 0;
    this.aimLastY = 0;

    // Keyboard state (desktop testing)
    this.keys = {};

    this._buildWeaponBar();
    this._bindTouchControls();
    this._bindKeyboardMouse();
  }

  resize() {
    this.ekgCanvas.width = 144;
    this.ekgCanvas.height = 42;
  }

  _buildWeaponBar() {
    this.weaponBar.innerHTML = '';
    this.slotEls = WEAPONS.map((w, idx) => {
      const btn = document.createElement('button');
      btn.className = 'w-slot';
      btn.type = 'button';
      btn.innerHTML = `<span class="w-num">${w.slot}</span><span class="w-short">${w.shortName}</span>`;
      const select = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.game.audio.unlock();
        this.game.selectWeapon(idx);
      };
      btn.addEventListener('touchstart', select, { passive: false });
      btn.addEventListener('mousedown', select);
      this.weaponBar.appendChild(btn);
      return btn;
    });
  }

  _bindTouchControls() {
    const g = this.game;

    // 1. Virtual Analog Joystick (Left side)
    const maxR = 46;
    this.joyBase.addEventListener('touchstart', (e) => {
      e.preventDefault();
      g.audio.unlock();
      if (this.joyTouchId !== null) return;
      const t = e.changedTouches[0];
      this.joyTouchId = t.identifier;
      const rect = this.joyBase.getBoundingClientRect();
      this.joyOriginX = rect.left + rect.width / 2;
      this.joyOriginY = rect.top + rect.height / 2;
      this._updateJoystick(t.clientX, t.clientY, maxR);
    }, { passive: false });

    this.joyBase.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyTouchId) {
          this._updateJoystick(t.clientX, t.clientY, maxR);
        }
      }
    }, { passive: false });

    const endJoy = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyTouchId) {
          this.joyTouchId = null;
          g.input.moveX = 0;
          g.input.moveY = 0;
          this.joyKnob.style.transform = 'translate(0px, 0px)';
        }
      }
    };
    this.joyBase.addEventListener('touchend', endJoy);
    this.joyBase.addEventListener('touchcancel', endJoy);

    // 2. Touch-Drag Aim Zone (Center-Right open area)
    this.aimPad.addEventListener('touchstart', (e) => {
      e.preventDefault();
      g.audio.unlock();
      if (this.aimTouchId !== null) return;
      const t = e.changedTouches[0];
      this.aimTouchId = t.identifier;
      this.aimLastX = t.clientX;
      this.aimLastY = t.clientY;
    }, { passive: false });

    this.aimPad.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === this.aimTouchId) {
          const dx = t.clientX - this.aimLastX;
          const dy = t.clientY - this.aimLastY;
          this.aimLastX = t.clientX;
          this.aimLastY = t.clientY;
          const adsSlow = g.input.ads ? (g.getActiveWeapon().isScope ? 0.34 : 0.65) : 1.0;
          const sens = 0.0052 * g.settings.sensitivity * adsSlow;
          g.player.yaw -= dx * sens;
          g.player.pitch = Math.max(-1.15, Math.min(1.15, g.player.pitch - dy * sens));
        }
      }
    }, { passive: false });

    const endAim = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.aimTouchId) this.aimTouchId = null;
      }
    };
    this.aimPad.addEventListener('touchend', endAim);
    this.aimPad.addEventListener('touchcancel', endAim);

    // 3. Action Buttons (Right side)
    const btnFire = document.getElementById('btnFire');
    const fireDown = (e) => {
      e.preventDefault(); e.stopPropagation();
      g.audio.unlock();
      g.input.firing = true;
      g.tryFire(true);
    };
    const fireUp = (e) => {
      e.preventDefault();
      g.input.firing = false;
    };
    btnFire.addEventListener('touchstart', fireDown, { passive: false });
    btnFire.addEventListener('touchend', fireUp);
    btnFire.addEventListener('touchcancel', fireUp);
    btnFire.addEventListener('mousedown', fireDown);
    btnFire.addEventListener('mouseup', fireUp);

    const bindTap = (id, fn) => {
      const el = document.getElementById(id);
      const handler = (e) => {
        e.preventDefault(); e.stopPropagation();
        g.audio.unlock();
        fn();
      };
      el.addEventListener('touchstart', handler, { passive: false });
      el.addEventListener('mousedown', handler);
    };

    bindTap('btnAds', () => g.toggleADS());
    bindTap('btnMelee', () => g.triggerQuickMelee());
    bindTap('btnReload', () => g.startReload());
    bindTap('btnPause', () => {
      g.setPaused(true);
      if (window.AndroidBridge && window.AndroidBridge.onPauseRequested) {
        window.AndroidBridge.onPauseRequested();
      }
    });
    bindTap('autoBadge', () => {
      g.settings.autoFire = !g.settings.autoFire;
      this.syncSettings(g.settings);
      this.showToast(g.settings.autoFire ? 'TEMBAK OTOMATIS: AKTIF' : 'TEMBAK OTOMATIS: NONAKTIF', '#2ee58b');
      if (window.AndroidBridge && window.AndroidBridge.onAutoFireToggled) {
        window.AndroidBridge.onAutoFireToggled(g.settings.autoFire);
      }
    });
  }

  _updateJoystick(cx, cy, maxR) {
    let dx = cx - this.joyOriginX;
    let dy = cy - this.joyOriginY;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    this.joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.game.input.moveX = dx / maxR;
    this.game.input.moveY = -dy / maxR; // Up on joystick = forward (+1)
  }

  _bindKeyboardMouse() {
    const g = this.game;
    const syncKeys = () => {
      if (this.joyTouchId !== null) return;
      let mx = 0, my = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) my += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) my -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
      const len = Math.hypot(mx, my);
      g.input.moveX = len > 1 ? mx / len : mx;
      g.input.moveY = len > 1 ? my / len : my;
    };

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      syncKeys();
      if (e.code === 'Digit1') g.selectWeapon(0);
      if (e.code === 'Digit2') g.selectWeapon(1);
      if (e.code === 'Digit3') g.selectWeapon(2);
      if (e.code === 'Digit4') g.selectWeapon(3);
      if (e.code === 'Digit5') g.selectWeapon(4);
      if (e.code === 'KeyR') g.startReload();
      if (e.code === 'KeyV' || e.code === 'KeyF') g.triggerQuickMelee();
      if (e.code === 'KeyQ') g.toggleADS();
      if (e.code === 'Escape' && g.running && !g.paused) {
        g.setPaused(true);
        if (window.AndroidBridge && window.AndroidBridge.onPauseRequested) {
          window.AndroidBridge.onPauseRequested();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      syncKeys();
    });

    // Desktop mouse aim (supports both Pointer Lock and direct click-drag)
    let mouseDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;

    this.aimPad.addEventListener('mousedown', (e) => {
      g.audio.unlock();
      if (e.button === 0) {
        mouseDragging = true;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        if (document.pointerLockElement === this.aimPad) {
          g.input.firing = true;
          g.tryFire(true);
        }
      } else if (e.button === 2) {
        g.toggleADS();
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        mouseDragging = false;
        g.input.firing = false;
      }
    });
    window.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mousemove', (e) => {
      if (g.paused || !g.running) return;
      const sens = 0.0038 * g.settings.sensitivity * (g.input.ads ? 0.5 : 1.0);
      if (document.pointerLockElement === this.aimPad) {
        g.player.yaw -= e.movementX * sens;
        g.player.pitch = Math.max(-1.15, Math.min(1.15, g.player.pitch - e.movementY * sens));
      } else if (mouseDragging) {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        g.player.yaw -= dx * sens;
        g.player.pitch = Math.max(-1.15, Math.min(1.15, g.player.pitch - dy * sens));
      }
    });
  }

  syncSettings(s) {
    this.autoBadge.textContent = s.autoFire ? 'AUTO: AKTIF' : 'AUTO: MATI';
    this.autoBadge.classList.toggle('active', !!s.autoFire);
  }

  showLevelIntro(level) {
    this.levelLabel.textContent = `TAHAP ${level.id} • ${level.name.toUpperCase()}`;
    this.showToast(`TAHAP ${level.id}: ${level.name.toUpperCase()}`, '#eceff1');
  }

  showToast(msg, color = '#eceff1') {
    this.toastEl.textContent = msg;
    this.toastEl.style.color = color;
    this.toastEl.classList.add('show');
    this.toastTimer = 2.0;
  }

  showHitmarker(isHeadshot) {
    this.hitmarkerEl.classList.toggle('head', !!isHeadshot);
    this.hitmarkerEl.classList.add('show');
    this.hitTimer = 0.16;
  }

  updateAll() {
    this.updateWeaponUI();
    this.updateRemainingUI();
    this.updateScopeUI();
    this.syncSettings(this.game.settings);
  }

  updateWeaponUI() {
    const g = this.game;
    const w = g.getActiveWeapon();
    this.weaponName.textContent = w.name.toUpperCase();
    if (w.isMelee) {
      this.ammoText.textContent = '∞';
    } else {
      const st = g.ammoState[w.id] || { mag: 0, reserve: 0 };
      this.ammoText.textContent = `${st.mag} / ${st.reserve}`;
    }
    this.adsBtn.textContent = w.isScope ? 'TEROPONG' : 'BIDIK';
    this.slotEls.forEach((el, i) => el.classList.toggle('active', i === g.weaponIdx));
    this.updateScopeUI();
  }

  updateRemainingUI() {
    const g = this.game;
    const live = g.zombies.filter((z) => !z.dead).length;
    const rem = live + g.waveQueue.length;
    this.remainLabel.textContent = `ZOMBIE TERSISA: ${rem}`;
  }

  updateScopeUI() {
    const w = this.game.getActiveWeapon();
    const scoped = this.game.input.ads && w.isScope;
    this.scopeOverlay.classList.toggle('active', scoped);
    this.crosshairEl.style.opacity = scoped ? '0' : '1';
    this.adsBtn.classList.toggle('active', this.game.input.ads);
  }

  updateBossBar(boss) {
    if (boss && !boss.dead) {
      this.bossBarWrap.classList.add('show');
      const pct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
      this.bossBarFill.style.width = `${pct}%`;
    } else {
      this.bossBarWrap.classList.remove('show');
    }
  }

  tick(dt) {
    const g = this.game;

    // Toast & hitmarker decay
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastEl.classList.remove('show');
    }
    if (this.hitTimer > 0) {
      this.hitTimer -= dt;
      if (this.hitTimer <= 0) this.hitmarkerEl.classList.remove('show');
    }

    // Dynamic crosshair spread
    const gap = Math.round(7 + g.crosshairSpread + (g.input.ads ? -3 : 0));
    this.crosshairEl.style.setProperty('--gap', `${Math.max(3, gap)}px`);

    // Damage & Low-HP pulsing crimson vignette
    const hp = g.player.hp;
    const lowPulse = hp < 35 ? (0.35 + 0.25 * Math.sin(g.time * 6.5)) : (hp < 60 ? 0.14 : 0);
    const vigAlpha = Math.min(0.9, Math.max(lowPulse, g.player.damageFlash));
    this.vignetteEl.style.opacity = vigAlpha.toFixed(2);

    // Animated Resident Evil EKG Heartbeat Line (Sepenuhnya Bahasa Indonesia: AMAN / WASPADA / BAHAYA)
    let color = '#2ee58b';
    let label = 'AMAN';
    let speed = 1.25;
    if (hp < 30) {
      color = '#ff2e43'; label = 'BAHAYA'; speed = 2.65;
    } else if (hp < 65) {
      color = '#f5b731'; label = 'WASPADA'; speed = 1.85;
    }
    this.ekgStatus.textContent = label;
    this.ekgStatus.style.color = color;
    this.hpNum.textContent = `${Math.ceil(hp)}%`;
    this.hpNum.style.color = color;

    this.ekgPhase = (this.ekgPhase + dt * speed) % 1.0;
    // Shift buffer left
    for (let i = 0; i < this.ekgPoints.length - 1; i++) {
      this.ekgPoints[i] = this.ekgPoints[i + 1];
    }
    // Synthesize P-QRS-T heartbeat spike
    const ph = this.ekgPhase;
    let val = 0;
    if (ph > 0.12 && ph < 0.18) val = -0.22;
    else if (ph >= 0.18 && ph < 0.23) val = 0.95;
    else if (ph >= 0.23 && ph < 0.28) val = -0.52;
    else if (ph >= 0.36 && ph < 0.48) val = 0.28 * Math.sin(((ph - 0.36) / 0.12) * Math.PI);
    this.ekgPoints[this.ekgPoints.length - 1] = val;

    const ctx = this.ekgCtx;
    const cw = this.ekgCanvas.width, ch = this.ekgCanvas.height;
    ctx.clearRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, ch * 0.52); ctx.lineTo(cw, ch * 0.52);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < this.ekgPoints.length; i++) {
      const x = (i / (this.ekgPoints.length - 1)) * cw;
      const y = ch * 0.55 - this.ekgPoints[i] * (ch * 0.42);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

window.SurvivalHUD = SurvivalHUD;
