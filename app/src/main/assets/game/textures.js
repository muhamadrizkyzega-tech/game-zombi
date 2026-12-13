// Dead Quarantine — Procedural CanvasTexture Generator (100% Offline, Dark Grimy Horror Palette)
'use strict';

function buildProceduralTextures(engine) {
  function makeCanvas(size, drawFn, repeat = true) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    return engine.createCanvasTexture(c, repeat);
  }

  function addNoise(ctx, size, alpha = 28, count = 1800) {
    for (let i = 0; i < count; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = Math.floor(Math.random() * 60);
      ctx.fillStyle = `rgba(${v},${v},${v},${alpha / 255})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  function addBloodSplatter(ctx, x, y, r, alpha = 0.72) {
    ctx.fillStyle = `rgba(115, 8, 12, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = r * (0.6 + Math.random() * 1.4);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.15 + Math.random() * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
    // Blood drip
    ctx.fillRect(x - r * 0.16, y, r * 0.32, r * 2.8);
  }

  return {
    labWall: makeCanvas(256, (ctx, s) => {
      ctx.fillStyle = '#3c4347';
      ctx.fillRect(0, 0, s, s);
      // Grimy concrete panels
      ctx.strokeStyle = '#1b1f22';
      ctx.lineWidth = 3;
      for (let i = 0; i < s; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
      // Biohazard warning stripe along lower wall
      ctx.fillStyle = '#5c4b14';
      ctx.fillRect(0, s * 0.74, s, 20);
      ctx.fillStyle = '#161616';
      for (let x = -32; x < s + 32; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, s * 0.74);
        ctx.lineTo(x + 14, s * 0.74);
        ctx.lineTo(x + 4, s * 0.74 + 20);
        ctx.lineTo(x - 10, s * 0.74 + 20);
        ctx.closePath();
        ctx.fill();
      }
      // Rust & damp grime streaks
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = `rgba(42, 24, 14, ${0.15 + Math.random() * 0.2})`;
        ctx.fillRect(Math.random() * s, Math.random() * s * 0.6, 8 + Math.random() * 18, 40 + Math.random() * 90);
      }
      addBloodSplatter(ctx, 175, 110, 18, 0.75);
      addNoise(ctx, s, 35, 2200);
    }),

    labFloor: makeCanvas(256, (ctx, s) => {
      ctx.fillStyle = '#272c30';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#14171a';
      ctx.lineWidth = 2;
      for (let i = 0; i < s; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
      addBloodSplatter(ctx, 88, 142, 16, 0.65);
      addNoise(ctx, s, 32, 2000);
    }),

    asphalt: makeCanvas(256, (ctx, s) => {
      ctx.fillStyle = '#24272b';
      ctx.fillRect(0, 0, s, s);
      // Cracks
      ctx.strokeStyle = '#0f1114';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        let x = Math.random() * s, y = Math.random() * s;
        ctx.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          x += (Math.random() - 0.5) * 45;
          y += (Math.random() - 0.5) * 45;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Faded yellow road dash
      ctx.fillStyle = 'rgba(150, 128, 45, 0.42)';
      ctx.fillRect(s * 0.46, 20, s * 0.08, 96);
      addNoise(ctx, s, 45, 2600);
    }),

    cityWall: makeCanvas(256, (ctx, s) => {
      ctx.fillStyle = '#2f3033';
      ctx.fillRect(0, 0, s, s);
      // Dark weathered brick rows
      ctx.strokeStyle = '#191a1c';
      ctx.lineWidth = 2;
      for (let y = 0; y < s; y += 24) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
        const off = (y / 24) % 2 === 0 ? 0 : 24;
        for (let x = off; x < s; x += 48) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 24); ctx.stroke();
        }
      }
      // Dark boarded windows
      ctx.fillStyle = '#0d1014';
      ctx.fillRect(28, 36, 68, 84);
      ctx.fillRect(156, 36, 68, 84);
      ctx.fillStyle = '#3b2919';
      ctx.fillRect(22, 62, 80, 12);
      ctx.fillRect(150, 78, 80, 12);
      addNoise(ctx, s, 32, 1800);
    }),

    quarantineGround: makeCanvas(256, (ctx, s) => {
      ctx.fillStyle = '#1e2420';
      ctx.fillRect(0, 0, s, s);
      // Muddy wet concrete & puddles
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(14, 18, 22, 0.45)' : 'rgba(42, 46, 36, 0.35)';
        ctx.beginPath();
        ctx.ellipse(Math.random() * s, Math.random() * s, 24 + Math.random() * 34, 14 + Math.random() * 24, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      addBloodSplatter(ctx, 130, 110, 14, 0.5);
      addNoise(ctx, s, 40, 2200);
    }),

    crate: makeCanvas(128, (ctx, s) => {
      ctx.fillStyle = '#4e3c28';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#241a10';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(s - 6, s - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s - 6, 6); ctx.lineTo(6, s - 6); ctx.stroke();
      // Rust patches & hazard badge
      ctx.fillStyle = 'rgba(130, 48, 18, 0.45)';
      ctx.fillRect(14, 72, 42, 34);
      ctx.fillStyle = '#b8941f';
      ctx.fillRect(42, 46, 44, 36);
      ctx.fillStyle = '#1a1510';
      ctx.beginPath(); ctx.arc(64, 64, 11, 0, Math.PI * 2); ctx.fill();
      addNoise(ctx, s, 30, 800);
    }),

    rustCar: makeCanvas(128, (ctx, s) => {
      ctx.fillStyle = '#3b464c';
      ctx.fillRect(0, 0, s, s);
      // Rust blotches
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = `rgba(115, 48, 18, ${0.35 + Math.random() * 0.35})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 18 + Math.random() * 28, 12 + Math.random() * 22);
      }
      // Shattered window band
      ctx.fillStyle = '#11161a';
      ctx.fillRect(0, 18, s, 26);
      addBloodSplatter(ctx, 92, 86, 12, 0.65);
      addNoise(ctx, s, 30, 700);
    }),

    fence: makeCanvas(128, (ctx, s) => {
      ctx.fillStyle = '#25292d';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#505860';
      ctx.lineWidth = 3;
      for (let i = -s; i < s * 2; i += 16) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + s, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i + s, 0); ctx.lineTo(i, s); ctx.stroke();
      }
      ctx.fillStyle = '#6c2b16';
      ctx.fillRect(0, s - 16, s, 16);
      addNoise(ctx, s, 25, 600);
    }),

    zombieWalker: makeCanvas(128, (ctx, s) => {
      ctx.fillStyle = '#5d6b58';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#343b32';
      ctx.fillRect(0, s * 0.48, s, s * 0.52);
      addBloodSplatter(ctx, 64, 72, 22, 0.85);
      addBloodSplatter(ctx, 32, 34, 10, 0.6);
      addNoise(ctx, s, 35, 700);
    }),

    zombieRunner: makeCanvas(128, (ctx, s) => {
      ctx.fillStyle = '#735a54';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#2c2224';
      ctx.fillRect(0, s * 0.45, s, s * 0.55);
      addBloodSplatter(ctx, 64, 58, 28, 0.9);
      addNoise(ctx, s, 35, 700);
    }),

    zombieSpitter: makeCanvas(128, (ctx, s) => {
      ctx.fillStyle = '#4f6b3a';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = 'rgba(155, 220, 48, 0.65)';
        ctx.beginPath();
        ctx.arc(Math.random() * s, Math.random() * s, 5 + Math.random() * 8, 0, Math.PI * 2);
        ctx.fill();
      }
      addNoise(ctx, s, 28, 600);
    }),

    bossTyrant: makeCanvas(128, (ctx, s) => {
      ctx.fillStyle = '#33292d';
      ctx.fillRect(0, 0, s, s);
      // Exposed mutated crimson muscle & scar tissue
      ctx.strokeStyle = '#99151d';
      ctx.lineWidth = 4;
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * s, Math.random() * s);
        ctx.lineTo(Math.random() * s, Math.random() * s);
        ctx.stroke();
      }
      addBloodSplatter(ctx, 64, 64, 24, 0.8);
      addNoise(ctx, s, 38, 900);
    }),

    zombieFace: makeCanvas(64, (ctx, s) => {
      ctx.fillStyle = '#687561';
      ctx.fillRect(0, 0, s, s);
      // Sunken eye sockets
      ctx.fillStyle = '#150808';
      ctx.fillRect(10, 18, 16, 12);
      ctx.fillRect(38, 18, 16, 12);
      // Glowing pale yellow-red infected eyes
      ctx.fillStyle = '#ff4422';
      ctx.fillRect(15, 21, 6, 6);
      ctx.fillRect(43, 21, 6, 6);
      // Bloodied gaping mouth
      ctx.fillStyle = '#2d0609';
      ctx.fillRect(16, 40, 32, 16);
      ctx.fillStyle = '#c8c4a8';
      for (let x = 18; x < 46; x += 6) {
        ctx.fillRect(x, 40, 4, 5);
        ctx.fillRect(x, 51, 4, 5);
      }
      addBloodSplatter(ctx, 32, 54, 10, 0.8);
    }, false),

    bossFace: makeCanvas(64, (ctx, s) => {
      ctx.fillStyle = '#2a2024';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#0e0406';
      ctx.fillRect(8, 16, 18, 13);
      ctx.fillRect(38, 16, 18, 13);
      // Blazing red tyrant eyes
      ctx.fillStyle = '#ff1426';
      ctx.fillRect(12, 19, 10, 7);
      ctx.fillRect(42, 19, 10, 7);
      ctx.fillStyle = '#5a0910';
      ctx.fillRect(12, 38, 40, 18);
      ctx.fillStyle = '#e6dec8';
      for (let x = 14; x < 50; x += 6) {
        ctx.fillRect(x, 38, 4, 7);
      }
    }, false),

    gunMetal: makeCanvas(64, (ctx, s) => {
      ctx.fillStyle = '#2d3238';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(200,215,230,0.12)';
      for (let y = 0; y < s; y += 4) ctx.fillRect(0, y, s, 1);
      addNoise(ctx, s, 22, 300);
    }),

    gunGrip: makeCanvas(64, (ctx, s) => {
      ctx.fillStyle = '#1b1d20';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#272a2e';
      for (let y = 0; y < s; y += 6) {
        for (let x = 0; x < s; x += 6) {
          ctx.fillRect(x, y, 3, 3);
        }
      }
    }),

    crowbar: makeCanvas(64, (ctx, s) => {
      ctx.fillStyle = '#7c2020';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#5e646c';
      ctx.fillRect(0, 0, s, 18);
      addBloodSplatter(ctx, 32, 14, 12, 0.85);
      addNoise(ctx, s, 28, 300);
    }),

    herb: makeCanvas(64, (ctx, s) => {
      ctx.fillStyle = '#154d24';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#2ee578';
      ctx.beginPath(); ctx.ellipse(32, 32, 24, 12, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(32, 32, 24, 12, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a8ffcb';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(14, 48); ctx.lineTo(50, 16); ctx.stroke();
    }, false),

    ammoBox: makeCanvas(64, (ctx, s) => {
      ctx.fillStyle = '#334226';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#192212';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, s - 6, s - 6);
      // Brass ammo bullets icon
      ctx.fillStyle = '#e5b73b';
      for (let x = 16; x <= 42; x += 12) {
        ctx.fillRect(x, 22, 6, 22);
        ctx.fillStyle = '#c46a22';
        ctx.fillRect(x + 1, 16, 4, 6);
        ctx.fillStyle = '#e5b73b';
      }
    }, false),

    solidWhite: makeCanvas(16, (ctx, s) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, s, s);
    }, false),

    muzzle: makeCanvas(64, (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      g.addColorStop(0, 'rgba(255,255,220,1)');
      g.addColorStop(0.35, 'rgba(255,180,50,0.9)');
      g.addColorStop(0.75, 'rgba(255,80,10,0.35)');
      g.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    }, false)
  };
}

window.buildProceduralTextures = buildProceduralTextures;
