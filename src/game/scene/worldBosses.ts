// Four World Bosses, articulated procedural models matching the supplied stage reference.
import * as THREE from "three";
import type { Enemy } from "../engine";
import { PB, box, cone, crystal, cyl, gem, glowSprite, outline, sph, tor, type V3 } from "./builders";
import type { BossRig } from "./bosses";

const PI = Math.PI;
const TAU = PI * 2;
const Z: V3 = [0, 0, 0];
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };
const wind = (e: Enemy, dt: number, state: { v: number }) => {
  state.v += ((e.wind > 0 ? 1 : 0) - state.v) * (1 - Math.exp(-8 * dt));
  return state.v;
};

/** Stage 25: a three-headed glacial chimera with sharp armour, fins and crystal claws. */
function chimera(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const ICE = 0x79ccec, PALE = 0xd9f5ff, DARK = 0x172a48, DEEP = 0x244b70, GLOW = 0x62d9ff;
  const b = new PB()
    .add(sph(0.9, 12, 9), DARK, [0, 1.25, 0], Z, [1.35, 0.9, 1.7])
    .add(sph(0.75, 10, 8), DEEP, [0, 1.35, 0.65], Z, [1.35, 1.1, 1])
    .add(gem(0.42, 1.25, 0.65), GLOW, [0, 1.4, 1.22], [0.2, 0, 0], 1, "glow")
    .add(gem(0.18, 0.8, 0.5), 0xe8fbff, [0, 1.4, 1.38], [0.2, 0, 0], 1, "glow");
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    b.aim(crystal(0.18, 0.8 + (i % 3) * 0.22, 5, 0.2), i % 2 ? ICE : PALE, [Math.cos(a) * 0.85, 1.75, Math.sin(a) * 0.85], [Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45]);
  }
  for (const s of [1, -1]) {
    for (const z of [-0.7, 0.65]) {
      b.aim(cyl(0.18, 0.3, 1.05, 6), DARK, [s * 0.85, 0.65, z], [s * 0.12, -1, z * 0.12])
        .add(gem(0.25, 0.55, 0.75), DEEP, [s * 0.9, 0.18, z + 0.15]);
      for (let c = 0; c < 3; c++) b.aim(crystal(0.065, 0.5, 4, 0.15), PALE, [s * 0.9 + (c - 1) * 0.13, 0.12, z + 0.38], [(c - 1) * 0.15, -0.2, 1]);
    }
    for (let i = 0; i < 5; i++) b.aim(crystal(0.22, 1.5 - i * 0.16, 4, 0.2, 0.25), i % 2 ? GLOW : ICE, [s * 0.75, 1.5, -0.25], [s, 0.5 - i * 0.25, -0.45], 1, i % 2 ? "glow" : "lit");
  }
  for (let i = 0; i < 5; i++) b.aim(crystal(0.16 - i * 0.015, 0.8, 5, 0.2), i % 2 ? ICE : DARK, [0, 1.15 - i * 0.08, -1.25 - i * 0.38], [0, -0.2, -1]);
  b.build(body);
  const heads = [-0.72, 0, 0.72].map((x, i) => {
    const head = new THREE.Group();
    head.position.set(x, 2.0 + (i === 1 ? 0.35 : 0), 0.8);
    const h = new PB()
      .aim(cyl(0.2, 0.3, 0.8, 7), DARK, [0, -0.25, -0.25], [0, 0.8, 0.5])
      .add(sph(0.34, 9, 7), DEEP, Z, Z, [1, 0.9, 1.2])
      .add(box(0.42, 0.22, 0.55), DARK, [0, -0.08, 0.42], [0.12, 0, 0])
      .add(box(0.36, 0.08, 0.5), GLOW, [0, -0.22, 0.42], [0.12, 0, 0], 1, "glow")
      .add(gem(0.1, 0.4, 0.5), GLOW, [0, 0.05, 0.38], [PI / 2, 0, 0], 1, "glow");
    for (const s of [1, -1]) {
      h.add(sph(0.055, 5, 4), 0xc9f7ff, [s * 0.17, 0.08, 0.28], Z, 1, "glow")
        .aim(crystal(0.1, 0.85, 5, 0.12), PALE, [s * 0.2, 0.2, -0.1], [s * 0.45, 1, -0.45])
        .aim(crystal(0.07, 0.55, 5, 0.15), ICE, [s * 0.32, 0.05, -0.05], [s, 0.35, -0.2]);
      for (let t = 0; t < 3; t++) h.aim(cone(0.035, 0.22, 4), PALE, [s * (0.06 + t * 0.08), -0.21, 0.62], [0, -1, 0.1]);
    }
    for (let c = 0; c < 5; c++) h.aim(crystal(0.07, 0.45 + (c % 2) * 0.2, 4, 0.15), c % 2 ? GLOW : PALE, [(c - 2) * 0.1, 0.26, -0.18], [(c - 2) * 0.25, 1, -0.3], 1, c % 2 ? "glow" : "lit");
    h.build(head);
    body.add(head);
    return head;
  });
  body.add(at(glowSprite(0x62d9ff, 3.8, 0.45), 0, 1.4, 1.1));
  outline(root);
  const state = { v: 0 };
  return { root, scale: 2.65, update(e, t, dt) {
    const w = wind(e, dt, state);
    body.position.y = Math.sin(t * 1.8) * 0.08;
    body.rotation.x = -w * 0.18;
    heads.forEach((h, i) => {
      h.rotation.set(w * 0.4 + Math.sin(t * 2 + i) * 0.05, (i - 1) * 0.18 + Math.sin(t * 1.3 + i) * 0.15, (i - 1) * -0.08);
      h.position.y = 2 + (i === 1 ? 0.35 : 0) + Math.sin(t * 2.2 + i) * 0.06;
    });
  } };
}

/** Stage 50: a huge obsidian titan, magma fissures, demonic horns and a spiked mace. */
function colossus(): BossRig {
  const root = new THREE.Group();
  const ROCK = 0x17171d, ROCK2 = 0x30282a, LAVA = 0xff4b16, HOT = 0xffb13b;
  const b = new PB()
    .add(gem(0.95, 1.8, 0.75), ROCK, [0, 2.15, 0])
    .add(sph(0.68, 8, 6), ROCK2, [0, 1.15, 0], Z, [1.15, 0.75, 0.8])
    .add(gem(0.42, 1.1, 0.5), LAVA, [0, 2.2, 0.63], Z, 1, "glow")
    .add(gem(0.16, 0.7, 0.4), HOT, [0, 2.2, 0.72], Z, 1, "glow");
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    b.aim(crystal(0.22, 0.75 + (i % 3) * 0.25, 5, 0.2), i % 4 === 0 ? LAVA : ROCK2, [Math.cos(a) * 0.85, 2.4 + Math.sin(a) * 0.45, Math.sin(a) * 0.45], [Math.cos(a), 0.5, Math.sin(a)], 1, i % 4 === 0 ? "glow" : "lit");
  }
  for (const s of [1, -1]) {
    b.add(gem(0.5, 1.35, 0.7), ROCK, [s * 0.55, 0.55, 0])
      .add(box(0.65, 0.3, 0.85), ROCK2, [s * 0.58, 0.08, 0.2])
      .add(sph(0.65, 8, 6), ROCK2, [s * 1.0, 2.65, 0]);
    for (let i = 0; i < 4; i++) b.aim(crystal(0.16, 0.75, 5, 0.15), i === 1 ? LAVA : ROCK, [s * (0.8 + i * 0.15), 2.85, -0.15], [s * (0.3 + i * 0.25), 1, -0.2], 1, i === 1 ? "glow" : "lit");
    b.add(gem(0.06, 0.85, 0.3), LAVA, [s * 0.54, 0.62, 0.4], [0, 0, s * 0.25], 1, "glow");
  }
  b.build(root);
  const head = new THREE.Group();
  head.position.set(0, 3.25, 0.15);
  const h = new PB().add(gem(0.46, 0.95, 0.65), ROCK, Z).add(box(0.55, 0.14, 0.16), LAVA, [0, 0.02, 0.4], Z, 1, "glow");
  for (const s of [1, -1]) {
    h.add(sph(0.07, 5, 4), HOT, [s * 0.16, 0.05, 0.46], Z, 1, "glow")
      .aim(crystal(0.15, 1.05, 5, 0.12), ROCK2, [s * 0.3, 0.25, -0.05], [s * 0.65, 1, -0.2]);
  }
  for (let i = 0; i < 5; i++) h.aim(crystal(0.09, 0.6 + (i % 2) * 0.25, 5, 0.12), i === 2 ? LAVA : ROCK2, [(i - 2) * 0.16, 0.3, -0.1], [(i - 2) * 0.3, 1, 0], 1, i === 2 ? "glow" : "lit");
  h.build(head);
  root.add(head);
  const arms = [1, -1].map((s) => {
    const arm = new THREE.Group();
    arm.position.set(s * 1.12, 2.55, 0);
    new PB().add(gem(0.42, 1.25, 0.65), ROCK, [0, -0.55, 0])
      .add(gem(0.5, 1.25, 0.75), ROCK2, [0, -1.5, 0.12])
      .add(gem(0.08, 1.1, 0.3), LAVA, [0, -1.35, 0.5], Z, 1, "glow")
      .add(sph(0.45, 8, 6), ROCK, [0, -2.05, 0.2]).build(arm);
    root.add(arm);
    return arm;
  });
  const mace = new THREE.Group();
  mace.position.set(0, -2.0, 0.25);
  const mp = new PB().aim(cyl(0.11, 0.14, 2.8, 7), ROCK2, [0, -0.3, 0.8], [0, -0.2, 1])
    .add(gem(0.75, 1.4, 0.75), ROCK, [0, -0.55, 2.15])
    .add(gem(0.3, 0.85, 0.3), LAVA, [0, -0.55, 2.45], Z, 1, "glow");
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10;
    mp.aim(crystal(0.17, 0.9, 5, 0.12), i % 3 === 0 ? HOT : ROCK2, [Math.cos(a) * 0.55, -0.55 + Math.sin(a) * 0.45, 2.15], [Math.cos(a), Math.sin(a), 0.25], 1, i % 3 === 0 ? "glow" : "lit");
  }
  mp.build(mace);
  arms[1]!.add(mace);
  root.add(at(glowSprite(0xff4b16, 4.2, 0.38), 0, 2.1, 0.7));
  outline(root);
  const state = { v: 0 };
  return { root, scale: 2.55, update(e, t, dt) {
    const w = wind(e, dt, state);
    root.position.y = Math.abs(Math.sin(t * 1.4)) * 0.06;
    head.rotation.set(-w * 0.25, Math.sin(t * 0.8) * 0.12, 0);
    arms[0]!.rotation.x = -w * 1.8 + Math.sin(t * 1.5) * 0.08;
    arms[1]!.rotation.set(-w * 2.5, 0, -0.15 - w * 0.5);
  } };
}

/** Stage 75: a hovering cosmic dragon with nebula wings and a black-hole crown. */
function voidDragon(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const VOID = 0x130e2d, PURPLE = 0x55309b, NEBULA = 0xb45cff, STAR = 0xe8d5ff;
  const b = new PB()
    .add(sph(0.55, 10, 8), VOID, [0, 1.25, 0], Z, [0.9, 0.85, 1.8])
    .add(gem(0.25, 0.9, 0.4), NEBULA, [0, 1.25, 0.75], [PI / 2, 0, 0], 1, "glow");
  for (let i = 0; i < 7; i++) b.aim(crystal(0.1, 0.65, 5, 0.15), i % 2 ? NEBULA : PURPLE, [0, 1.6, -0.65 + i * 0.25], [0, 1, -0.2], 1, i % 2 ? "glow" : "lit");
  for (const s of [1, -1]) {
    for (let i = 0; i < 3; i++) b.aim(crystal(0.07, 0.75, 4, 0.15), STAR, [s * 0.35, 0.85, 0.3 - i * 0.55], [s * 0.3, -1, 0.4], 1, "glow");
  }
  b.build(body);
  const head = new THREE.Group();
  head.position.set(0, 1.45, 1.3);
  const hp = new PB().add(sph(0.35, 9, 7), PURPLE, Z, Z, [0.9, 0.75, 1.35])
    .add(gem(0.16, 0.55, 0.35), NEBULA, [0, -0.05, 0.52], [PI / 2, 0, 0], 1, "glow");
  for (const s of [1, -1]) {
    hp.add(sph(0.05, 5, 4), STAR, [s * 0.17, 0.08, 0.32], Z, 1, "glow")
      .aim(crystal(0.1, 1.1, 5, 0.12), VOID, [s * 0.2, 0.18, -0.12], [s * 0.55, 0.8, -1])
      .aim(crystal(0.055, 0.8, 5, 0.12), NEBULA, [s * 0.25, 0.22, -0.12], [s * 0.55, 0.8, -1], 1, "glow");
  }
  hp.build(head);
  body.add(head);
  const wings = [1, -1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.35, 1.45, 0.25);
    const p = new PB();
    for (let i = 0; i < 7; i++) {
      const a = 0.15 + i * 0.24, len = 3.4 - Math.abs(i - 2) * 0.28;
      const d: V3 = [s * Math.cos(a), Math.sin(a) * 0.8, -0.35 - i * 0.1];
      p.aim(crystal(0.32, len, 5, 0.2, 0.12), i % 2 ? PURPLE : VOID, Z, d)
        .aim(crystal(0.055, len * 1.02, 4, 0.15), i % 2 ? NEBULA : STAR, [0, 0.025, 0], d, 1, "glow");
    }
    p.build(w);
    body.add(w);
    return { w, s };
  });
  const tail: THREE.Group[] = [];
  let parent: THREE.Object3D = body;
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Group();
    seg.position.set(0, i === 0 ? 1.15 : 0, i === 0 ? -1.0 : -0.48);
    new PB().add(sph(0.3 - i * 0.035, 8, 6), i % 2 ? PURPLE : VOID, Z)
      .aim(crystal(0.07, 0.45, 4, 0.15), NEBULA, [0, 0.2, 0], [0, 1, -0.3], 1, "glow").build(seg);
    parent.add(seg); parent = seg; tail.push(seg);
  }
  const hole = new THREE.Group();
  hole.position.set(0, 3.2, -0.2);
  hole.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8), new THREE.MeshBasicMaterial({ color: 0x030106, fog: false })));
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(tor(0.5 + i * 0.18, 0.025, TAU, 24), new THREE.MeshBasicMaterial({ color: i === 1 ? STAR : NEBULA, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.set(PI / 2 + i * 0.4, i * 0.5, 0);
    hole.add(ring);
  }
  hole.add(glowSprite(0x9c45ff, 2.5, 0.45));
  body.add(hole);
  outline(root);
  const state = { v: 0 };
  return { root, scale: 2.6, update(e, t, dt) {
    const w = wind(e, dt, state);
    body.position.y = 0.7 + Math.sin(t * 1.8) * 0.18;
    body.rotation.x = -0.12 + w * 0.25;
    head.rotation.set(w * 0.45, Math.sin(t) * 0.15, 0);
    wings.forEach(({ w: wing, s }) => { wing.rotation.z = s * (0.15 + Math.sin(t * (e.phase === 2 ? 6 : 3.5)) * 0.35 + w * 0.5); wing.rotation.y = s * -0.2; });
    tail.forEach((seg, i) => { seg.rotation.y = Math.sin(t * 2 - i * 0.5) * 0.22; seg.rotation.x = Math.cos(t * 1.5 + i) * 0.08; });
    hole.rotation.y = t * 1.5;
    hole.scale.setScalar(1 + Math.sin(t * 4) * 0.08 + (e.phase === 2 ? 0.35 : 0));
  } };
}

/** Stage 100: the final dark knight, jagged crimson sword, torn cape and True Form silhouette. */
function archon(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const ARM = 0x17151d, ARM2 = 0x39222d, RED = 0xe52838, HOT = 0xff7a65, CAPE = 0x5c101d;
  const b = new PB()
    .add(gem(0.55, 1.45, 0.55), ARM, [0, 1.65, 0])
    .add(gem(0.32, 0.9, 0.4), RED, [0, 1.7, 0.48], Z, 1, "glow")
    .add(cyl(0.3, 0.58, 0.85, 8), ARM2, [0, 0.65, 0]);
  for (const s of [1, -1]) {
    b.add(gem(0.23, 1.1, 0.45), ARM, [s * 0.3, 0.05, 0])
      .add(sph(0.43, 8, 6), ARM2, [s * 0.67, 2.05, 0])
      .add(gem(0.24, 0.85, 0.45), ARM, [s * 0.7, 1.25, 0.1]);
    for (let i = 0; i < 4; i++) b.aim(crystal(0.1, 0.75 + i * 0.12, 5, 0.12), i === 2 ? RED : ARM2, [s * (0.5 + i * 0.13), 2.18, -0.1], [s * (0.5 + i * 0.2), 1, -0.2], 1, i === 2 ? "glow" : "lit");
  }
  for (let i = 0; i < 7; i++) b.aim(crystal(0.09, 0.5 + (i % 2) * 0.25, 4, 0.15), ARM2, [(i - 3) * 0.14, 1.0, -0.3], [(i - 3) * 0.2, -0.7, -1]);
  b.build(body);
  const head = new THREE.Group();
  head.position.set(0, 2.65, 0.08);
  const h = new PB().add(gem(0.32, 0.85, 0.45), ARM, Z).add(box(0.45, 0.09, 0.08), RED, [0, 0.03, 0.35], Z, 1, "glow");
  for (const s of [1, -1]) {
    h.add(sph(0.045, 5, 4), HOT, [s * 0.12, 0.02, 0.4], Z, 1, "glow")
      .aim(crystal(0.09, 0.95, 5, 0.1), ARM2, [s * 0.22, 0.22, -0.05], [s * 0.65, 1, -0.2]);
  }
  for (let i = 0; i < 5; i++) h.aim(crystal(0.07, 0.7 + (i === 2 ? 0.4 : 0), 5, 0.12), i === 2 ? RED : ARM2, [(i - 2) * 0.13, 0.26, -0.08], [(i - 2) * 0.35, 1, 0], 1, i === 2 ? "glow" : "lit");
  h.build(head);
  body.add(head);
  const sword = new THREE.Group();
  sword.position.set(-0.82, 1.55, 0.15);
  const sp = new PB().aim(cyl(0.055, 0.055, 1.1, 6), ARM2, [0, -0.6, 0.2], [0, -0.2, 1])
    .aim(crystal(0.32, 3.5, 5, 0.18, 0.25), ARM, [0, 0, 1.0], [0, 0.15, 1])
    .aim(crystal(0.11, 3.55, 4, 0.18, 0.2), RED, [0, 0, 1.02], [0, 0.15, 1], 1, "glow")
    .aim(crystal(0.035, 3.6, 4, 0.18), HOT, [0, 0.02, 1.02], [0, 0.15, 1], 1, "glow");
  for (let i = 0; i < 6; i++) sp.aim(crystal(0.08, 0.45, 4, 0.12), RED, [0, -0.15, 1.4 + i * 0.45], [i % 2 ? 1 : -1, 0.2, 0.3], 1, "glow");
  sp.build(sword);
  body.add(sword);
  const cape = new THREE.Group();
  cape.position.set(0, 2.05, -0.3);
  const cp = new PB();
  for (let i = 0; i < 9; i++) cp.aim(crystal(0.25, 2.2 + (i % 3) * 0.45, 4, 0.25, 0.15), i % 2 ? CAPE : 0x2e0c16, [(i - 4) * 0.12, 0, 0], [(i - 4) * 0.12, -1, -0.35]);
  cp.build(cape);
  body.add(cape);
  body.add(at(glowSprite(0xe52838, 3.8, 0.4), 0, 1.7, 0.5));
  outline(root);
  const state = { v: 0 };
  return { root, scale: 2.85, update(e, t, dt) {
    const w = wind(e, dt, state);
    const target = e.phase === 2 ? 1.22 : 1;
    body.scale.lerp(new THREE.Vector3(target, target, target), 1 - Math.exp(-4 * dt));
    body.position.y = e.phase === 2 ? 0.25 + Math.sin(t * 2) * 0.12 : 0;
    head.rotation.set(-w * 0.25, Math.sin(t * 1.2) * 0.12, 0);
    sword.rotation.set(-w * 2.2 + Math.sin(t) * 0.05, 0, -0.25 - w * 0.5);
    cape.rotation.x = -0.1 + Math.sin(t * 2.4) * 0.08;
    cape.rotation.y = Math.sin(t * 1.3) * 0.1;
  } };
}

export function buildWorldBosses(): BossRig[] {
  return [chimera(), colossus(), voidDragon(), archon()];
}
