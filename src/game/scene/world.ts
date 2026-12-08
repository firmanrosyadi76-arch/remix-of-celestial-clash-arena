// Organic Wide Natural Arena (30m Radius) & Dynamic Domain Weather System
import * as THREE from "three";
import { DOMAINS, createOrganiciArenaGeometry } from "./domain";

export function createWorld() {
  const root = new THREE.Group();
  const time = { value: 0 };
  const currentDomainIdx = { value: 0 };

  // 1. SKY DOME
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: time,
      uHorizon: { value: new THREE.Color(0.25, 0.12, 0.45) },
      uZenith: { value: new THREE.Color(0.08, 0.03, 0.18) },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec3 vDir; uniform float uTime; uniform vec3 uHorizon; uniform vec3 uZenith;
      void main(){
        float h = normalize(vDir).y;
        vec3 col = mix(uHorizon, uZenith, smoothstep(-0.05, 0.65, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat);
  root.add(sky);

  // 2. LIGHTING
  const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 1.5);
  root.add(hemi);
  const dl = new THREE.DirectionalLight(0xffffff, 1.8);
  dl.position.set(15, 30, -20);
  root.add(dl);

  // 3. WIDE ORGANIC ARENA (Radius 30m, Craggy Polygonal)
  const floorGeo = createOrganiciArenaGeometry(30, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x1e182e,
    roughness: 0.85,
    metalness: 0.1,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.05;
  root.add(floor);

  // 4. NATURAL CRAGGY RIM CLIFFS (Batas tebing alam di pinggir arena)
  const rimGroup = new THREE.Group();
  const cragGeo = new THREE.ConeGeometry(1.6, 4.5, 5);
  const cragMat = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.7 });
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = 29.5 + (Math.sin(i * 3) * 2.2);
    const crag = new THREE.Mesh(cragGeo, cragMat);
    crag.position.set(Math.cos(a) * r, 0.8 + Math.random() * 1.2, Math.sin(a) * r);
    crag.rotation.set(Math.random() * 0.3, Math.random() * Math.PI, Math.random() * 0.3);
    crag.scale.set(0.8 + Math.random() * 0.6, 0.8 + Math.random() * 0.7, 0.8 + Math.random() * 0.6);
    rimGroup.add(crag);
  }
  root.add(rimGroup);

  // 5. FOG SYSTEM
  const fog = new THREE.Fog(0x1e1533, 40, 160);

  return {
    root,
    fog,
    update(t: number, camera: THREE.Camera, _pxScale: number, _dk = 0, wave = 1) {
      time.value = t;
      sky.position.copy(camera.position);

      // Hitung domain berdasarkan lantai (tiap 20 lantai ganti domain & cuaca)
      const domainIdx = Math.min(DOMAINS.length - 1, Math.floor((Math.max(1, wave) - 1) / 20));
      const target = DOMAINS[domainIdx]!;

      // Transisi halus warna lantai & tebing
      floorMat.color.lerp(new THREE.Color(target.floorColor), 0.08);
      cragMat.color.lerp(new THREE.Color(target.cragColor), 0.08);

      // Transisi halus cuaca kabut & langit
      fog.color.lerp(new THREE.Color(target.fogColor), 0.08);
      (skyMat.uniforms["uHorizon"]!.value as THREE.Color).lerp(new THREE.Color(...target.skyHorizon), 0.08);
      (skyMat.uniforms["uZenith"]!.value as THREE.Color).lerp(new THREE.Color(...target.skyZenith), 0.08);
      dl.color.lerp(new THREE.Color(target.sunColor), 0.08);
      dl.intensity = target.lightIntensity;
    },
  };
}
