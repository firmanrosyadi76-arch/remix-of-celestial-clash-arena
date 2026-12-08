// Five World Bosses matching user visual references:
// 1. Amethyst Geode Titan (Stage 20)
// 2. Frostfang Ice Dragon (Stage 40)
// 3. Volcanic Molten Colossus (Stage 60)
// 4. Abyssal Singularity Colossus (Stage 80)
// 5. Chronos Celestial God (Stage 100 - Last Boss)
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

/** Stage 20: Amethyst Geode Titan - Giant purple crystal head, craggy stone armor, moss & crystal fists */
export function buildAmethystTitan(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const STONE = 0x24262b, MOSSY = 0x3a423b, AMETHYST = 0x9333ea, GLOW = 0xc084fc, BRIGHT = 0xf3e8ff;

  const b = new PB()
    .add(gem(1.1, 1.9, 0.9), STONE, [0, 2.1, 0])
    .add(sph(0.8, 10, 8), MOSSY, [0, 1.2, 0], Z, [1.3, 0.8, 0.9])
    .add(gem(0.45, 1.1, 0.6), AMETHYST, [0, 2.3, 0.65], Z, 1, "glow")
    .add(gem(0.2, 0.7, 0.4), GLOW, [0, 2.3, 0.76], Z, 1, "glow");

  // Shoulders & Chest Crags
  for (let i = 0; i < 14; i++) {
    const a = i * (TAU / 14);
    const isCrystal = i % 3 === 0;
    b.aim(crystal(0.2, 0.7 + (i % 3) * 0.3, 5, 0.2), isCrystal ? AMETHYST : STONE, [Math.cos(a) * 0.9, 2.3 + Math.sin(a) * 0.4, Math.sin(a) * 0.5], [Math.cos(a), 0.6, Math.sin(a)], 1, isCrystal ? "glow" : "lit");
  }

  // Legs & Feet
  for (const s of [1, -1]) {
    b.add(gem(0.55, 1.4, 0.75), STONE, [s * 0.6, 0.6, 0])
      .add(box(0.7, 0.35, 0.9), MOSSY, [s * 0.65, 0.1, 0.25]);
    for (let c = 0; c < 3; c++) {
      b.aim(crystal(0.12, 0.5, 4, 0.15), AMETHYST, [s * 0.65 + (c - 1) * 0.18, 0.12, 0.55], [(c - 1) * 0.2, -0.1, 1], 1, "glow");
    }
  }
  b.build(body);

  // Giant Amethyst Geode Head
  const head = new THREE.Group();
  head.position.set(0, 3.4, 0.1);
  const hp = new PB()
    .add(gem(0.85, 1.5, 0.75), AMETHYST, [0, 0.4, 0], Z, 1, "glow")
    .add(gem(0.45, 0.9, 0.45), BRIGHT, [0, 0.45, 0.15], Z, 1, "glow")
    .add(gem(0.9, 0.6, 0.8), STONE, [0, -0.1, 0]);
  for (let i = 0; i < 8; i++) {
    const a = i * (TAU / 8);
    hp.aim(crystal(0.18, 0.8, 5, 0.15), GLOW, [Math.cos(a) * 0.45, 0.6 + (i % 2) * 0.2, Math.sin(a) * 0.4], [Math.cos(a), 1, Math.sin(a)], 1, "glow");
  }
  hp.build(head);
  body.add(head);

  // Massive arms with crystal knuckles
  const arms = [1, -1].map((s) => {
    const arm = new THREE.Group();
    arm.position.set(s * 1.35, 2.6, 0);
    const ap = new PB()
      .add(gem(0.5, 1.3, 0.7), STONE, [0, -0.5, 0])
      .add(gem(0.6, 1.4, 0.8), MOSSY, [0, -1.5, 0.1])
      .add(sph(0.5, 8, 6), STONE, [0, -2.1, 0.2]);
    for (let c = 0; c < 4; c++) {
      ap.aim(crystal(0.14, 0.6, 5, 0.12), AMETHYST, [(c - 1.5) * 0.16, -2.2, 0.45], [0, -0.2, 1], 1, "glow");
    }
    ap.build(arm);
    body.add(arm);
    return arm;
  });

  body.add(at(glowSprite(0x9333ea, 4.5, 0.4), 0, 2.4, 0.7));
  outline(root);
  const state = { v: 0 };

  return {
    root,
    scale: 2.8,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = Math.abs(Math.sin(t * 1.6)) * 0.08;
      head.rotation.set(-w * 0.2, Math.sin(t * 1.1) * 0.15, 0);
      arms[0]!.rotation.x = -w * 1.8 + Math.sin(t * 1.4) * 0.1;
      arms[1]!.rotation.x = -w * 2.2 - Math.sin(t * 1.4) * 0.1;
    },
  };
}

/** Stage 40: Frostfang Ice Dragon - Velkhana-style sharp crystalline wings, horns and icicle tail */
export function buildFrostfangDragon(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const ICE = 0x67e8f9, PALE = 0xe0f2fe, DARK = 0x0f172a, GLOW = 0x38bdf8;

  const b = new PB()
    .add(sph(0.75, 10, 8), DARK, [0, 1.3, 0], Z, [1.1, 0.9, 2.1])
    .add(gem(0.35, 1.2, 0.5), GLOW, [0, 1.35, 0.9], [0.2, 0, 0], 1, "glow");

  // Dorsal ice spikes
  for (let i = 0; i < 11; i++) {
    b.aim(crystal(0.16 - i * 0.01, 1.2 - i * 0.06, 5, 0.15), i % 2 ? ICE : PALE, [0, 1.6 - i * 0.05, -1.0 + i * 0.28], [0, 1, -0.2], 1, i % 2 ? "glow" : "lit");
  }

  // Claws
  for (const s of [1, -1]) {
    for (const z of [-0.6, 0.7]) {
      b.aim(cyl(0.2, 0.28, 1.1, 6), DARK, [s * 0.8, 0.7, z], [s * 0.15, -1, z * 0.15]);
      for (let c = 0; c < 3; c++) b.aim(crystal(0.08, 0.6, 4, 0.12), PALE, [s * 0.8 + (c - 1) * 0.14, 0.12, z + 0.35], [(c - 1) * 0.15, -0.1, 1], 1, "glow");
    }
  }
  b.build(body);

  // Sharp Draconic Head with Ice Horns
  const head = new THREE.Group();
  head.position.set(0, 1.7, 1.6);
  const hp = new PB()
    .add(sph(0.4, 9, 7), DARK, Z, Z, [0.8, 0.8, 1.6])
    .add(box(0.35, 0.18, 0.8), PALE, [0, -0.05, 0.5], [0.1, 0, 0])
    .add(gem(0.15, 0.6, 0.3), GLOW, [0, 0.05, 0.6], [PI / 2, 0, 0], 1, "glow");

  // Crown Horns & Fangs
  for (const s of [1, -1]) {
    hp.aim(crystal(0.12, 1.6, 5, 0.15), PALE, [s * 0.22, 0.3, -0.1], [s * 0.4, 1, -0.4], 1, "glow")
      .aim(crystal(0.09, 1.2, 5, 0.12), ICE, [s * 0.35, 0.15, -0.05], [s * 0.8, 0.6, -0.3], 1, "glow");
    for (let f = 0; f < 4; f++) hp.aim(cone(0.03, 0.2, 4), PALE, [s * (0.06 + f * 0.06), -0.16, 0.75 - f * 0.12], [0, -1, 0.1]);
  }
  hp.build(head);
  body.add(head);

  // Massive Sharp Crystal Wings
  const wings = [1, -1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.6, 1.6, 0.1);
    const wp = new PB();
    for (let i = 0; i < 8; i++) {
      const a = 0.1 + i * 0.22, len = 3.6 - Math.abs(i - 3) * 0.3;
      const d: V3 = [s * Math.cos(a), Math.sin(a) * 0.9, -0.2 - i * 0.1];
      wp.aim(crystal(0.28, len, 5, 0.2), i % 2 ? ICE : DARK, Z, d)
        .aim(crystal(0.07, len * 1.05, 4, 0.12), PALE, [0, 0.02, 0], d, 1, "glow");
    }
    wp.build(w);
    body.add(w);
    return { w, s };
  });

  // Split icicle tail
  const tail: THREE.Group[] = [];
  let parent: THREE.Object3D = body;
  for (let i = 0; i < 7; i++) {
    const seg = new THREE.Group();
    seg.position.set(0, i === 0 ? 1.2 : 0, i === 0 ? -1.1 : -0.5);
    new PB().add(sph(0.32 - i * 0.035, 8, 6), DARK, Z)
      .aim(crystal(0.08, 0.6, 4, 0.15), i % 2 ? ICE : PALE, [0, 0.18, 0], [0, 1, -0.3], 1, "glow").build(seg);
    parent.add(seg); parent = seg; tail.push(seg);
  }

  body.add(at(glowSprite(0x38bdf8, 4.2, 0.45), 0, 1.5, 1.0));
  outline(root);
  const state = { v: 0 };

  return {
    root,
    scale: 2.7,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = 0.5 + Math.sin(t * 2) * 0.15;
      body.rotation.x = -0.1 + w * 0.3;
      head.rotation.set(w * 0.5, Math.sin(t * 1.2) * 0.14, 0);
      wings.forEach(({ w: wing, s }) => {
        wing.rotation.z = s * (0.2 + Math.sin(t * (e.phase === 2 ? 6.5 : 4)) * 0.38 + w * 0.4);
        wing.rotation.y = s * -0.25;
      });
      tail.forEach((seg, i) => {
        seg.rotation.y = Math.sin(t * 2.2 - i * 0.4) * 0.25;
        seg.rotation.x = Math.cos(t * 1.6 + i) * 0.08;
      });
    },
  };
}

/** Stage 60: Volcanic Molten Colossus - Black basalt titan with glowing magma veins */
export function buildMagmaColossus(): BossRig {
  const root = new THREE.Group();
  const ROCK = 0x141416, ROCK2 = 0x241d20, LAVA = 0xff4500, HOT = 0xffa500;

  const b = new PB()
    .add(gem(1.05, 1.9, 0.8), ROCK, [0, 2.2, 0])
    .add(sph(0.72, 8, 6), ROCK2, [0, 1.2, 0], Z, [1.2, 0.8, 0.85])
    .add(gem(0.48, 1.2, 0.55), LAVA, [0, 2.25, 0.65], Z, 1, "glow")
    .add(gem(0.2, 0.75, 0.45), HOT, [0, 2.25, 0.75], Z, 1, "glow");

  // Molten basalt jagged shoulders
  for (let i = 0; i < 14; i++) {
    const a = i * 2.3;
    const isLava = i % 3 === 0;
    b.aim(crystal(0.24, 0.8 + (i % 3) * 0.3, 5, 0.22), isLava ? LAVA : ROCK2, [Math.cos(a) * 0.9, 2.5 + Math.sin(a) * 0.4, Math.sin(a) * 0.45], [Math.cos(a), 0.5, Math.sin(a)], 1, isLava ? "glow" : "lit");
  }

  // Heavy volcanic legs
  for (const s of [1, -1]) {
    b.add(gem(0.55, 1.4, 0.75), ROCK, [s * 0.58, 0.58, 0])
      .add(box(0.7, 0.32, 0.9), ROCK2, [s * 0.6, 0.1, 0.2])
      .add(sph(0.7, 8, 6), ROCK2, [s * 1.05, 2.7, 0]);
    b.add(gem(0.08, 0.9, 0.35), LAVA, [s * 0.56, 0.65, 0.42], [0, 0, s * 0.25], 1, "glow");
  }
  b.build(root);

  // Basalt horned head with fiery glowing eyes & mouth
  const head = new THREE.Group();
  head.position.set(0, 3.3, 0.15);
  const hp = new PB()
    .add(gem(0.5, 1.0, 0.7), ROCK, Z)
    .add(box(0.58, 0.15, 0.18), LAVA, [0, 0.03, 0.42], Z, 1, "glow");
  for (const s of [1, -1]) {
    hp.add(sph(0.08, 5, 4), HOT, [s * 0.18, 0.06, 0.48], Z, 1, "glow")
      .aim(crystal(0.16, 1.1, 5, 0.14), ROCK2, [s * 0.32, 0.28, -0.05], [s * 0.7, 1, -0.2]);
  }
  hp.build(head);
  root.add(head);

  // Massive arms with glowing cracks
  const arms = [1, -1].map((s) => {
    const arm = new THREE.Group();
    arm.position.set(s * 1.18, 2.6, 0);
    new PB()
      .add(gem(0.45, 1.3, 0.7), ROCK, [0, -0.6, 0])
      .add(gem(0.55, 1.3, 0.8), ROCK2, [0, -1.55, 0.12])
      .add(gem(0.1, 1.15, 0.32), LAVA, [0, -1.4, 0.52], Z, 1, "glow")
      .add(sph(0.48, 8, 6), ROCK, [0, -2.1, 0.2]).build(arm);
    root.add(arm);
    return arm;
  });

  root.add(at(glowSprite(0xff4500, 4.6, 0.42), 0, 2.2, 0.75));
  outline(root);
  const state = { v: 0 };

  return {
    root,
    scale: 2.7,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      root.position.y = Math.abs(Math.sin(t * 1.5)) * 0.07;
      head.rotation.set(-w * 0.25, Math.sin(t * 0.9) * 0.12, 0);
      arms[0]!.rotation.x = -w * 1.9 + Math.sin(t * 1.6) * 0.1;
      arms[1]!.rotation.x = -w * 2.4 - Math.sin(t * 1.6) * 0.1;
    },
  };
}

/** Stage 80: Abyssal Singularity Colossus - Dark cosmic entity with golden armor & glowing black hole chest */
export function buildSingularityColossus(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const VOID = 0x090514, PURPLE = 0x3b0764, GOLD = 0xd97706, BRIGHT_GOLD = 0xfbbf24, NEBULA = 0xa855f7;

  const b = new PB()
    .add(sph(0.9, 12, 9), VOID, [0, 2.0, 0], Z, [1.1, 1.2, 0.95])
    .add(gem(0.65, 1.5, 0.6), PURPLE, [0, 1.3, 0]);

  // Curved Gold Armor Blades on Shoulders & Torso
  for (const s of [1, -1]) {
    for (let i = 0; i < 4; i++) {
      b.aim(crystal(0.15, 1.4 - i * 0.2, 4, 0.18), GOLD, [s * (0.8 + i * 0.15), 2.5 + i * 0.1, -0.2], [s * 0.8, 0.6, -0.3], 1, "lit")
        .aim(crystal(0.06, 1.4 - i * 0.2, 4, 0.1), BRIGHT_GOLD, [s * (0.8 + i * 0.15), 2.52 + i * 0.1, -0.18], [s * 0.8, 0.6, -0.3], 1, "glow");
    }
    b.add(gem(0.4, 1.3, 0.5), PURPLE, [s * 0.45, 0.5, 0]);
  }
  b.build(body);

  // Faceless Void Head with Glowing Purple Slit Eyes
  const head = new THREE.Group();
  head.position.set(0, 3.1, 0.1);
  const hp = new PB()
    .add(sph(0.42, 9, 7), VOID, Z, Z, [0.9, 1.0, 1.0])
    .aim(crystal(0.12, 0.8, 4, 0.15), GOLD, [0, 0.4, -0.15], [0, 1, -0.2]);
  for (const s of [1, -1]) {
    hp.add(sph(0.06, 5, 4), NEBULA, [s * 0.14, 0.08, 0.38], Z, 1, "glow")
      .aim(crystal(0.1, 0.9, 4, 0.12), GOLD, [s * 0.26, 0.2, -0.1], [s * 0.6, 0.8, -0.3]);
  }
  hp.build(head);
  body.add(head);

  // Swirling Black Hole in Chest (Event Horizon Singularity)
  const singularity = new THREE.Group();
  singularity.position.set(0, 1.95, 0.5);
  // Pure black core
  singularity.add(new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })));
  // Accretion rings
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(tor(0.55 + i * 0.16, 0.024, TAU, 32), new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? BRIGHT_GOLD : NEBULA,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    ring.rotation.set(PI / 2 + i * 0.3, i * 0.4, 0);
    singularity.add(ring);
  }
  singularity.add(glowSprite(0xa855f7, 3.2, 0.6));
  body.add(singularity);

  // Large void arms
  const arms = [1, -1].map((s) => {
    const arm = new THREE.Group();
    arm.position.set(s * 1.25, 2.4, 0);
    const ap = new PB()
      .add(gem(0.45, 1.3, 0.65), VOID, [0, -0.55, 0])
      .add(gem(0.5, 1.35, 0.7), PURPLE, [0, -1.5, 0.1]);
    for (let i = 0; i < 3; i++) {
      ap.aim(crystal(0.1, 0.9, 4, 0.12), GOLD, [s * 0.25, -0.8 - i * 0.3, 0.3], [s * 0.6, 0, 0.4], 1, "lit");
    }
    ap.build(arm);
    body.add(arm);
    return arm;
  });

  outline(root);
  const state = { v: 0 };

  return {
    root,
    scale: 2.8,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = 0.3 + Math.sin(t * 1.8) * 0.12;
      head.rotation.set(-w * 0.2, Math.sin(t) * 0.12, 0);
      singularity.rotation.z = t * 2.5;
      singularity.rotation.y = t * 1.2;
      arms[0]!.rotation.x = -w * 1.6 + Math.sin(t * 1.4) * 0.08;
      arms[1]!.rotation.x = -w * 2.0 - Math.sin(t * 1.4) * 0.08;
    },
  };
}

/** Stage 100: Chronos Celestial God (Last Boss) - Ancient bearded titan god with cosmic astral wings & scythe */
export function buildChronosGod(): BossRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const FLESH = 0x64748b, GOLD = 0xd97706, BRIGHT_GOLD = 0xf59e0b, ASTRAL = 0x818cf8, ASTRAL_GLOW = 0xc084fc;

  // Divine Armored Torso
  const b = new PB()
    .add(gem(0.85, 1.8, 0.7), FLESH, [0, 2.0, 0])
    .add(gem(0.5, 1.2, 0.5), GOLD, [0, 2.1, 0.35], Z, 1, "lit")
    .add(sph(0.25, 8, 6), ASTRAL_GLOW, [0, 2.0, 0.5], Z, 1, "glow");

  // Ornate Gold Armor Trims
  for (const s of [1, -1]) {
    b.aim(crystal(0.2, 1.2, 4, 0.18), GOLD, [s * 0.75, 2.6, 0], [s * 0.7, 0.8, -0.2], 1, "lit")
      .add(gem(0.38, 1.2, 0.5), FLESH, [s * 0.45, 0.6, 0]);
  }
  b.build(body);

  // Majestic Bearded Head with Astral Crown
  const head = new THREE.Group();
  head.position.set(0, 3.15, 0.1);
  const hp = new PB()
    .add(sph(0.35, 9, 7), FLESH, Z)
    // Long White/Grey Beard
    .add(cone(0.25, 0.9, 6), 0xe2e8f0, [0, -0.35, 0.2], [-0.2, 0, 0])
    .add(gem(0.4, 0.5, 0.25), 0x334155, [0, 0.25, -0.1]); // hair
  // Glowing Eyes
  for (const s of [1, -1]) {
    hp.add(sph(0.055, 5, 4), 0xa5b4fc, [s * 0.12, 0.08, 0.32], Z, 1, "glow");
  }
  hp.build(head);

  // Celestial Halo Armillary Crown behind head
  const halo = new THREE.Group();
  halo.position.set(0, 0.35, -0.25);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(tor(0.65 + i * 0.2, 0.02, TAU, 28), new THREE.MeshBasicMaterial({
      color: i === 1 ? ASTRAL_GLOW : BRIGHT_GOLD,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    }));
    ring.rotation.set(0, 0, i * 0.6);
    halo.add(ring);
  }
  halo.add(glowSprite(0x818cf8, 2.4, 0.5));
  head.add(halo);
  body.add(head);

  // Magnificent Purple Astral Wings
  const wings = [1, -1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.45, 2.4, -0.2);
    const wp = new PB();
    for (let i = 0; i < 9; i++) {
      const a = 0.15 + i * 0.18, len = 3.8 - Math.abs(i - 4) * 0.28;
      const d: V3 = [s * Math.cos(a), Math.sin(a) * 0.9, -0.15];
      wp.aim(crystal(0.22, len, 4, 0.18), i % 2 ? ASTRAL : GOLD, Z, d, 1, i % 2 ? "glow" : "lit")
        .aim(crystal(0.06, len * 1.05, 4, 0.12), ASTRAL_GLOW, [0, 0.02, 0], d, 1, "glow");
    }
    wp.build(w);
    body.add(w);
    return { w, s };
  });

  // Celestial Scythe / Astrolabe Staff
  const staff = new THREE.Group();
  staff.position.set(-1.1, 1.2, 0.4);
  const sp = new PB()
    .aim(cyl(0.08, 0.1, 4.2, 8), GOLD, [0, 0, 0], [0, 1, 0])
    // Crescent scythe blade
    .aim(crystal(0.2, 1.8, 4, 0.2), ASTRAL_GLOW, [0, 2.1, 0.5], [0, 0.4, 1], 1, "glow")
    .aim(crystal(0.12, 1.2, 4, 0.15), BRIGHT_GOLD, [0, 2.1, 0.2], [0, 0.7, 0.7], 1, "lit");
  sp.build(staff);
  // Astrolabe sphere at the tip
  staff.add(at(glowSprite(0xc084fc, 2.6, 0.6), 0, 2.2, 0.4));
  body.add(staff);

  outline(root);
  const state = { v: 0 };

  return {
    root,
    scale: 2.9,
    update(e, t, dt) {
      const w = wind(e, dt, state);
      body.position.y = 0.4 + Math.sin(t * 1.6) * 0.15;
      halo.rotation.z = t * 1.2;
      head.rotation.set(-w * 0.2, Math.sin(t * 0.8) * 0.1, 0);
      wings.forEach(({ w: wing, s }) => {
        wing.rotation.z = s * (0.2 + Math.sin(t * 2.5) * 0.25 + w * 0.4);
        wing.rotation.y = s * -0.2;
      });
      staff.rotation.z = Math.sin(t * 1.5) * 0.08 - w * 0.8;
    },
  };
}

/** Returns all 5 World Boss rigs in order of stage progression */
export function buildWorldBosses(): BossRig[] {
  return [
    buildAmethystTitan(),       // Index 0: Stage 20
    buildFrostfangDragon(),      // Index 1: Stage 40
    buildMagmaColossus(),        // Index 2: Stage 60
    buildSingularityColossus(),  // Index 3: Stage 80
    buildChronosGod(),           // Index 4: Stage 100
  ];
}
