// Dead Quarantine — Procedural Web Audio API Sound Engine (100% Synthesized, Zero External Files)
'use strict';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.volume = 0.85;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
      this._buildNoiseBuffer();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  _buildNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = sr * 1.5;
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuf = buf;
  }

  _noise(dur, filterFreq, filterType, gainPeak, startOffset = 0, q = 1.0) {
    if (!this.ctx || !this.noiseBuf || this.volume <= 0.01) return;
    const now = this.ctx.currentTime + startOffset;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(filterFreq, now);
    flt.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainPeak, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    src.start(now, Math.random() * 0.4, dur + 0.02);
  }

  _osc(type, fStart, fEnd, dur, gainPeak, startOffset = 0) {
    if (!this.ctx || this.volume <= 0.01) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainPeak, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playWeapon(id) {
    this.unlock();
    if (id === 'melee') {
      this._noise(0.16, 700, 'bandpass', 0.35, 0, 1.8);
      this._osc('triangle', 220, 90, 0.14, 0.25);
    } else if (id === 'pistol') {
      this._noise(0.14, 1500, 'bandpass', 0.55, 0, 0.7);
      this._osc('triangle', 260, 55, 0.11, 0.5);
    } else if (id === 'shotgun') {
      this._noise(0.32, 650, 'lowpass', 0.9, 0, 0.8);
      this._osc('sawtooth', 150, 32, 0.24, 0.7);
      // Pump rack sound
      this._noise(0.06, 2200, 'bandpass', 0.22, 0.24, 3.0);
      this._noise(0.06, 2800, 'bandpass', 0.24, 0.33, 3.0);
    } else if (id === 'rifle') {
      this._noise(0.09, 1900, 'bandpass', 0.48, 0, 0.9);
      this._osc('sawtooth', 210, 62, 0.08, 0.38);
    } else if (id === 'sniper') {
      this._noise(0.45, 1100, 'lowpass', 0.95, 0, 0.5);
      this._noise(0.18, 3200, 'highpass', 0.45, 0, 0.8);
      this._osc('sawtooth', 180, 28, 0.32, 0.75);
      // Bolt action click
      this._osc('square', 920, 620, 0.04, 0.12, 0.42);
      this._osc('square', 720, 1100, 0.04, 0.12, 0.52);
    }
  }

  playMeleeHit() {
    this.unlock();
    this._osc('sine', 140, 42, 0.15, 0.65);
    this._noise(0.12, 900, 'bandpass', 0.45, 0, 1.2);
  }

  playReload() {
    this.unlock();
    this._osc('square', 540, 320, 0.05, 0.16, 0.0);
    this._noise(0.06, 2400, 'bandpass', 0.2, 0.18, 2.5);
    this._osc('square', 680, 960, 0.06, 0.18, 0.45);
  }

  playEmpty() {
    this.unlock();
    this._osc('square', 1100, 700, 0.03, 0.14);
  }

  playHeadshot() {
    this.unlock();
    this._noise(0.09, 2600, 'bandpass', 0.42, 0, 1.5);
    this._osc('triangle', 980, 420, 0.08, 0.28);
  }

  playZombieGroan(isBoss = false) {
    if (!this.ctx || this.volume <= 0.01) return;
    const base = isBoss ? 68 : 105 + Math.random() * 45;
    const dur = isBoss ? 0.85 : 0.45 + Math.random() * 0.25;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.linearRampToValueAtTime(base * 0.68, now + dur);

    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(isBoss ? 260 : 420, now);
    flt.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(isBoss ? 0.34 : 0.16, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  playPlayerHit() {
    this.unlock();
    this._osc('sawtooth', 130, 38, 0.22, 0.6);
    this._noise(0.18, 520, 'lowpass', 0.55);
  }

  playFootstep() {
    if (!this.ctx || this.volume <= 0.01) return;
    this._noise(0.055, 360 + Math.random() * 140, 'lowpass', 0.11);
  }

  playHeartbeat(critical) {
    if (!this.ctx || this.volume <= 0.01) return;
    const amp = critical ? 0.42 : 0.22;
    this._osc('sine', 76, 36, 0.13, amp, 0.0);
    this._osc('sine', 64, 32, 0.15, amp * 0.8, 0.18);
  }

  playPickup(isHerb) {
    this.unlock();
    if (isHerb) {
      this._osc('sine', 520, 780, 0.14, 0.22, 0.0);
      this._osc('sine', 780, 1040, 0.18, 0.22, 0.11);
    } else {
      this._osc('triangle', 420, 620, 0.08, 0.22, 0.0);
      this._osc('triangle', 620, 820, 0.09, 0.2, 0.08);
    }
  }

  playThunder() {
    if (!this.ctx || this.volume <= 0.01) return;
    this._noise(1.15, 220, 'lowpass', 0.52, 0.0, 0.6);
    this._osc('sine', 65, 26, 0.9, 0.35, 0.05);
  }
}

window.SoundEngine = SoundEngine;
