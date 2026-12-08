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
    b.aim(cyl(0.32, 0.42, 1, 7), DARK, [s * 0.95, 0.9, 0.5], [s * 0.25, -1, 0.4])
      .aim(cyl(0.24, 0.32, 0.9, 7), DEEP, [s * 1.15, 0.45, 0.15], [0, -1, -0.4])
      .add(box(0.55, 0.22, 0.72), 0x0c1728, [s * 1.2, 0.1, 0.2])
      .aim(cyl(0.28, 0.36, 1, 7), DARK, [s * 0.85, 0.9, -0.65], [s * 0.2, -1, -0.2])
      .aim(cyl(0.22, 0.28, 0.9, 7), DEEP, [s * 1, 0.45, -0.9], [0, -1, 0.3])
      .add(box(0.5, 0.22, 0.65), 0x0c1728, [s * 1.05, 0.1, -0.85]);
    for (let i = 0; i < 3; i++) {
      b.aim(crystal(0.08, 0.45, 4, 0.15), PALE, [s * (1 + i * 0.16), 0.12, 0.58], [(i - 1) * 0.2, -0.2, 1]);
      b.aim(crystal(0.07, 0.4, 4, 0.15), PALE, [s * (0.9 + i * 0.15), 0.12, -0.5], [(i - 1) * 0.2, -0.2, -1]);
    }
  }
  b.build(body);
  body.add(at(glowSprite(0x62d9ff, 3.4, 0.45), 0, 1.4, 1.2));
  const heads = [-0.62, 0, 0.62].map((xOff, idx) => {
    const h = new THREE.Group();
    h.position.set(xOff, 1.7, 1.15 - Math.abs(xOff) * 0.35);
    const pb = new PB()
      .add(sph(0.42, 9, 7), DARK, Z, Z, [1, 0.85, 1.45])
      .aim(cyl(0.18, 0.32, 0.7, 7), DEEP, [0, -0.05, 0.75], [0, -0.15, 1])
      .aim(crystal(0.12, 0.9, 5, 0.12), PALE, [0, 0.25, 0.2], [0, 0.6, -1])
      .add(gem(0.08, 0.28, 0.5), GLOW, [0, 0.05, 0.85], [PI / 2, 0, 0], 1, "glow");
    for (const s of [1, -1]) {
      pb.add(gem(0.04, 0.14, 0.5), 0xffffff, [s * 0.18, 0.08, 0.55], Z, 1, "glow")
        .aim(crystal(0.09, 0.8, 5, 0.12), PALE, [s * 0.24, 0.2, -0.05], [s * 0.7, 0.8, -0.4])
        .aim(crystal(0.06, 0.5, 4, 0.15), ICE, [s * 0.32, 0.05, 0.2], [s, 0.3, 0.4]);
    }
    pb.build(h);
    body.add(h);
    return { h, xOff, idx };
  });
  outline(root, 700);
  const state = { v: 0 };
  return {
    root,
    scale: 2.7,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = Math.sin(t * 1.8) * 0.08;
      heads.forEach(({ h, idx, xOff }) => {
        const ph = t * 1.5 + idx * 1.2;
        h.rotation.set(-w * 0.4 + Math.sin(ph) * 0.1, xOff * 0.2 + Math.cos(ph * 0.8) * 0.15, Math.sin(ph * 0.6) * 0.08);
      });
    },
  };
}

/** Stage 50: a colossal obsidian golem with exposed magma vents and a two-handed hammer. */
function colossus(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const OBS = 0x141219, CRK = 0x3d201c, LAVA = 0xff4b16, HOT = 0xffbf45, CORE = 0x221a22;
  const b = new PB()
    .add(box(1.7, 1.4, 1.2), OBS, [0, 2.2, 0])
    .add(box(1.2, 1.1, 0.9), CORE, [0, 1.1, 0])
    .add(gem(0.35, 1, 0.6), LAVA, [0, 2.3, 0.64], Z, 1, "glow")
    .add(gem(0.18, 0.6, 0.45), HOT, [0, 2.3, 0.68], Z, 1, "glow");
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1;
    b.add(box(0.12, 0.35, 0.18), HOT, [s * (0.3 + (i % 3) * 0.22), 1.9 + Math.floor(i / 2) * 0.25, 0.61], [0, 0, (i % 3) * 0.2], 1, "glow");
  }
  for (const s of [1, -1]) {
    b.add(box(0.65, 1.2, 0.65), OBS, [s * 0.55, 0.55, 0])
      .add(box(0.75, 0.28, 0.95), CRK, [s * 0.55, 0.12, 0.12])
      .add(box(0.85, 0.75, 0.85), OBS, [s * 1.35, 2.55, 0]);
    for (let i = 0; i < 3; i++) b.aim(crystal(0.14, 0.6, 4, 0.2), LAVA, [s * (1.2 + i * 0.2), 2.85, -0.15 + i * 0.15], [s * 0.4, 1, 0], 1, "glow");
  }
  b.build(body);
  body.add(at(glowSprite(0xff4b16, 3.6, 0.45), 0, 2.3, 0.7));
  const head = new THREE.Group();
  head.position.set(0, 3.1, 0.2);
  const hp = new PB()
    .add(box(0.7, 0.6, 0.65), OBS, Z)
    .add(box(0.55, 0.12, 0.18), HOT, [0, 0.05, 0.34], Z, 1, "glow")
    .aim(crystal(0.16, 0.9, 5, 0.15), CRK, [0, 0.35, -0.1], [0, 1, -0.4]);
  for (const s of [1, -1]) hp.aim(crystal(0.12, 0.7, 5, 0.15), CRK, [s * 0.25, 0.3, -0.1], [s * 0.5, 1, -0.3]);
  hp.build(head);
  body.add(head);
  const mace = new THREE.Group();
  mace.position.set(1.4, 2.2, 0.2);
  const mp = new PB()
    .aim(cyl(0.08, 0.08, 3.8, 6), 0x2a2228, [0, 0.2, 0.5], [0, 1, 0.1])
    .add(box(0.9, 1.4, 0.9), OBS, [0, 1.6, 0.65])
    .add(gem(0.25, 0.9, 0.4), HOT, [0, 1.6, 1.12], Z, 1, "glow")
    .add(gem(0.25, 0.9, 0.4), HOT, [0, 1.6, 0.18], Z, 1, "glow");
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) mp.aim(crystal(0.11, 0.55, 4, 0.2), LAVA, [s * 0.46, 1.1 + i * 0.32, 0.65], [s, 0, 0], 1, "glow");
  mp.build(mace);
  body.add(mace);
  outline(root, 800);
  const state = { v: 0 };
  return {
    root,
    scale: 2.8,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = Math.sin(t * 1.4) * 0.06;
      head.rotation.set(-w * 0.25, Math.sin(t * 1.1) * 0.1, 0);
      mace.rotation.set(-w * 2.2 + Math.sin(t * 1.4) * 0.08, 0, -0.2 - w * 0.3);
    },
  };
}

/** Stage 75: an abyssal void dragon with feathered stellar wings and drifting black-hole halos. */
function voidDragon(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const V1 = 0x161326, V2 = 0x2b1e4a, STAR = 0x8a45ff, GLOW = 0xd8b4fe, GOLD = 0xf5d061;
  const b = new PB()
    .add(sph(0.7, 10, 8), V1, [0, 1.6, 0], Z, [1, 1.1, 1.8])
    .add(sph(0.55, 9, 7), V2, [0, 1.7, 0.8], Z, [1, 0.95, 1.2])
    .add(gem(0.22, 0.8, 0.5), GLOW, [0, 1.65, 1.4], [0.3, 0, 0], 1, "glow")
    .aim(crystal(0.18, 1.4, 5, 0.2), GOLD, [0, 1.9, -0.8], [0, 0.3, -1], 1, "glow");
  for (let i = 0; i < 7; i++) {
    b.aim(crystal(0.14, 0.7 + (i % 2) * 0.25, 4, 0.2), STAR, [0, 2 - i * 0.2, 0.8 - i * 0.32], [0, 1, -0.4], 1, "glow");
  }
  b.build(body);
  body.add(at(glowSprite(0xb45cff, 3.8, 0.5), 0, 1.65, 0.4));
  const halos: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(tor(1.3 + i * 0.35, 0.024, TAU, 32), new THREE.MeshBasicMaterial({ color: i === 1 ? GOLD : STAR, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.rotation.x = PI / 2 + i * 0.4;
    ring.position.set(0, 1.6, 0.2);
    body.add(ring);
    halos.push(ring);
  }
  const wings = [1, -1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.45, 1.9, -0.2);
    const wp = new PB();
    for (let i = 0; i < 6; i++) {
      const a = 1.2 - i * 0.38;
      const len = 3.2 - Math.abs(i - 2) * 0.35;
      const d: V3 = [s * Math.cos(a), Math.sin(a), -0.4];
      wp.aim(crystal(0.3, len, 4, 0.25, 0.1), i % 2 ? V2 : V1, Z, d).aim(crystal(0.06, len * 1.05, 4, 0.15), i % 2 ? GLOW : GOLD, [0, 0, 0.04], d, 1, "glow");
    }
    wp.build(w);
    body.add(w);
    return { w, s };
  });
  const head = new THREE.Group();
  head.position.set(0, 1.9, 1.5);
  const hp = new PB()
    .add(sph(0.38, 9, 7), V1, Z, Z, [1, 0.8, 1.5])
    .add(gem(0.12, 0.4, 0.4), GOLD, [0, 0.1, 0.9], [PI / 2, 0, 0], 1, "glow");
  for (const s of [1, -1]) {
    hp.add(sph(0.05, 5, 4), GLOW, [s * 0.16, 0.06, 0.6], Z, 1, "glow")
      .aim(crystal(0.11, 1.1, 5, 0.15), GOLD, [s * 0.2, 0.22, 0.1], [s * 0.4, 0.8, -0.6], 1, "glow")
      .aim(crystal(0.08, 0.7, 5, 0.15), STAR, [s * 0.3, 0.1, 0.2], [s * 0.8, 0.4, -0.4]);
  }
  hp.build(head);
  body.add(head);
  outline(root, 800);
  const state = { v: 0 };
  return {
    root,
    scale: 2.6,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = 0.4 + Math.sin(t * 2) * 0.15;
      head.rotation.set(-w * 0.35 + Math.sin(t * 1.4) * 0.1, Math.sin(t * 0.9) * 0.18, 0);
      wings.forEach(({ w: wg, s }) => {
        wg.rotation.y = s * (Math.sin(t * 2.4) * 0.25 - 0.25 + w * 0.6);
        wg.rotation.z = Math.sin(t * 2.4) * 0.12;
      });
      halos.forEach((h, i) => {
        h.rotation.z = t * (i % 2 ? 1.2 : -1.2);
        h.rotation.y = t * 0.5 * (i + 1);
      });
    },
  };
}

/** Stage 100: the Archon of Cataclysm; floating sovereign in layered armor with an orbital greatsword. */
function archon(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const ARM = 0x1a121e, ARM2 = 0x2f2136, GOLD = 0xffc857, RED = 0xff2e4c, BLK = 0x0c080e;
  const b = new PB()
    .add(cyl(0.24, 0.55, 1.4, 8), ARM, [0, 1.4, 0])
    .add(sph(0.42, 9, 7), ARM2, [0, 2.1, 0], Z, [1.2, 0.9, 0.9])
    .add(gem(0.18, 0.55, 0.5), RED, [0, 2.1, 0.42], Z, 1, "glow")
    .add(gem(0.08, 0.28, 0.5), GOLD, [0, 2.1, 0.45], Z, 1, "glow");
  for (let i = 0; i < 6; i++) {
    b.add(tor(0.32 + i * 0.04, 0.02, PI, 10), GOLD, [0, 1.95 - i * 0.14, 0.22], [PI / 2, 0, 0]);
  }
  for (const s of [1, -1]) {
    b.aim(crystal(0.18, 0.8, 5, 0.15), GOLD, [s * 0.48, 2.3, 0], [s * 0.8, 0.6, 0])
      .aim(crystal(0.14, 0.9, 5, 0.15), RED, [s * 0.55, 2.45, -0.05], [s * 0.9, 0.9, -0.2], 1, "glow");
  }
  b.build(body);
  const head = new THREE.Group();
  head.position.set(0, 2.65, 0.05);
  const hp = new PB()
    .add(sph(0.26, 8, 6), BLK, Z)
    .add(box(0.28, 0.06, 0.12), GOLD, [0, 0.02, 0.25], Z, 1, "glow")
    .add(gem(0.06, 0.2, 0.4), RED, [0, 0.02, 0.28], Z, 1, "glow");
  for (let i = 0; i < 4; i++) hp.aim(crystal(0.06, 0.55 - i * 0.08, 4, 0.2), GOLD, [(i - 1.5) * 0.08, 0.32, -0.05], [0, 1, -0.3]);
  hp.build(head);
  body.add(head);
  const sword = new THREE.Group();
  sword.position.set(0.95, 2, 0.3);
  const sp = new PB()
    .aim(cyl(0.04, 0.04, 3.6, 6), GOLD, [0, 0, 0], [0, 1, 0.1])
    .add(box(0.42, 0.14, 0.18), GOLD, [0, -0.85, 0.1])
    .add(gem(0.22, 2.2, 0.35), BLK, [0, 0.6, 0.18], Z)
    .add(gem(0.1, 2.2, 0.35), RED, [0, 0.6, 0.19], Z, 1, "glow");
  for (let i = 0; i < 6; i++) sp.aim(crystal(0.08, 0.45, 4, 0.12), RED, [0, -0.15, 1.4 + i * 0.45], [i % 2 ? 1 : -1, 0.2, 0.3], 1, "glow");
  sp.build(sword);
  body.add(sword);
  body.add(at(glowSprite(0xe52838, 3.8, 0.4), 0, 1.7, 0.5));
  outline(root, 900);
  const state = { v: 0 };
  return {
    root,
    scale: 2.85,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = 0.25 + Math.sin(t * 2) * 0.12;
      head.rotation.set(-w * 0.25, Math.sin(t * 1.2) * 0.12, 0);
      sword.rotation.set(-w * 2 + Math.sin(t) * 0.05, w * 0.3, -0.25 - w * 0.5);
    },
  };
}

export function buildWorldBosses(): BossRig[] {
  return [chimera(), colossus(), voidDragon(), archon()];
}
