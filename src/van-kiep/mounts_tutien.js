// Adapted from the user’s Vạn Kiếp Tu Tiên source at aa569741.
// Vạn Kiếp Tu Tiên — 3D Xianxia Mounts (Azure Dragon, White Tiger, Flame Tiger, Celestial Sword)
// & Shared World Boss 3D Sculpted Models — Lightweight for Integrated / No-GPU PCs!
import * as THREE from 'three';
import { createBaguaDisc, getSoftGlowTex } from './vfx_tutien.js';
import { buildSpiritWeapon } from './weapon.js';

export const MOUNTS = [
  { id: 'dragon', name: 'Thanh Long Ngự Thiên', type: 'fly', speed: 12.6, desc: 'Thần long ngự vân, phi hành tự do trên không, vẫn thi triển được chưởng pháp.' },
  { id: 'white_tiger', name: 'Bạch Hổ Thần Thú', type: 'ground', speed: 10.6, desc: 'Thánh thú phương Tây, phi nước đại cực nhanh (+55% tốc độ) kèm phong lôi.' },
  { id: 'flame_tiger', name: 'Huyết Diễm Hổ Vương', type: 'ground', speed: 11.0, desc: 'Hỏa diễm yêu hổ thượng cổ, chạy nhanh kèm vệt liệt hỏa uy chấn.' },
  { id: 'sword', name: 'Cửu Tiêu Tiên Kiếm', type: 'fly', speed: 11.8, desc: 'Ngự cự kiếm lướt gió đạp mây, kèm kiếm trận hộ thân.' },
];

function addPart(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  parent.add(m);
  return m;
}

// 1. AZURE IMMORTAL DRAGON (Thanh Long Ngự Thiên — 12-segment undulating Eastern Dragon!)
export function buildDragonMount(isBoss = false) {
  const g = new THREE.Group();
  const scaleMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x26151c : 0x2a7d7b,
    emissive: isBoss ? 0x6b1414 : 0x164a4d,
    emissiveIntensity: isBoss ? 0.55 : 0.35,
    roughness: 0.42,
    metalness: 0.38,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0x702620 : 0xdcc890,
    roughness: 0.55,
    metalness: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0xff6e3b : 0xe4c271,
    emissive: isBoss ? 0xc42c14 : 0x6e5118,
    emissiveIntensity: isBoss ? 0.7 : 0.3,
    metalness: 0.72,
    roughness: 0.28,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: isBoss ? 0xff4c24 : 0x9effe0 });

  // Dragon Head Group
  const head = new THREE.Group();
  head.position.set(0, 1.38, 1.55);
  g.add(head);
  // Cranium & elongated Eastern dragon snout
  addPart(head, new THREE.BoxGeometry(0.46, 0.36, 0.62), scaleMat, 0, 0.04, 0.05);
  addPart(head, new THREE.BoxGeometry(0.32, 0.22, 0.54), scaleMat, 0, -0.02, 0.48);
  addPart(head, new THREE.BoxGeometry(0.28, 0.12, 0.46), bellyMat, 0, -0.14, 0.42);
  // Glowing eyes + brow ridges
  for (const s of [-1, 1]) {
    addPart(head, new THREE.SphereGeometry(0.065, 8, 8), eyeMat, s * 0.21, 0.11, 0.28);
    addPart(head, new THREE.BoxGeometry(0.09, 0.06, 0.24), goldMat, s * 0.22, 0.18, 0.24, 0, 0, -s * 0.2);
    // Branching Golden Dragon Antlers
    addPart(head, new THREE.CylinderGeometry(0.02, 0.05, 0.72, 6), goldMat, s * 0.18, 0.42, -0.16, -0.58, 0, -s * 0.28);
    addPart(head, new THREE.CylinderGeometry(0.015, 0.032, 0.34, 6), goldMat, s * 0.31, 0.56, -0.34, -0.25, 0, -s * 0.7);
    // Sweeping dragon whiskers
    addPart(head, new THREE.CylinderGeometry(0.012, 0.024, 0.78, 5), goldMat, s * 0.28, -0.06, 0.48, 0.3, s * 0.55, s * 1.15);
    // Fangs
    addPart(head, new THREE.ConeGeometry(0.032, 0.12, 5), bellyMat, s * 0.12, -0.12, 0.65, Math.PI, 0, 0);
  }
  // Flowing golden mane around neck
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addPart(head, new THREE.ConeGeometry(0.08, 0.38, 5), goldMat, Math.cos(a) * 0.25, Math.sin(a) * 0.22 + 0.05, -0.28, -Math.PI * 0.42, 0, a);
  }

  // 12 Articulated Undulating Serpentine Body Segments
  const segments = [];
  const segCount = 12;
  for (let i = 0; i < segCount; i++) {
    const t = i / (segCount - 1);
    const r = (1 - t * 0.72) * 0.34 + 0.06;
    const seg = new THREE.Group();
    seg.position.set(0, 1.18 - Math.sin(t * Math.PI) * 0.15, 1.12 - i * 0.42);
    addPart(seg, new THREE.SphereGeometry(r, 10, 8), scaleMat, 0, 0, 0, 0, 0, 0, 1.0, 0.92, 1.45);
    addPart(seg, new THREE.SphereGeometry(r * 0.85, 8, 6), bellyMat, 0, -r * 0.32, 0, 0, 0, 0, 0.85, 0.6, 1.3);
    // Dorsal ridge fin spine
    addPart(seg, new THREE.ConeGeometry(r * 0.26, r * 1.15, 4), goldMat, 0, r * 1.05, 0, -0.35, 0, 0);
    // Clawed dragon legs on segment 2 and segment 7
    if (i === 2 || i === 7) {
      for (const s of [-1, 1]) {
        addPart(seg, new THREE.CylinderGeometry(0.07, 0.055, 0.45, 6), scaleMat, s * (r + 0.12), -0.22, 0.05, 0.35, 0, s * 0.42);
        addPart(seg, new THREE.ConeGeometry(0.06, 0.18, 4), goldMat, s * (r + 0.24), -0.42, 0.16, 1.2, 0, 0);
      }
    }
    g.add(seg);
    segments.push(seg);
  }

  // Glowing tail flame & cloud-ring aura under rider
  const tailTip = segments[segments.length - 1];
  addPart(tailTip, new THREE.ConeGeometry(0.18, 0.75, 6), goldMat, 0, 0.05, -0.42, -Math.PI / 2, 0, 0);

  const cloudRing = createBaguaDisc(isBoss ? 2.4 : 1.35, isBoss ? '#ff5b3b' : '#7ae8cc', isBoss ? 0.85 : 0.55);
  cloudRing.position.set(0, 0.25, 0.2);
  g.add(cloudRing);

  // Subtle mist cloud trail (1 Points draw call)
  const cCount = isBoss ? 24 : 14;
  const cPos = new Float32Array(cCount * 3);
  for (let i = 0; i < cCount; i++) {
    cPos[i * 3] = (Math.random() - 0.5) * 1.3;
    cPos[i * 3 + 1] = 0.65 + Math.random() * 0.8;
    cPos[i * 3 + 2] = 1.0 - (i / cCount) * 4.5;
  }
  const cGeo = new THREE.BufferGeometry();
  cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
  const clouds = new THREE.Points(
    cGeo,
    new THREE.PointsMaterial({
      color: isBoss ? 0xff6942 : 0xa5f5e0,
      map: getSoftGlowTex(),
      size: isBoss ? 0.65 : 0.42,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  g.add(clouds);

  if (isBoss) g.scale.setScalar(2.4);

  g.userData = {
    mountType: 'dragon',
    riderOffset: new THREE.Vector3(0, 1.46, 0.42),
    animate(time, moving, running) {
      const spd = moving ? (running ? 7.2 : 5.4) : 3.2;
      const amp = moving ? 0.24 : 0.14;
      head.position.y = 1.42 + Math.sin(time * spd) * 0.12;
      head.position.x = Math.sin(time * spd * 0.7) * 0.12;
      head.rotation.y = Math.cos(time * spd * 0.7) * 0.14;
      head.rotation.x = Math.sin(time * spd) * 0.08;
      for (let i = 0; i < segments.length; i++) {
        const phase = time * spd - i * 0.52;
        segments[i].position.x = Math.sin(phase * 0.7) * amp * (0.3 + i * 0.11);
        segments[i].position.y = 1.18 + Math.sin(phase) * (0.1 + i * 0.025);
        segments[i].rotation.y = Math.cos(phase * 0.7) * 0.18;
      }
      cloudRing.rotation.z = time * 0.75;
    },
  };
  return g;
}

// 2. WHITE SACRED TIGER (Bạch Hổ Thần Thú) & BLAZING FLAME TIGER (Huyết Diễm Hổ)
export function buildTigerMount(variant = 'white', isBoss = false) {
  const g = new THREE.Group();
  const isFlame = variant === 'flame';
  const furMat = new THREE.MeshStandardMaterial({
    color: isFlame ? 0x3b1816 : 0xe9eef2,
    emissive: isFlame ? 0x6b1708 : 0x1a2c38,
    emissiveIntensity: isFlame ? 0.45 : 0.12,
    roughness: 0.65,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: isFlame ? 0xff7b29 : 0x1e2833,
    emissive: isFlame ? 0xff4500 : 0x000000,
    emissiveIntensity: isFlame ? 0.75 : 0,
    roughness: 0.5,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: isFlame ? 0xffb347 : 0xdcb968,
    metalness: 0.78,
    roughness: 0.28,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: isFlame ? 0xffe066 : 0x7ef2ff });

  const body = new THREE.Group();
  g.add(body);

  // Muscular torso & chest
  addPart(body, new THREE.SphereGeometry(0.54, 12, 10), furMat, 0, 0.96, 0.36, 0, 0, 0, 0.92, 0.95, 1.18);
  addPart(body, new THREE.SphereGeometry(0.46, 12, 10), furMat, 0, 0.92, -0.34, 0, 0, 0, 0.88, 0.92, 1.25);
  // Tiger stripes across back & flanks
  for (let i = 0; i < 5; i++) {
    addPart(body, new THREE.TorusGeometry(0.42 - Math.abs(i - 2) * 0.03, 0.045, 5, 14, Math.PI * 1.15), stripeMat, 0, 0.98, 0.55 - i * 0.28, 0, 0, -Math.PI * 0.08);
  }
  // Ornate Xianxia Golden Saddle & Shoulder Guard
  addPart(body, new THREE.BoxGeometry(0.76, 0.12, 0.74), goldMat, 0, 1.36, 0.04);
  addPart(body, new THREE.SphereGeometry(0.56, 10, 8), stripeMat, 0, 1.12, 0.68, 0, 0, 0, 1.0, 0.85, 0.65);

  // Regal Tiger Head
  const head = new THREE.Group();
  head.position.set(0, 1.22, 1.08);
  body.add(head);
  addPart(head, new THREE.SphereGeometry(0.38, 12, 10), furMat, 0, 0, 0, 0, 0, 0, 1.05, 0.95, 1.05);
  addPart(head, new THREE.BoxGeometry(0.32, 0.22, 0.32), furMat, 0, -0.08, 0.32);
  addPart(head, new THREE.BoxGeometry(0.14, 0.08, 0.08), stripeMat, 0, -0.02, 0.48); // nose
  // "Vương" forehead mark + glowing eyes + ears + fangs
  addPart(head, new THREE.BoxGeometry(0.18, 0.04, 0.05), stripeMat, 0, 0.20, 0.34);
  addPart(head, new THREE.BoxGeometry(0.14, 0.04, 0.05), stripeMat, 0, 0.12, 0.36);
  for (const s of [-1, 1]) {
    addPart(head, new THREE.SphereGeometry(0.055, 8, 8), eyeMat, s * 0.16, 0.08, 0.33);
    addPart(head, new THREE.ConeGeometry(0.11, 0.22, 5), furMat, s * 0.26, 0.32, -0.04, 0, 0, -s * 0.35);
    addPart(head, new THREE.ConeGeometry(0.032, 0.12, 5), goldMat, s * 0.10, -0.20, 0.40, Math.PI, 0, 0);
    // Cheek mane tufts
    addPart(head, new THREE.ConeGeometry(0.14, 0.36, 5), stripeMat, s * 0.36, -0.04, 0.04, 0, 0, -s * 1.25);
  }

  // 4 Articulated Running Legs
  const legs = [];
  const legPos = [
    [-0.36, 0.78, 0.56],
    [0.36, 0.78, 0.56],
    [-0.34, 0.78, -0.58],
    [0.34, 0.78, -0.58],
  ];
  for (const [lx, ly, lz] of legPos) {
    const leg = new THREE.Group();
    leg.position.set(lx, ly, lz);
    addPart(leg, new THREE.CylinderGeometry(0.14, 0.10, 0.62, 8), furMat, 0, -0.31, 0);
    addPart(leg, new THREE.TorusGeometry(0.115, 0.025, 5, 10), goldMat, 0, -0.52, 0, Math.PI / 2);
    addPart(leg, new THREE.SphereGeometry(0.13, 8, 6), furMat, 0, -0.68, 0.06, 0, 0, 0, 1.0, 0.62, 1.3);
    body.add(leg);
    legs.push(leg);
  }

  // Articulated Tiger Tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.96, -0.88);
  addPart(tail, new THREE.CylinderGeometry(0.055, 0.075, 0.75, 7), furMat, 0, 0.18, -0.32, -1.1, 0, 0);
  addPart(tail, new THREE.SphereGeometry(0.11, 8, 6), stripeMat, 0, 0.38, -0.68);
  body.add(tail);

  // Sacred Aura Ring underfoot
  const auraDisc = createBaguaDisc(isBoss ? 2.2 : 1.25, isFlame ? '#ff7d40' : '#8be8ff', isBoss ? 0.85 : 0.45);
  auraDisc.position.y = 0.04;
  g.add(auraDisc);

  if (isBoss) g.scale.setScalar(2.35);

  g.userData = {
    mountType: isFlame ? 'flame_tiger' : 'white_tiger',
    riderOffset: new THREE.Vector3(0, 1.38, 0.06),
    animate(time, moving, running) {
      const freq = running ? 13 : 9.5;
      const amp = moving ? (running ? 0.75 : 0.52) : 0.03;
      if (moving) {
        // Galloping front/back leg pair phase!
        legs[0].rotation.x = Math.sin(time * freq) * amp;
        legs[1].rotation.x = Math.sin(time * freq + 0.5) * amp;
        legs[2].rotation.x = -Math.sin(time * freq) * amp;
        legs[3].rotation.x = -Math.sin(time * freq + 0.5) * amp;
        body.position.y = Math.abs(Math.sin(time * freq)) * 0.14;
        body.rotation.x = Math.cos(time * freq) * 0.08;
      } else {
        for (const l of legs) l.rotation.x = 0;
        body.position.y = Math.sin(time * 2.4) * 0.02;
        body.rotation.x = 0;
      }
      head.rotation.y = Math.sin(time * 1.6) * 0.08;
      tail.rotation.y = Math.sin(time * 3.8) * 0.38;
      auraDisc.rotation.z = time * (moving ? 1.1 : 0.35);
    },
  };
  return g;
}

// 3. GIANT CELESTIAL FLYING SWORD MOUNT (Cửu Tiêu Tiên Kiếm)
export function buildFlyingSwordMount() {
  const g = new THREE.Group();
  const mainSword = buildSpiritWeapon(0);
  mainSword.scale.setScalar(2.05);
  mainSword.rotation.set(Math.PI / 2, 0, 0);
  mainSword.position.set(0, 0.22, -0.95);
  g.add(mainSword);

  const ring = createBaguaDisc(1.25, '#8ee8cc', 0.8);
  ring.position.y = 0.18;
  g.add(ring);

  const orbitGroup = new THREE.Group();
  orbitGroup.position.y = 0.42;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const ms = buildSpiritWeapon(1);
    ms.scale.setScalar(0.55);
    ms.position.set(Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1);
    ms.rotation.set(Math.PI / 2, 0, 0);
    orbitGroup.add(ms);
  }
  g.add(orbitGroup);

  g.userData = {
    mountType: 'sword',
    riderOffset: new THREE.Vector3(0, 0.32, 0),
    animate(time) {
      ring.rotation.z = time * 0.9;
      orbitGroup.rotation.y = -time * 1.3;
      mainSword.position.y = 0.22 + Math.sin(time * 3.2) * 0.04;
    },
  };
  return g;
}

export function createMountMesh(mountId) {
  if (mountId === 'dragon') return buildDragonMount(false);
  if (mountId === 'white_tiger') return buildTigerMount('white', false);
  if (mountId === 'flame_tiger') return buildTigerMount('flame', false);
  if (mountId === 'sword') return buildFlyingSwordMount();
  return null;
}

export function createWorldBossMesh(bossId) {
  return bossId === 'tiger' ? buildTigerMount('flame', true) : buildDragonMount(true);
}
