// Vạn Kiếp Tu Tiên — Ultra-Lightweight Xianxia VFX Module (Optimized for Integrated / No-GPU PCs)
// Uses cached procedural CanvasTextures + additive 2-4 triangle billboards & ribbons (zero post-processing).
import * as THREE from 'three';

let _glowTex = null;
let _shadowTex = null;
const _baguaCache = new Map();

// Detect whether the machine has an integrated/software GPU (no dedicated graphics card)
export function detectLowPowerGPU(renderer) {
  try {
    const gl = renderer?.getContext?.();
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const r = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      if (/intel|uhd|iris|hd graphics|swiftshader|llvmpipe|microsoft basic|mesa|mali|adreno|radeon\(tm\) graphics|vega/.test(r)) {
        // Distinguish discrete Radeon RX / RTX / GTX from onboard Radeon Graphics / Intel UHD
        if (!/rtx|gtx|rx\s?\d{3,4}|radeon pro|quadro|arc\s?a\d/.test(r)) return true;
      }
    }
    return (navigator.hardwareConcurrency || 4) <= 4;
  } catch {
    return true;
  }
}

// Soft radial luminous pearl texture for qi particles & sparks (eliminates square pixel dots!)
export function getSoftGlowTex() {
  if (_glowTex) return _glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,248,225,0.85)');
  g.addColorStop(0.62, 'rgba(230,210,165,0.25)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  _glowTex = new THREE.CanvasTexture(c);
  _glowTex.colorSpace = THREE.SRGBColorSpace;
  return _glowTex;
}

// Ultra-cheap soft ground contact shadow blob (2 triangles — replaces costly shadowMaps on no-GPU PCs!)
export function getShadowBlobTex() {
  if (_shadowTex) return _shadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(5,10,11,0.52)');
  g.addColorStop(0.55, 'rgba(5,10,11,0.22)');
  g.addColorStop(1, 'rgba(5,10,11,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  _shadowTex = new THREE.CanvasTexture(c);
  return _shadowTex;
}

export function createGroundShadowBlob(radius = 0.65) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: getShadowBlobTex(), transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.015;
  return m;
}

// Crisp procedurally drawn Xianxia Bagua & Lotus Dharma Formation Rune Circle (2 triangles, 0 GPU overhead!)
export function getBaguaRuneTex(hex = '#e2c27e') {
  if (_baguaCache.has(hex)) return _baguaCache.get(hex);
  const S = 512, C = S / 2;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const ctx = cv.getContext('2d');

  // Subtle radial qi glow in center
  const bg = ctx.createRadialGradient(C, C, 18, C, C, 240);
  bg.addColorStop(0, hex + '28');
  bg.addColorStop(0.55, hex + '12');
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  ctx.strokeStyle = hex;
  ctx.fillStyle = hex;
  ctx.lineCap = 'round';

  // Concentric fine rings
  const rings = [
    [234, 2.6, 0.85],
    [220, 1.2, 0.55],
    [170, 2.2, 0.82],
    [158, 1.0, 0.45],
    [82, 1.8, 0.72],
  ];
  for (const [r, w, a] of rings) {
    ctx.globalAlpha = a;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(C, C, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Octagonal Bagua frame & 8 classic trigrams (Càn, Khôn, Chấn, Tốn, Khảm, Ly, Cấn, Đoài)
  const trigrams = [
    [1, 1, 1], [0, 0, 0], [1, 0, 0], [0, 1, 1],
    [0, 1, 0], [1, 0, 1], [0, 0, 1], [1, 1, 0],
  ];
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const x = C + Math.cos(ang) * 158;
    const y = C + Math.sin(ang) * 158;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineWidth = 1.6;
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    ctx.save();
    ctx.translate(C, C);
    ctx.rotate(ang);
    // Draw 3 trigram bars between r=178 and r=210
    ctx.lineWidth = 4.2;
    ctx.globalAlpha = 0.86;
    for (let b = 0; b < 3; b++) {
      const y = -(182 + b * 11);
      if (trigrams[i][b]) {
        ctx.beginPath();
        ctx.moveTo(-22, y);
        ctx.lineTo(22, y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-22, y);
        ctx.lineTo(-5, y);
        ctx.moveTo(5, y);
        ctx.lineTo(22, y);
        ctx.stroke();
      }
    }
    // Delicate inner lotus petal
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.quadraticCurveTo(28, -118, 0, -152);
    ctx.quadraticCurveTo(-28, -118, 0, -82);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle Taiji Yin-Yang center emblem
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(C, C, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(C, C - 23, 23, -Math.PI / 2, Math.PI / 2);
  ctx.arc(C, C + 23, 23, -Math.PI / 2, Math.PI / 2, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(C, C - 23, 5, 0, Math.PI * 2);
  ctx.arc(C, C + 23, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  _baguaCache.set(hex, tex);
  return tex;
}

export function createBaguaDisc(radius = 1.35, hex = '#e2c27e', opacity = 0.82) {
  const mat = new THREE.MeshBasicMaterial({
    map: getBaguaRuneTex(hex),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  m.rotation.x = -Math.PI / 2;
  return m;
}

// Ethereal Sword-Qi Blade Glow (just 2 crossed additive planes = 4 triangles, super fast!)
let _bladeGlowTex = null;
function getBladeGlowTex() {
  if (_bladeGlowTex) return _bladeGlowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Soft horizontal falloff + soft tip & base fade
  const gx = ctx.createLinearGradient(0, 0, 64, 0);
  gx.addColorStop(0, 'rgba(255,255,255,0)');
  gx.addColorStop(0.32, 'rgba(255,255,255,0.28)');
  gx.addColorStop(0.5, 'rgba(255,255,255,0.92)');
  gx.addColorStop(0.68, 'rgba(255,255,255,0.28)');
  gx.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gx;
  ctx.fillRect(0, 0, 64, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const gy = ctx.createLinearGradient(0, 0, 0, 256);
  gy.addColorStop(0, 'rgba(255,255,255,0)');
  gy.addColorStop(0.14, 'rgba(255,255,255,1)');
  gy.addColorStop(0.86, 'rgba(255,255,255,0.95)');
  gy.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gy;
  ctx.fillRect(0, 0, 64, 256);

  _bladeGlowTex = new THREE.CanvasTexture(c);
  _bladeGlowTex.colorSpace = THREE.SRGBColorSpace;
  return _bladeGlowTex;
}

export function createBladeAura(bladeLength = 0.9, bladeWidth = 0.04, colorHex = 0x7de8cb) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    map: getBladeGlowTex(),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const geo = new THREE.PlaneGeometry(bladeWidth * 4.4, bladeLength * 1.18);
  const p1 = new THREE.Mesh(geo, mat);
  const p2 = new THREE.Mesh(geo, mat);
  p2.rotation.y = Math.PI / 2;
  grp.add(p1, p2);
  grp.userData.auraMat = mat;
  return grp;
}

// Gorgeous Calligraphic Donghua Sword-Qi Slash Wave (sweeping brush streaks + hot core + ember spray!)
let _slashTex = null;
function getSlashTex() {
  if (_slashTex) return _slashTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  // Razor-sharp white-hot leading edge + layered calligraphic qi streaks behind it
  const gy = ctx.createLinearGradient(0, 0, 0, 128);
  gy.addColorStop(0, 'rgba(255,255,255,0)');
  gy.addColorStop(0.08, 'rgba(255,255,255,1)');
  gy.addColorStop(0.18, 'rgba(255,248,225,0.92)');
  gy.addColorStop(0.44, 'rgba(255,230,175,0.48)');
  gy.addColorStop(0.78, 'rgba(255,210,145,0.14)');
  gy.addColorStop(1, 'rgba(255,210,145,0)');
  ctx.fillStyle = gy;
  ctx.fillRect(0, 0, 512, 128);

  // Add flowing anime/donghua brush energy streaks along the arc!
  for (let s = 0; s < 14; s++) {
    const sy = 10 + s * 7.5;
    const x0 = 28 + (s % 4) * 38;
    const len = 180 + ((s * 73) % 240);
    const sg = ctx.createLinearGradient(x0, sy, x0 + len, sy);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.35, `rgba(255,255,255,${(0.55 - s * 0.032).toFixed(2)})`);
    sg.addColorStop(0.85, `rgba(255,245,210,${(0.30 - s * 0.018).toFixed(2)})`);
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x0, sy, len, 2.2 + (s % 3) * 1.4);
  }

  ctx.globalCompositeOperation = 'destination-in';
  const gx = ctx.createLinearGradient(0, 0, 512, 0);
  gx.addColorStop(0, 'rgba(255,255,255,0)');
  gx.addColorStop(0.16, 'rgba(255,255,255,0.85)');
  gx.addColorStop(0.65, 'rgba(255,255,255,1)');
  gx.addColorStop(0.92, 'rgba(255,255,255,0.55)');
  gx.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gx;
  ctx.fillRect(0, 0, 512, 128);

  _slashTex = new THREE.CanvasTexture(c);
  _slashTex.colorSpace = THREE.SRGBColorSpace;
  return _slashTex;
}

export function createSwordSlashEffect(colorHex = 0xf5d48a, radius = 1.75, comboStep = 0) {
  const g = new THREE.Group();
  const isFinisher = comboStep === 2;
  const segs = isFinisher ? 72 : 48;
  const innerR = radius * (isFinisher ? 0.38 : 0.44);
  const outerR = radius * (isFinisher ? 1.24 : 1.05);
  const arc = isFinisher ? Math.PI * 1.85 : comboStep === 1 ? Math.PI * 1.22 : Math.PI * 1.12;
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = (t - 0.5) * arc;
    const taper = Math.sin(t * Math.PI);
    const rIn = outerR - (outerR - innerR) * (0.02 + 0.98 * taper);
    const waveY = Math.sin(t * Math.PI * 2) * (isFinisher ? 0.08 : 0.05);
    pos.push(Math.sin(a) * outerR, waveY, Math.cos(a) * outerR);
    pos.push(Math.sin(a) * rIn, waveY * 0.5, Math.cos(a) * rIn);
    uvs.push(t, 0, t, 1);
    if (i < segs) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);

  // Outer vibrant elemental halo + Hot white-gold razor core (fake HDR bloom!)
  const outerMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    map: getSlashTex(),
    transparent: true,
    opacity: 0.98,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xfffdf2,
    map: getSlashTex(),
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const m1 = new THREE.Mesh(geo, outerMat);
  const m2 = new THREE.Mesh(geo, coreMat);
  const edge=geo.clone(), attr=edge.attributes.position;
  for(let i=0;i<attr.count;i+=2){
    for(let k=0;k<3;k++){
      const p=i*3+k;
      attr.array[p+3]=attr.array[p]*.91+attr.array[p+3]*.09;
    }
  }
  m2.geometry=edge;
  m2.scale.set(.984,1,.984);
  m2.position.y = 0.018;
  const m3 = new THREE.Mesh(geo, outerMat.clone());
  m3.material.opacity = 0.42;
  m3.geometry=edge; m3.scale.set(1.065,1,1.065); m3.rotation.y=.14;
  m3.position.y = -0.025;
  g.add(m1, m2, m3);
  g.rotation.z = comboStep === 1 ? -0.34 : isFinisher ? 0.06 : 0.28;

  // Dynamic ember sparks spraying along the arc!
  const spCount = isFinisher ? 34 : 20;
  const spPos = new Float32Array(spCount * 3);
  for (let i = 0; i < spCount; i++) {
    const a = ((i / (spCount - 1)) - 0.5) * arc * 0.95;
    const r = outerR * (0.72 + Math.random() * 0.40);
    spPos[i * 3] = Math.sin(a) * r;
    spPos[i * 3 + 1] = (Math.random() - 0.5) * 0.45;
    spPos[i * 3 + 2] = Math.cos(a) * r;
  }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spMat = new THREE.PointsMaterial({
    color: colorHex,
    map: getSoftGlowTex(),
    size: isFinisher ? 0.30 : 0.24,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  g.add(new THREE.Points(spGeo, spMat));
  return g;
}

// Crisp Impact Star-Flare + Expanding Shockwave Ring + Radial Sparks (hit punch on every attack!)
export function createHitBurstEffect(colorHex = 0xffe49a, scale = 1.0) {
  const g = new THREE.Group();
  const starMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: getBladeGlowTex(),
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const haloMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    map: getBladeGlowTex(),
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.28 * scale, 1.85 * scale), i === 0 ? starMat : haloMat);
    p.rotation.z = (i * Math.PI) / 3 + 0.25;
    p.rotation.y = (i * Math.PI) / 3;
    g.add(p);
  }
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45 * scale, 0.72 * scale, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  g.add(ring);

  const spCount = 16;
  const spPos = new Float32Array(spCount * 3);
  const spVel = [];
  for (let i = 0; i < spCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const up = (Math.random() - 0.2) * 2.2;
    const spd = (1.6 + Math.random() * 2.8) * scale;
    spPos[i * 3] = Math.cos(a) * 0.12;
    spPos[i * 3 + 1] = 0.05;
    spPos[i * 3 + 2] = Math.sin(a) * 0.12;
    spVel.push([Math.cos(a) * spd, up * scale, Math.sin(a) * spd]);
  }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const pts = new THREE.Points(
    spGeo,
    new THREE.PointsMaterial({
      color: colorHex,
      map: getSoftGlowTex(),
      size: 0.28 * scale,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  g.add(pts);
  g.userData.updateBurst = (dt) => {
    const arr = spGeo.attributes.position.array;
    for (let i = 0; i < spCount; i++) {
      arr[i * 3] += spVel[i][0] * dt;
      arr[i * 3 + 1] += spVel[i][1] * dt;
      arr[i * 3 + 2] += spVel[i][2] * dt;
      spVel[i][1] -= 3.2 * dt;
    }
    spGeo.attributes.position.needsUpdate = true;
    ring.scale.multiplyScalar(1 + dt * 5.2);
  };
  return g;
}

// Celestial Vertical Sword-Halo Wheel summoned behind the cultivator for Vạn Kiếm Quy Tông (K)!
export function createSwordHaloArray(colorHex = 0xffe094, secondaryHex = 0x86f0d8, rays = 12) {
  const g = new THREE.Group();
  const hex = '#' + new THREE.Color(colorHex).getHexString();
  const hex2 = '#' + new THREE.Color(secondaryHex).getHexString();
  const wheel1 = createBaguaDisc(1.55, hex, 0.92);
  wheel1.rotation.x = 0;
  g.add(wheel1);
  const wheel2 = createBaguaDisc(1.12, hex2, 0.72);
  wheel2.rotation.x = 0;
  wheel2.position.z = 0.06;
  g.add(wheel2);

  // Fan of glowing spirit sword light-rays radiating from the halo!
  const rayMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    map: getBladeGlowTex(),
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.45), rayMat);
    ray.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.03);
    ray.rotation.z = a - Math.PI / 2;
    g.add(ray);
  }
  g.userData.wheel1 = wheel1;
  g.userData.wheel2 = wheel2;
  return g;
}

// Subtle Expanding Jade-Ink Footstep / Dash Ripple at boots!
export function createFootstepRipple(colorHex = 0x9cebd4) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.28, 18),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

// Rising Double-Helix Spiraling Qi Vortex Ribbons (for Meditate, Breakthrough & Ultimates — ~80 tris!)
export function createSpiralingVortexRibbons(primaryHex = 0xffe296, secondaryHex = 0x80f2d4, height = 3.2, radius = 1.05) {
  const g = new THREE.Group();
  for (let strand = 0; strand < 2; strand++) {
    const segs = 28;
    const pos = [], uvs = [], idx = [];
    const phase = strand * Math.PI;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = t * Math.PI * 4.2 + phase;
      const r = radius * (1.15 - t * 0.42);
      const y = t * height;
      const w = 0.16 * Math.sin(t * Math.PI);
      pos.push(Math.cos(a) * r, y + w, Math.sin(a) * r);
      pos.push(Math.cos(a) * r, y - w, Math.sin(a) * r);
      uvs.push(t, 0, t, 1);
      if (i < segs) {
        const k = i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    const mat = new THREE.MeshBasicMaterial({
      color: strand === 0 ? primaryHex : secondaryHex,
      map: getSlashTex(),
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    g.add(new THREE.Mesh(geo, mat));
  }
  return g;
}

// Blooming 3D Translucent Xianxia Lotus Petals (for Breakthrough, Healing & Elemental Ultimates!)
export function createLotusBloomBurst(primaryHex = 0x7ef2c8, secondaryHex = 0xffe296) {
  const g = new THREE.Group();
  const petalGeo = new THREE.PlaneGeometry(0.68, 1.45, 2, 4);
  const p = petalGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const ny = (y + 0.725) / 1.45; // 0 bottom -> 1 tip
    const taper = Math.sin(ny * Math.PI);
    p.setX(i, x * taper);
    p.setZ(i, Math.sin(ny * Math.PI) * 0.24 - Math.abs(x) * 0.22);
  }
  petalGeo.translate(0, 0.72, 0);
  const m1 = new THREE.MeshBasicMaterial({
    color: primaryHex,
    map: getBladeGlowTex(),
    transparent: true,
    opacity: 0.76,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const m2 = new THREE.MeshBasicMaterial({
    color: secondaryHex,
    map: getBladeGlowTex(),
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const piv = new THREE.Group();
    piv.rotation.y = a;
    const mesh = new THREE.Mesh(petalGeo, i % 2 === 0 ? m1 : m2);
    mesh.rotation.x = 0.72;
    piv.add(mesh);
    g.add(piv);
  }
  return g;
}

// Luminous Ascending Qi Pillar for Breakthroughs & Ultimates (1 open cylinder = 32 tris!)
let _pillarTex = null;
function getPillarTex() {
  if (_pillarTex) return _pillarTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.35, 'rgba(255,244,208,0.45)');
  g.addColorStop(0.85, 'rgba(255,250,235,0.92)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 256);
  _pillarTex = new THREE.CanvasTexture(c);
  _pillarTex.colorSpace = THREE.SRGBColorSpace;
  return _pillarTex;
}

export function createBreakthroughPillar(colorHex = 0xffe099) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    map: getPillarTex(),
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.42, 7.2, 20, 1, true), mat);
  cyl.position.y = 3.6;
  g.add(cyl);
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.55, 7.6, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfffdf2,
      map: getPillarTex(),
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  core.position.y = 3.8;
  g.add(core);
  const vortex = createSpiralingVortexRibbons(colorHex, 0xffffff, 5.2, 1.35);
  g.add(vortex);
  const disc = createBaguaDisc(2.15, '#' + new THREE.Color(colorHex).getHexString(), 0.94);
  disc.position.y = 0.08;
  g.add(disc);
  return g;
}

// Rising Spirit Qi Particle Column (1 Points draw call, soft glowing pearl sprites!)
export function createRisingQiParticles(count = 28, radius = 1.25, height = 2.4, colorHex = 0xebd092) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3); // angle, rad, speed
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.32 + Math.random() * radius;
    const y = Math.random() * height;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = Math.sin(a) * r;
    seeds[i * 3] = a;
    seeds[i * 3 + 1] = r;
    seeds[i * 3 + 2] = 0.25 + Math.random() * 0.45;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    map: getSoftGlowTex(),
    size: 0.14,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.update = (dt, time) => {
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      let y = arr[i * 3 + 1] + dt * seeds[i * 3 + 2];
      if (y > height) y -= height;
      const a = seeds[i * 3] + time * 0.35;
      const r = seeds[i * 3 + 1] * (0.88 + 0.12 * Math.sin(time + i));
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}


// =========================================================================
// 5-TIER LINH CĂN & TỐ CHẤT 3D FX EVOLUTION ENGINE (CHƯỞNG PHÁP THẦN THÔNG)
// =========================================================================
// Maps root index [0..4] + realm level [0..8] to visual FX tier (1..5), element colors, and signature skills!
export function getRootFxProfile(rootIdx = 0, realmLevel = 0) {
  // Base quality rank: 0: Ngũ(1), 1: Tam(2), 2: Song(3), 4: Lôi(4), 3: Thiên(5)
  const profiles = {
    0: {
      baseTier: 1,
      name: 'Tụ Khí Chưởng',
      element: 'Ngũ Hành Linh Khí',
      primary: 0x8be6c2,
      secondary: 0xe6cb88,
      hex: '#8be6c2',
      hex2: '#e6cb88',
      swords: 2,
    },
    1: {
      baseTier: 2,
      name: 'Tam Hoa Tụ Đỉnh',
      element: 'Tam Linh Hộ Pháp',
      primary: 0x6ae8b8,
      secondary: 0x7cc8ff,
      hex: '#6ae8b8',
      hex2: '#7cc8ff',
      swords: 4,
    },
    2: {
      baseTier: 3,
      name: 'Băng Hỏa Cửu Trùng',
      element: 'Băng Hỏa Song Tuyệt',
      primary: 0x6ee4ff,
      secondary: 0xff7042,
      hex: '#6ee4ff',
      hex2: '#ff7042',
      swords: 6,
    },
    4: {
      baseTier: 4,
      name: 'Cửu Thiên Lôi Phạt',
      element: 'Biến Dị Thiên Lôi',
      primary: 0xb788ff,
      secondary: 0x7ef2ff,
      hex: '#b788ff',
      hex2: '#7ef2ff',
      swords: 8,
    },
    3: {
      baseTier: 5,
      name: 'Kim Long Phá Thiên',
      element: 'Thiên Linh Chí Tôn',
      primary: 0xffdf7a,
      secondary: 0x7effd8,
      hex: '#ffdf7a',
      hex2: '#7effd8',
      swords: 12,
    },
  };
  const p = profiles[rootIdx] || profiles[0];
  // Realm breakthroughs also evolve the FX tier up to max Tier 5!
  const tier = Math.min(5, 1 + Math.floor((realmLevel + p.baseTier * 3) / 40));
  return { ...p, tier, swords: Math.min(18, p.swords + Math.floor(realmLevel / 20)) };
}

// Jagged 3D Celestial Lightning Bolt crashing from the sky (ultra-cheap: ~24 triangles!)
export function createSkyLightningBolt(colorHex = 0xb888ff, height = 14) {
  const g = new THREE.Group();
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const pts = [new THREE.Vector3(0, height, 0)];
  const steps = 8;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    pts.push(new THREE.Vector3((Math.random() - 0.5) * 1.4, height * (1 - t), (Math.random() - 0.5) * 1.4));
  }
  pts.push(new THREE.Vector3(0, 0.1, 0));

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dir = b.clone().sub(a);
    const len = dir.length();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 5), coreMat);
    c1.position.copy(mid);
    c1.quaternion.copy(q);
    g.add(c1);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, len, 5), glowMat);
    c2.position.copy(mid);
    c2.quaternion.copy(q);
    g.add(c2);
  }
  const impact = createBaguaDisc(1.85, '#' + new THREE.Color(colorHex).getHexString(), 0.92);
  impact.position.y = 0.08;
  g.add(impact);
  return g;
}

// Soaring 3D Golden/Elemental Spirit Dragon Qi Projectile (for Tier 5 Thiên Linh Căn Chưởng!)
export function createDragonQiProjectile(primaryHex = 0xffdf7a, secondaryHex = 0x7effd8) {
  const g = new THREE.Group();
  const coreM = new THREE.MeshBasicMaterial({
    color: primaryHex,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const auraM = new THREE.MeshBasicMaterial({
    color: secondaryHex,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Glowing Dragon Head + Antlers
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.05, 6), coreM);
  head.rotation.x = Math.PI / 2;
  head.position.z = 0.7;
  g.add(head);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.65, 5), auraM);
    horn.position.set(s * 0.24, 0.32, 0.35);
    horn.rotation.set(-0.6, 0, -s * 0.45);
    g.add(horn);
  }
  // 9 Coiling Luminous Spirit Dragon Segments
  const segs = [];
  for (let i = 0; i < 9; i++) {
    const r = Math.max(0.08, 0.36 - i * 0.032);
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), i % 2 === 0 ? coreM : auraM);
    s.scale.set(1, 1, 1.4);
    s.position.set(0, 0, 0.15 - i * 0.38);
    g.add(s);
    segs.push(s);
  }
  // Swirling Qi Halo around head
  const ring = createBaguaDisc(1.1, '#' + new THREE.Color(primaryHex).getHexString(), 0.85);
  ring.rotation.x = 0;
  ring.position.z = 0.45;
  g.add(ring);

  g.userData.segs = segs;
  g.userData.ring = ring;
  return g;
}

// Multi-Tier Linh Căn Chưởng Pháp (3D Beam / Lotus / Frost-Flame Vortex / Thunder / Golden Dragon!)
export function createLinhCanPalmEffect(profile, lowGfx = false) {
  const g = new THREE.Group();
  const { tier, primary, secondary, hex, hex2 } = profile;

  // Core energy orb / beam spear
  const coreScale = 0.42 + tier * 0.14;
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(coreScale, 12, 10),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  g.add(orb);

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(coreScale * 1.48, 12, 10),
    new THREE.MeshBasicMaterial({
      color: primary,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  g.add(shell);

  // Forward rotating Dharma Bagua Ring facing direction of travel
  const frontRing = createBaguaDisc(0.75 + tier * 0.24, hex, 0.9);
  frontRing.rotation.x = 0;
  g.add(frontRing);
  g.userData.frontRing = frontRing;

  // Tier 2+: Orbiting Elemental Spheres / Secondary Counter-Rotating Ring
  const orbits = new THREE.Group();
  if (tier >= 2) {
    const count = Math.min(6, tier + 1);
    const orbGeo = new THREE.SphereGeometry(0.14 + tier * 0.02, 8, 6);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const m = new THREE.Mesh(
        orbGeo,
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? primary : secondary,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      m.position.set(Math.cos(a) * (0.7 + tier * 0.16), Math.sin(a) * (0.7 + tier * 0.16), -0.15);
      orbits.add(m);
    }
    const ring2 = createBaguaDisc(0.9 + tier * 0.26, hex2, 0.68);
    ring2.rotation.x = 0;
    ring2.position.z = -0.35;
    orbits.add(ring2);
  }
  g.add(orbits);
  g.userData.orbits = orbits;

  // Tier 3+: Trailing Qi Beam Cylinder (movie-grade Chưởng beam!)
  if (tier >= 3) {
    const beamLen = 2.6 + tier * 0.8;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.48 + tier * 0.08, beamLen, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: primary,
        map: getPillarTex(),
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    beam.rotation.x = -Math.PI / 2;
    beam.position.z = -beamLen * 0.45;
    g.add(beam);
  }

  // Tier 5: Coiling Golden Spirit Dragon wrapping the Chưởng!
  if (tier >= 5) {
    const dragonFx = createDragonQiProjectile(primary, secondary);
    g.add(dragonFx);
    g.userData.dragonFx = dragonFx;
  }

  // Soft trailing qi sparks
  const spCount = lowGfx ? 10 : 18 + tier * 4;
  const spPos = new Float32Array(spCount * 3);
  for (let i = 0; i < spCount; i++) {
    spPos[i * 3] = (Math.random() - 0.5) * (0.9 + tier * 0.25);
    spPos[i * 3 + 1] = (Math.random() - 0.5) * (0.9 + tier * 0.25);
    spPos[i * 3 + 2] = -Math.random() * (1.8 + tier * 0.4);
  }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  g.add(
    new THREE.Points(
      spGeo,
      new THREE.PointsMaterial({
        color: secondary,
        map: getSoftGlowTex(),
        size: 0.28 + tier * 0.04,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  return g;
}

// Pulsing Crimson-Gold World Boss AoE Warning Circle (telegraphed attack!)
export function createBossTelegraph(radius = 5.5) {
  const g = new THREE.Group();
  const disc = createBaguaDisc(radius, '#ff4830', 0.72);
  disc.position.y = 0.06;
  g.add(disc);
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.92, radius, 36),
    new THREE.MeshBasicMaterial({
      color: 0xff623b,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.08;
  g.add(rim);
  return g;
}
