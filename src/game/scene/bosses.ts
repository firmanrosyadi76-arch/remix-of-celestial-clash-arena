// The three bosses, world bosses, and the extra monsters.
import * as THREE from "three";
import type { Enemy } from "../engine";
import { PB, box, cone, crystal, cyl, gem, glowSprite, mats, outline, sph, tor, type V3 } from "./builders";
import { buildWorldBosses } from "./worldBosses";

const PI = Math.PI;
const TAU = PI * 2;
const Z: V3 = [0, 0, 0];

export interface BossRig {
  root: THREE.Group;
  scale: number;
  update: (e: Enemy, t: number, dt: number) => void;
}

const wind = (e: Enemy, dt: number, state: { v: number }) => {
  state.v += ((e.wind > 0 ? 1 : 0) - state.v) * (1 - Math.exp(-8 * dt));
  return state.v;
};

function buildDemon(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const RED = 0xd93829, DARK = 0x3d1418, GOLD = 0xf5b738, OR = 0xff7034;
  new PB()
    .add(gem(0.85, 1.6, 0.75), DARK, [0, 1.8, 0])
    .add(gem(0.5, 1.2, 0.6), RED, [0, 1.85, 0.45])
    .add(sph(0.5, 8, 6), DARK, [0, 0.9, 0], Z, [1.1, 0.8, 0.9]).build(body);
  for (const s of [1, -1]) {
    new PB().add(gem(0.4, 1.1, 0.5), DARK, [s * 0.45, 0.5, 0]).build(body);
  }
  const head = new THREE.Group();
  head.position.set(0, 2.7, 0.2);
  const hp = new PB()
    .add(gem(0.45, 0.85, 0.55), DARK, Z)
    .add(box(0.4, 0.12, 0.2), OR, [0, 0, 0.32], Z, 1, "glow");
  for (const s of [1, -1]) {
    hp.aim(crystal(0.12, 1.2, 5, 0.15), GOLD, [s * 0.25, 0.3, -0.1], [s * 0.5, 1, -0.3], 1, "lit");
  }
  hp.build(head);
  body.add(head);

  const arms = [1, -1].map((s) => {
    const a = new THREE.Group();
    a.position.set(s * 1.0, 2.2, 0);
    new PB().add(gem(0.35, 1.2, 0.5), DARK, [0, -0.6, 0]).build(a);
    body.add(a);
    return a;
  });

  outline(root);
  const state = { v: 0 };
  return {
    root,
    scale: 2.3,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = Math.sin(t * 2) * 0.08;
      head.rotation.set(-w * 0.3, Math.sin(t) * 0.1, 0);
      arms[0]!.rotation.x = -w * 1.5;
      arms[1]!.rotation.x = -w * 1.5;
    },
  };
}

function buildReaper(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const ROBE = 0x1a1c2e, TEAL = 0x4dd0e1;
  new PB().add(cyl(0.2, 0.7, 2.2, 8), ROBE, [0, 1.2, 0]).build(body);
  const head = new THREE.Group();
  head.position.set(0, 2.5, 0);
  new PB().add(sph(0.3, 8, 6), TEAL, Z, Z, 1, "glow").build(head);
  body.add(head);

  outline(root);
  const state = { v: 0 };
  return {
    root,
    scale: 2.2,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = 0.4 + Math.sin(t * 2) * 0.15;
      head.rotation.y = Math.sin(t * 1.2) * 0.2 - w * 0.2;
    },
  };
}

function buildWyrm(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const SCALE = 0x241734, PURPLE = 0xa855f7;
  new PB().add(sph(0.6, 9, 7), SCALE, [0, 1.2, 0], Z, [1, 0.9, 1.8]).build(body);
  body.add(at(glowSprite(PURPLE, 3.5, 0.4), 0, 1.2, 0.5));
  outline(root);
  return {
    root,
    scale: 2.4,
    update(e, t) {
      body.position.y = 0.3 + Math.sin(t * 2) * 0.12;
      body.rotation.y = Math.sin(t * 1.4) * 0.2;
    },
  };
}

export const buildBosses = (): BossRig[] => {
  // PENGGABUNGAN: 3 Mini Boss + 5 World Boss Baru dari referensi fotomu!
  const rigs = [buildDemon(), buildReaper(), buildWyrm(), ...buildWorldBosses()];
  const solid = mats().lit.clone();
  solid.transparent = false;
  solid.opacity = 1;
  solid.depthWrite = true;
  solid.side = THREE.FrontSide;
  solid.onBeforeCompile = mats().lit.onBeforeCompile;

  rigs.forEach((rig) => {
    rig.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material === mats().lit) obj.material = solid;
    });
  });

  return rigs;
};

export function batGeo() {
  const pb = new PB().add(sph(0.2, 6, 5), 0x221a28, Z, Z, [1, 0.8, 1.3]);
  return pb.geometry("lit")!;
}

export function bruteGeo() {
  const pb = new PB().add(box(0.8, 1.2, 0.6), 0x3d2817, [0, 0.6, 0]);
  return pb.geometry("lit")!;
}

export function shamanGeo() {
  const pb = new PB().add(cyl(0.15, 0.35, 0.9, 7), 0x4a1d68, [0, 0.45, 0]);
  return pb.geometry("lit")!;
}

function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number) {
  o.position.set(x, y, z);
  return o;
}
