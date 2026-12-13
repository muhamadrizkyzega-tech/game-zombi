// Dead Quarantine — Lightweight WebGL 3D Engine (Mali-G57 Optimized, Zero External Dependencies)
'use strict';

const M4 = {
  create() {
    const m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  },
  identity(out) {
    out.fill(0);
    out[0] = out[5] = out[10] = out[15] = 1;
    return out;
  },
  perspective(out, fovyRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovyRad * 0.5);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  },
  multiply(out, a, b) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];
    let b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3];
    out[0] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[1] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[2] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[3] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[4]; b1 = b[5]; b2 = b[6]; b3 = b[7];
    out[4] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[5] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[6] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[7] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[8]; b1 = b[9]; b2 = b[10]; b3 = b[11];
    out[8] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[9] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[10] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[11] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    b0 = b[12]; b1 = b[13]; b2 = b[14]; b3 = b[15];
    out[12] = b0 * a00 + b1 * a10 + b2 * a20 + b3 * a30;
    out[13] = b0 * a01 + b1 * a11 + b2 * a21 + b3 * a31;
    out[14] = b0 * a02 + b1 * a12 + b2 * a22 + b3 * a32;
    out[15] = b0 * a03 + b1 * a13 + b2 * a23 + b3 * a33;
    return out;
  },
  // Compose T * Ry * Rx * Rz * S
  compose(out, px, py, pz, rx, ry, rz, sx, sy, sz) {
    const cx = Math.cos(rx), sxr = Math.sin(rx);
    const cy = Math.cos(ry), syr = Math.sin(ry);
    const cz = Math.cos(rz), szr = Math.sin(rz);

    const r00 = cy * cz + syr * sxr * szr;
    const r01 = cz * syr * sxr - cy * szr;
    const r02 = cx * syr;

    const r10 = cx * szr;
    const r11 = cx * cz;
    const r12 = -sxr;

    const r20 = -syr * cz + cy * sxr * szr;
    const r21 = syr * szr + cy * sxr * cz;
    const r22 = cy * cx;

    out[0] = r00 * sx; out[1] = r10 * sx; out[2] = r20 * sx; out[3] = 0;
    out[4] = r01 * sy; out[5] = r11 * sy; out[6] = r21 * sy; out[7] = 0;
    out[8] = r02 * sz; out[9] = r12 * sz; out[10] = r22 * sz; out[11] = 0;
    out[12] = px;      out[13] = py;      out[14] = pz;      out[15] = 1;
    return out;
  },
  // FPS view matrix from position + yaw + pitch
  fpsView(out, px, py, pz, yaw, pitch, roll) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);

    // Forward (-Z in camera space)
    const fx = -sy * cp;
    const fy = sp;
    const fz = -cy * cp;

    // Right
    let rx = cy;
    let ry = 0;
    let rz = -sy;

    // Up = cross(right, forward)
    let ux = ry * fz - rz * fy;
    let uy = rz * fx - rx * fz;
    let uz = rx * fy - ry * fx;

    // Apply subtle roll for damage shake / strafe tilt
    if (sr !== 0) {
      const nrx = rx * cr + ux * sr;
      const nry = ry * cr + uy * sr;
      const nrz = rz * cr + uz * sr;
      const nux = ux * cr - rx * sr;
      const nuy = uy * cr - ry * sr;
      const nuz = uz * cr - rz * sr;
      rx = nrx; ry = nry; rz = nrz;
      ux = nux; uy = nuy; uz = nuz;
    }

    out[0] = rx;  out[1] = ux;  out[2] = -fx;  out[3] = 0;
    out[4] = ry;  out[5] = uy;  out[6] = -fy;  out[7] = 0;
    out[8] = rz;  out[9] = uz;  out[10] = -fz; out[11] = 0;
    out[12] = -(rx * px + ry * py + rz * pz);
    out[13] = -(ux * px + uy * py + uz * pz);
    out[14] = (fx * px + fy * py + fz * pz);
    out[15] = 1;
    return out;
  }
};

class WebGLEngine {
  constructor(canvas) {
    this.canvas = canvas;
    const opts = {
      alpha: false,
      antialias: false, // Faster on Mali-G57
      depth: true,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
      preserveDrawingBuffer: false
    };
    const gl =
      canvas.getContext('webgl', opts) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) throw new Error('WebGL tidak didukung pada perangkat ini.');
    this.gl = gl;

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    }, false);

    this.maxPixelRatio = 1.25;
    this.fovDeg = 68;
    this.width = 1;
    this.height = 1;

    this.projMatrix = M4.create();
    this.viewMatrix = M4.create();
    this.vpMatrix = M4.create();
    this.modelMatrix = M4.create();
    this.mvpMatrix = M4.create();
    this.weaponProj = M4.create();
    this.identityMat = M4.create();

    this.fogColor = [0.025, 0.03, 0.035];
    this.fogDensity = 0.085;
    this.ambientColor = [0.09, 0.095, 0.11];
    this.flashPos = [0, 1.65, 0];
    this.flashDir = [0, 0, -1];
    this.flashColor = [1.05, 0.98, 0.86];
    this.flashRange = 24.0;
    this.muzzlePos = [0, 0, 0];
    this.muzzleIntensity = 0.0;
    this.beaconPos = [0, 3.0, 0];
    this.beaconColor = [1.0, 0.08, 0.08];
    this.beaconIntensity = 0.0;
    this.lightningBoost = 0.0;

    this._initShaders();
    this._initBaseGeometries();

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.resize();
  }

  _initShaders() {
    const gl = this.gl;
    const vsSrc = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUV;

      uniform mat4 uModel;
      uniform mat4 uVP;

      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec2 vUV;

      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vWorldPos = wp.xyz;
        vWorldNorm = normalize(mat3(uModel) * aNorm);
        vUV = aUV;
        gl_Position = uVP * wp;
      }
    `;

    // Single-pass survival horror shader: FogExp2 + Dim Ambient + Flashlight SpotLight + Muzzle Flash PointLight + Emergency Beacon
    const fsSrc = `
      precision mediump float;

      varying vec3 vWorldPos;
      varying vec3 vWorldNorm;
      varying vec2 vUV;

      uniform sampler2D uTex;
      uniform vec3 uColor;
      uniform vec3 uEmissive;
      uniform float uFlashHit;
      uniform float uUseFog;

      uniform vec3 uCamPos;
      uniform vec3 uAmbient;
      uniform vec3 uFlashPos;
      uniform vec3 uFlashDir;
      uniform vec3 uFlashColor;
      uniform float uFlashRange;

      uniform vec3 uMuzzlePos;
      uniform float uMuzzleInt;

      uniform vec3 uBeaconPos;
      uniform vec3 uBeaconColor;
      uniform float uBeaconInt;
      uniform float uLightning;

      uniform vec3 uFogColor;
      uniform float uFogDensity;

      void main() {
        vec4 texel = texture2D(uTex, vUV);
        if (texel.a < 0.15) discard;
        vec3 baseCol = texel.rgb * uColor;
        vec3 N = normalize(vWorldNorm);

        // Ambient + optional storm lightning boost
        vec3 light = uAmbient + vec3(uLightning * 0.55, uLightning * 0.62, uLightning * 0.78);

        // Flashlight SpotLight (camera-bound)
        vec3 toFrag = vWorldPos - uFlashPos;
        float distF = length(toFrag);
        vec3 Lf = -toFrag / max(distF, 0.001);
        float spotCos = dot(normalize(toFrag), normalize(uFlashDir));
        float cone = smoothstep(0.76, 0.94, spotCos);
        float attenF = clamp(1.0 - distF / uFlashRange, 0.0, 1.0);
        attenF = attenF * attenF;
        float ndlF = max(dot(N, Lf), 0.22); // slight wrap for readability
        light += uFlashColor * cone * attenF * ndlF * 1.45;

        // Brief Muzzle Flash PointLight
        if (uMuzzleInt > 0.01) {
          vec3 toM = uMuzzlePos - vWorldPos;
          float dM = length(toM);
          float attM = clamp(1.0 - dM / 9.5, 0.0, 1.0);
          float ndlM = max(dot(N, toM / max(dM, 0.001)), 0.25);
          light += vec3(1.0, 0.72, 0.35) * (attM * attM * ndlM * uMuzzleInt * 1.6);
        }

        // Level emergency red beacon / street lamp accent
        if (uBeaconInt > 0.01) {
          vec3 toB = uBeaconPos - vWorldPos;
          float dB = length(toB);
          float attB = clamp(1.0 - dB / 15.0, 0.0, 1.0);
          float ndlB = max(dot(N, toB / max(dB, 0.001)), 0.2);
          light += uBeaconColor * (attB * attB * ndlB * uBeaconInt);
        }

        vec3 col = baseCol * light + uEmissive;
        col = mix(col, vec3(0.95, 0.18, 0.15), uFlashHit);

        // Exponential Squared Fog (THREE.FogExp2 equivalent)
        if (uUseFog > 0.5) {
          float camDist = length(vWorldPos - uCamPos);
          float fogFactor = 1.0 - exp(-pow(camDist * uFogDensity, 2.0));
          fogFactor = clamp(fogFactor, 0.0, 1.0);
          vec3 dynFog = uFogColor + vec3(uLightning * 0.22, uLightning * 0.25, uLightning * 0.32);
          col = mix(col, dynFog, fogFactor);
        }

        gl_FragColor = vec4(col, texel.a);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(s));
      }
      return s;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog));
    }
    this.program = prog;
    gl.useProgram(prog);

    this.loc = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNorm: gl.getAttribLocation(prog, 'aNorm'),
      aUV: gl.getAttribLocation(prog, 'aUV'),
      uModel: gl.getUniformLocation(prog, 'uModel'),
      uVP: gl.getUniformLocation(prog, 'uVP'),
      uTex: gl.getUniformLocation(prog, 'uTex'),
      uColor: gl.getUniformLocation(prog, 'uColor'),
      uEmissive: gl.getUniformLocation(prog, 'uEmissive'),
      uFlashHit: gl.getUniformLocation(prog, 'uFlashHit'),
      uUseFog: gl.getUniformLocation(prog, 'uUseFog'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uAmbient: gl.getUniformLocation(prog, 'uAmbient'),
      uFlashPos: gl.getUniformLocation(prog, 'uFlashPos'),
      uFlashDir: gl.getUniformLocation(prog, 'uFlashDir'),
      uFlashColor: gl.getUniformLocation(prog, 'uFlashColor'),
      uFlashRange: gl.getUniformLocation(prog, 'uFlashRange'),
      uMuzzlePos: gl.getUniformLocation(prog, 'uMuzzlePos'),
      uMuzzleInt: gl.getUniformLocation(prog, 'uMuzzleInt'),
      uBeaconPos: gl.getUniformLocation(prog, 'uBeaconPos'),
      uBeaconColor: gl.getUniformLocation(prog, 'uBeaconColor'),
      uBeaconInt: gl.getUniformLocation(prog, 'uBeaconInt'),
      uLightning: gl.getUniformLocation(prog, 'uLightning'),
      uFogColor: gl.getUniformLocation(prog, 'uFogColor'),
      uFogDensity: gl.getUniformLocation(prog, 'uFogDensity')
    };
  }

  _uploadGeometry(positions, normals, uvs, indices) {
    const gl = this.gl;
    const pBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const nBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);

    const uBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);

    const iBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    return { pBuf, nBuf, uBuf, iBuf, count: indices.length };
  }

  createBoxGeometry(uvX = 1, uvY = 1) {
    // Unit cube [-0.5..0.5]
    const p = [
      // Front (+Z)
      -0.5,-0.5, 0.5,  0.5,-0.5, 0.5,  0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
      // Back (-Z)
       0.5,-0.5,-0.5, -0.5,-0.5,-0.5, -0.5, 0.5,-0.5,  0.5, 0.5,-0.5,
      // Top (+Y)
      -0.5, 0.5, 0.5,  0.5, 0.5, 0.5,  0.5, 0.5,-0.5, -0.5, 0.5,-0.5,
      // Bottom (-Y)
      -0.5,-0.5,-0.5,  0.5,-0.5,-0.5,  0.5,-0.5, 0.5, -0.5,-0.5, 0.5,
      // Right (+X)
       0.5,-0.5, 0.5,  0.5,-0.5,-0.5,  0.5, 0.5,-0.5,  0.5, 0.5, 0.5,
      // Left (-X)
      -0.5,-0.5,-0.5, -0.5,-0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5,-0.5
    ];
    const n = [
      0,0,1, 0,0,1, 0,0,1, 0,0,1,
      0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
      0,1,0, 0,1,0, 0,1,0, 0,1,0,
      0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
      1,0,0, 1,0,0, 1,0,0, 1,0,0,
      -1,0,0, -1,0,0, -1,0,0, -1,0,0
    ];
    const u = [];
    for (let f = 0; f < 6; f++) {
      u.push(0, uvY, uvX, uvY, uvX, 0, 0, 0);
    }
    const idx = [];
    for (let f = 0; f < 6; f++) {
      const o = f * 4;
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return this._uploadGeometry(p, n, u, idx);
  }

  createPlaneGeometry(uvX = 1, uvY = 1) {
    const p = [-0.5, 0, 0.5,  0.5, 0, 0.5,  0.5, 0, -0.5,  -0.5, 0, -0.5];
    const n = [0,1,0, 0,1,0, 0,1,0, 0,1,0];
    const u = [0, uvY, uvX, uvY, uvX, 0, 0, 0];
    const idx = [0, 1, 2, 0, 2, 3];
    return this._uploadGeometry(p, n, u, idx);
  }

  createQuadGeometry() {
    const p = [-0.5,-0.5,0, 0.5,-0.5,0, 0.5,0.5,0, -0.5,0.5,0];
    const n = [0,0,1, 0,0,1, 0,0,1, 0,0,1];
    const u = [0,1, 1,1, 1,0, 0,0];
    const idx = [0,1,2, 0,2,3];
    return this._uploadGeometry(p, n, u, idx);
  }

  _initBaseGeometries() {
    this.geo = {
      box: this.createBoxGeometry(1, 1),
      wallTile: this.createBoxGeometry(3, 1.5),
      floorTile: this.createPlaneGeometry(18, 18),
      ceilTile: this.createPlaneGeometry(14, 14),
      quad: this.createQuadGeometry()
    };
    this._boundGeo = null;
    this._boundTex = null;
  }

  createCanvasTexture(canvas, repeat = true) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }

  setQuality(quality) {
    // Low: 0.85x DPR for ultra smooth FPS; Medium: capped at 1.25x DPR for Mali-G57
    this.maxPixelRatio = quality === 'LOW' ? 0.85 : 1.25;
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxPixelRatio);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.width = w;
    this.height = h;
    this.gl.viewport(0, 0, w, h);
  }

  beginFrame(camX, camY, camZ, yaw, pitch, roll, fovDeg) {
    const gl = this.gl;
    this.fovDeg = fovDeg;
    const aspect = this.width / Math.max(1, this.height);
    M4.perspective(this.projMatrix, (fovDeg * Math.PI) / 180, aspect, 0.08, 72.0);
    M4.fpsView(this.viewMatrix, camX, camY, camZ, yaw, pitch, roll);
    M4.multiply(this.vpMatrix, this.projMatrix, this.viewMatrix);

    const lb = this.lightningBoost;
    gl.clearColor(
      Math.min(1, this.fogColor[0] + lb * 0.22),
      Math.min(1, this.fogColor[1] + lb * 0.25),
      Math.min(1, this.fogColor[2] + lb * 0.32),
      1.0
    );
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    gl.useProgram(this.program);
    const L = this.loc;
    gl.uniformMatrix4fv(L.uVP, false, this.vpMatrix);
    gl.uniform3f(L.uCamPos, camX, camY, camZ);
    gl.uniform3fv(L.uAmbient, this.ambientColor);
    gl.uniform3fv(L.uFlashPos, this.flashPos);
    gl.uniform3fv(L.uFlashDir, this.flashDir);
    gl.uniform3fv(L.uFlashColor, this.flashColor);
    gl.uniform1f(L.uFlashRange, this.flashRange);
    gl.uniform3fv(L.uMuzzlePos, this.muzzlePos);
    gl.uniform1f(L.uMuzzleInt, this.muzzleIntensity);
    gl.uniform3fv(L.uBeaconPos, this.beaconPos);
    gl.uniform3fv(L.uBeaconColor, this.beaconColor);
    gl.uniform1f(L.uBeaconInt, this.beaconIntensity);
    gl.uniform1f(L.uLightning, lb);
    gl.uniform3fv(L.uFogColor, this.fogColor);
    gl.uniform1f(L.uFogDensity, this.fogDensity);
    gl.uniform1f(L.uUseFog, 1.0);
    gl.uniform1i(L.uTex, 0);

    this._boundGeo = null;
    this._boundTex = null;
  }

  beginWeaponPass() {
    const gl = this.gl;
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const aspect = this.width / Math.max(1, this.height);
    M4.perspective(this.weaponProj, (56 * Math.PI) / 180, aspect, 0.02, 10.0);
    const L = this.loc;
    gl.uniformMatrix4fv(L.uVP, false, this.weaponProj);
    gl.uniform1f(L.uUseFog, 0.0);
    // Warm close flashlight + ambient for POV hands & weapon
    gl.uniform3f(L.uAmbient, 0.28, 0.30, 0.34);
    gl.uniform3f(L.uFlashPos, -0.25, 0.15, 0.5);
    gl.uniform3f(L.uFlashDir, 0.1, -0.05, -1.0);
    gl.uniform1f(L.uFlashRange, 6.0);
    gl.uniform3f(L.uMuzzlePos, 0.15, -0.05, -0.75);
    gl.uniform1f(L.uBeaconInt, 0.0);
  }

  drawMesh(geo, tex, px, py, pz, rx, ry, rz, sx, sy, sz, color, emissive, flashHit) {
    const gl = this.gl;
    const L = this.loc;
    if (this._boundGeo !== geo) {
      gl.bindBuffer(gl.ARRAY_BUFFER, geo.pBuf);
      gl.enableVertexAttribArray(L.aPos);
      gl.vertexAttribPointer(L.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, geo.nBuf);
      gl.enableVertexAttribArray(L.aNorm);
      gl.vertexAttribPointer(L.aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, geo.uBuf);
      gl.enableVertexAttribArray(L.aUV);
      gl.vertexAttribPointer(L.aUV, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, geo.iBuf);
      this._boundGeo = geo;
    }
    if (this._boundTex !== tex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      this._boundTex = tex;
    }

    M4.compose(this.modelMatrix, px, py, pz, rx, ry, rz, sx, sy, sz);
    gl.uniformMatrix4fv(L.uModel, false, this.modelMatrix);
    gl.uniform3f(L.uColor, color ? color[0] : 1, color ? color[1] : 1, color ? color[2] : 1);
    gl.uniform3f(L.uEmissive, emissive ? emissive[0] : 0, emissive ? emissive[1] : 0, emissive ? emissive[2] : 0);
    gl.uniform1f(L.uFlashHit, flashHit || 0);
    gl.drawElements(gl.TRIANGLES, geo.count, gl.UNSIGNED_SHORT, 0);
  }
}

window.M4 = M4;
window.WebGLEngine = WebGLEngine;
