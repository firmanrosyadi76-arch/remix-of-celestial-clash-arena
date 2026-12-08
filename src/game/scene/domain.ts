// Procedural Irregular Terrain & Dynamic Domain Weather System
import * as THREE from "three";

export interface DomainTheme {
  name: string;
  weatherName: string;
  floorColor: number;
  cragColor: number;
  fogColor: number;
  skyHorizon: [number, number, number];
  skyZenith: [number, number, number];
  sunColor: number;
  lightIntensity: number;
}

export const DOMAINS: DomainTheme[] = [
  // Stage 1-20: Amethyst Chasm (Thunderstorm)
  {
    name: "Amethyst Crystal Chasm",
    weatherName: "Badai Petir Ungu",
    floorColor: 0x1e182e,
    cragColor: 0x581c87,
    fogColor: 0x1e1533,
    skyHorizon: [0.25, 0.12, 0.45],
    skyZenith: [0.08, 0.03, 0.18],
    sunColor: 0xc084fc,
    lightIntensity: 1.2,
  },
  // Stage 21-40: Glacial Peak (Morning Blizzard)
  {
    name: "Glacial Frost Citadel",
    weatherName: "Pagi Badai Salju",
    floorColor: 0x334155,
    cragColor: 0x0284c7,
    fogColor: 0x93c5fd,
    skyHorizon: [0.65, 0.82, 0.98],
    skyZenith: [0.22, 0.52, 0.95],
    sunColor: 0xffffff,
    lightIntensity: 1.8,
  },
  // Stage 41-60: Volcanic Caldera (Gloomy Magma Sunset)
  {
    name: "Volcanic Caldera",
    weatherName: "Senja Magma Pekat",
    floorColor: 0x181214,
    cragColor: 0xb91c1c,
    fogColor: 0x451a1a,
    skyHorizon: [0.85, 0.25, 0.08],
    skyZenith: [0.15, 0.05, 0.08],
    sunColor: 0xff6b35,
    lightIntensity: 1.4,
  },
  // Stage 61-80: Abyssal Cosmic Void (Night Aurora)
  {
    name: "Abyssal Void Domain",
    weatherName: "Malam Kosmik Aurora",
    floorColor: 0x090514,
    cragColor: 0x4c1d95,
    fogColor: 0x0f0b1f,
    skyHorizon: [0.35, 0.08, 0.65],
    skyZenith: [0.02, 0.01, 0.08],
    sunColor: 0xa855f7,
    lightIntensity: 1.1,
  },
  // Stage 81-100: Celestial Astral Pantheon (Divine Eclipse)
  {
    name: "Celestial Astral Pantheon",
    weatherName: "Fajar Gerhana Ilahi",
    floorColor: 0x1e293b,
    cragColor: 0xd97706,
    fogColor: 0x312e81,
    skyHorizon: [0.92, 0.65, 0.32],
    skyZenith: [0.18, 0.12, 0.42],
    sunColor: 0xfde047,
    lightIntensity: 2.0,
  },
];

/** Creates an organic polygonal craggy island (radius ~30m, not a circle/square) */
export function createOrganiciArenaGeometry(radius = 30, segments = 48): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];

  // Center vertex
  positions.push(0, 0, 0);
  uvs.push(0.5, 0.5);

  // Outer organic perimeter
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    // Perlin-style trigonometric distortion to avoid circles/boxes
    const noise = Math.sin(angle * 5) * 2.8 + Math.cos(angle * 3) * 1.9 + Math.sin(angle * 9) * 1.1;
    const r = radius + noise;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    positions.push(x, 0, z);
    uvs.push(0.5 + (x / (radius * 2.2)), 0.5 + (z / (radius * 2.2)));
  }

  const indices: number[] = [];
  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1);
  }

  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
