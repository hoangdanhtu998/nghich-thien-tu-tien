// Adapted from the user’s Vạn Kiếp Tu Tiên source at aa569741.
import * as THREE from 'three';
import {createBladeAura} from './vfx_tutien.js';
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
export function buildSpiritWeapon(weaponIdx = 0) {
  const g = new THREE.Group();
  const gripM = new THREE.MeshStandardMaterial({ color: 0x2a201b, roughness: 0.78 });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xcfa95d, metalness: 0.82, roughness: 0.26 });
  const bladeColors = [
    { c: 0xdbe6e4, e: 0x2d6e62, ei: 0.16, w: 0.036, l: 0.86 }, // Thanh Vân Linh Kiếm
    { c: 0xcbe5f0, e: 0x2f7c9e, ei: 0.22, w: 0.034, l: 0.90 }, // Hàn Băng Tiên Kiếm
    { c: 0xd9a78f, e: 0x8c2e1c, ei: 0.22, w: 0.062, l: 0.94 }, // Liệt Hỏa Trọng Kiếm
    { c: 0xc9e0d2, e: 0x2c6e49, ei: 0.18, w: 0.034, l: 0.82 }, // Đan Cốc Linh Kiếm
    { c: 0xd2cbe6, e: 0x4c3c8c, ei: 0.22, w: 0.035, l: 0.88 }, // Thiên Lôi Phù Kiếm
    { c: 0xbacbd1, e: 0x225a6b, ei: 0.18, w: 0.044, l: 0.78 }, // Lưu Ảnh Loan Đao
  ];
  const cfg = bladeColors[clamp(weaponIdx, 0, bladeColors.length - 1)];
  const bladeM = new THREE.MeshStandardMaterial({
    color: cfg.c,
    emissive: cfg.e,
    emissiveIntensity: cfg.ei,
    metalness: 0.86,
    roughness: 0.22,
  });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.22, 10), gripM);
  g.add(handle);
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 1), goldM);
  pommel.position.y = -0.12;
  g.add(pommel);
  // Sculpted lotus crossguard
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.028, 0.034), goldM);
  guard.position.y = 0.11;
  g.add(guard);
  const guardCenter = new THREE.Mesh(new THREE.OctahedronGeometry(0.024, 0), goldM);
  guardCenter.position.y = 0.11;
  guardCenter.scale.set(1.2, 0.9, 0.7);
  g.add(guardCenter);
  // Tapered diamond-cross-section Xianxia jian blade
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(cfg.w * 0.34, cfg.w * 0.62, cfg.l, 4), bladeM);
  blade.scale.set(1.0, 1.0, 0.26);
  blade.position.y = 0.11 + cfg.l * 0.5;
  g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(cfg.w * 0.34, 0.13, 4), bladeM);
  tip.scale.set(1.0, 1.0, 0.26);
  tip.position.y = 0.11 + cfg.l + 0.065;
  g.add(tip);
  g.userData.length=cfg.l+.24;
  // Subtle crimson/gold silk sword tassel hanging from pommel
  const tasselM = new THREE.MeshStandardMaterial({ color: 0xb03a30, roughness: 0.8 });
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.14, 6), tasselM);
  tassel.position.y = -0.20;
  g.add(tassel);
  // Lightweight additive Kiếm Khí blade aura (4 tris total!)
  const auraColors = [0x82e6c8, 0x8ad8ff, 0xff9d66, 0x8be8a8, 0xb7a6ff, 0x7de0eb];
  const aura = createBladeAura(cfg.l, cfg.w, auraColors[clamp(weaponIdx, 0, auraColors.length - 1)]);
  aura.position.y = 0.11 + cfg.l * 0.52;
  g.add(aura);
  g.userData.bladeAura = aura;
  return g;
}


