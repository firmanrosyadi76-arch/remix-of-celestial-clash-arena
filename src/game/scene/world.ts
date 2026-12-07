// Floating stone arena above a bright anime sky.
import * as THREE from "three";
import { ARENA_R } from "../rules";
import { mats } from "./builders";

const FLOOR_R = ARENA_R + 1.6;
const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }`;

function floorTexture() {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d")!;
  x.fillStyle = "#6e7b9b";
  x.fillRect(0, 0, S, S);
  x.translate(S / 2, S / 2);
  const rings = [0.12, 0.26, 0.42, 0.6, 0.78, 0.93, 1];
  for (let i = rings.length - 1; i > 0; i--) {
    const r0 = rings[i - 1]! * S * 0.5, r1 = rings[i]! * S * 0.5;
    const n = 6 + i * 5;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2 + i * 0.3, a1 = ((k + 1) / n) * Math.PI * 2 + i * 0.3;
      const v = 95 + Math.floor(Math.random() * 28);
      x.fillStyle = `rgb(${v},${v + 12},${v + 42})`;
      x.beginPath();
      x.arc(0, 0, r1, a0, a1);
      x.arc(0, 0, r0, a1, a0, true);
      x.closePath();
      x.fill();
      x.strokeStyle = "rgba(40,48,80,0.55)";
      x.lineWidth = 3;
      x.stroke();
    }
  }
  x.fillStyle = "#8590b4";
  x.beginPath();
  x.arc(0, 0, rings[0]! * S * 0.5, 0, 7);
  x.fill();
  for (let i = 0; i < 900; i++) {
    x.fillStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "20,30,60"},${Math.random() * 0.06})`;
    x.fillRect((Math.random() - 0.5) * S, (Math.random() - 0.5) * S, 3 + Math.random() * 14, 3 + Math.random() * 14);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createWorld() {
  const root = new THREE.Group();
  const m = mats();
  const time = { value: 0 };
  const dark = { value: 0 };
  const sun = new THREE.Vector3(0.45, 0.5, -0.74).normalize();

  // toon sky with sun and banded clouds
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(500, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { uTime: time, uSun: { value: sun }, uDark: dark },
      vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying vec3 vDir; uniform float uTime; uniform vec3 uSun; uniform float uDark; ${NOISE}
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 col = mix(vec3(1.,.95,.86), vec3(.56,.80,1.), smoothstep(-.02,.22,h));
        col = mix(col, vec3(.22,.50,.96), smoothstep(.15,.85,h));
        col = mix(col, vec3(.86,.93,1.), smoothstep(0.,-.35,h));
        float s = dot(d, uSun);
        col += vec3(1.,.85,.55) * pow(max(s,0.),24.) * .35;
        col = mix(col, vec3(1.,.98,.9), smoothstep(.9965,.9972,s));
        vec2 uv = d.xz / (abs(h) + .22) * 1.3 + vec2(uTime*.012, 0.);
        float n = fbm(uv + fbm(uv*2.)*.4);
        float fade = smoothstep(.0,.16,h) * (1.-smoothstep(.6,.95,h));
        float c1 = smoothstep(.52,.54,n), c2 = smoothstep(.62,.64,n);
        col = mix(col, vec3(.80,.88,1.), c1*fade);
        col = mix(col, vec3(1.), c2*fade);
        // frozen night: deep blue dusk with stars and a drifting aurora
        vec3 night = mix(vec3(.20,.30,.62), vec3(.03,.05,.20), smoothstep(-.05,.75,h));
        night = mix(night, vec3(.30,.42,.74), smoothstep(0.,-.35,h));
        float au = fbm(vec2(d.x*3. + uTime*.05, d.z*3.)) * smoothstep(.08,.3,h) * (1.-smoothstep(.45,.8,h));
        night += vec3(.25,.75,.85) * smoothstep(.45,.8,au) * .45;
        vec2 sg = floor(d.xz / (abs(h)+.2) * 60.);
        night += vec3(.9,.95,1.) * step(.992, hash(sg)) * smoothstep(.05,.3,h) * (.6+.4*sin(uTime*3.+hash(sg+1.)*40.));
        night = mix(night, vec3(.42,.52,.80), c1*fade*.5);
        col = mix(col, night, uDark);
        gl_FragColor = vec4(col,1.);
      }`,
    }),
  );
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  root.add(sky);

  const hemi = new THREE.HemisphereLight(0xdcefff, 0x8a94c8, 1.5);
  root.add(hemi);
  const dl = new THREE.DirectionalLight(0xfff4dd, 2.2);
  dl.position.copy(sun).multiplyScalar(50);
  root.add(dl);

  // sea of clouds below
  const clouds = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: m.grad }), 110);
  const o = new THREE.Object3D();
  for (let i = 0; i < 110; i++) {
    // the cloud sea stays far below the floor; the few high clouds sit far out on the horizon, so none can drift over the arena
    const high = i < 14;
    const a = Math.random() * 6.283, r = high ? 230 + Math.random() * 120 : 60 + Math.random() * 190;
    const s = 8 + Math.random() * 22;
    o.position.set(Math.cos(a) * r, high ? 30 + Math.random() * 70 : -34 - Math.random() * 14, Math.sin(a) * r);
    o.scale.set(s * 1.6, s * 0.55, s * 1.3);
    o.updateMatrix();
    clouds.setMatrixAt(i, o.matrix);
  }
  root.add(clouds);

  // stone platform
  const stone = new THREE.MeshToonMaterial({ color: 0x66708f, gradientMap: m.grad });
  const top = new THREE.MeshToonMaterial({ map: floorTexture(), gradientMap: m.grad });
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(FLOOR_R, FLOOR_R - 0.6, 1.4, 64), [stone, top, stone]);
  floor.position.y = -0.7;
  root.add(floor);
  const under = new THREE.Mesh(new THREE.ConeGeometry(FLOOR_R - 0.6, 20, 11), new THREE.MeshToonMaterial({ color: 0x4d5674, gradientMap: m.grad }));
  under.rotation.x = Math.PI;
  under.position.y = -11.4;
  root.add(under);
  const rocks = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 3, 5), new THREE.MeshToonMaterial({ color: 0x586285, gradientMap: m.grad }), 16);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283 + Math.random() * 0.3, r = FLOOR_R * (0.45 + Math.random() * 0.5);
    o.position.set(Math.cos(a) * r, -3 - Math.random() * 2, Math.sin(a) * r);
    o.rotation.set(Math.PI, Math.random() * 6, 0);
    o.scale.set(1.5 + Math.random() * 1.5, 1 + Math.random() * 2, 1.5 + Math.random() * 1.5);
    o.updateMatrix();
    rocks.setMatrixAt(i, o.matrix);
  }
  root.add(rocks);

  // low ruined wall stones on the rim (kept short so they never hide the fight)
  const ruinMat = new THREE.MeshToonMaterial({ color: 0x8792b4, gradientMap: m.grad });
  const ruins = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), ruinMat, 44);
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * 6.283 + (Math.random() - 0.5) * 0.05;
    const hgt = i % 4 === 0 ? 1.3 + Math.random() * 1.1 : 0.35 + Math.random() * 0.5;
    o.position.set(Math.cos(a) * (FLOOR_R - 0.55), hgt / 2, Math.sin(a) * (FLOOR_R - 0.55));
    o.rotation.set((Math.random() - 0.5) * 0.12, -a + Math.PI / 2 + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.12);
    o.scale.set(i % 4 === 0 ? 0.9 : 2.4 + Math.random() * 0.5, hgt, i % 4 === 0 ? 0.9 : 0.6);
    o.updateMatrix();
    ruins.setMatrixAt(i, o.matrix);
  }
  root.add(ruins);

  // distant floating islands, each with a tall monolith and a glowing crystal
  const NI = 9;
  const isl = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1.6, 7), new THREE.MeshToonMaterial({ color: 0x5c6688, gradientMap: m.grad }), NI);
  const islTop = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.12, 7), new THREE.MeshToonMaterial({ color: 0x6fc27a, gradientMap: m.grad }), NI);
  const mono = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.16, 1, 5), ruinMat, NI);
  const monoGem = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xbfeaff, fog: false }), NI);
  for (let i = 0; i < NI; i++) {
    const a = (i / NI) * 6.283 + Math.random() * 0.4, r = 62 + Math.random() * 55;
    const s = 7 + Math.random() * 7, y = -14 + Math.random() * 22;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    o.rotation.set(Math.PI, Math.random() * 6, 0);
    o.position.set(x, y - s * 0.8, z);
    o.scale.set(s, s, s);
    o.updateMatrix();
    isl.setMatrixAt(i, o.matrix);
    o.rotation.set(0, Math.random() * 6, 0);
    o.position.set(x, y, z);
    o.scale.set(s, 1, s);
    o.updateMatrix();
    islTop.setMatrixAt(i, o.matrix);
    o.position.set(x, y + s * 0.9, z);
    o.scale.set(s * 0.9, s * 1.8, s * 0.9);
    o.updateMatrix();
    mono.setMatrixAt(i, o.matrix);
    o.position.set(x, y + s * 2.1, z);
    o.scale.set(s * 0.12, s * 0.26, s * 0.12);
    o.updateMatrix();
    monoGem.setMatrixAt(i, o.matrix);
  }
  root.add(isl, islTop, mono, monoGem);

  // glowing golden rune inlay
  const inlay = new THREE.Mesh(
    new THREE.CircleGeometry(ARENA_R + 0.6, 64),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: time },
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy / ${(ARENA_R + 0.6).toFixed(1)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying vec2 vP; uniform float uTime; ${NOISE}
      float ring(float r, float c, float w){ return 1. - smoothstep(w*.5, w, abs(r-c)); }
      void main(){
        float r = length(vP); float a = atan(vP.y, vP.x);
        float v = ring(r,.18,.008) + ring(r,.44,.006) + ring(r,.52,.006) + ring(r,.80,.01) + ring(r,.955,.012);
        // rune glyph band
        float seg = floor((a + uTime*.05) * 28. / 6.2832);
        vec2 cell = vec2(fract((a + uTime*.05) * 28. / 6.2832), (r-.455)/.05);
        float glyph = step(.2,cell.x)*step(cell.x,.8)*step(.1,cell.y)*step(cell.y,.9);
        vec2 q = floor(cell * vec2(3.,4.));
        glyph *= step(.45, hash(q + seg*7.3));
        v += glyph * .9;
        // eight-point star and spokes
        float star = abs(cos(a*4. - uTime*.03)) ;
        v += ring(r, .62 + star*.12, .006) * step(.52,r);
        v += (1.-smoothstep(.0,.012,abs(sin(a*8.)) * r)) * step(.2,r) * step(r,.42) * .8;
        v += ring(r,.30 + .03*sin(a*12.),.006);
        float pulse = .6 + .4*sin(uTime*1.6 - r*9.);
        vec3 col = mix(vec3(1.,.72,.25), vec3(1.,.95,.7), pulse);
        gl_FragColor = vec4(col, clamp(v,0.,1.) * (.45 + .5*pulse));
      }`,
    }),
  );
  inlay.rotation.x = -Math.PI / 2;
  inlay.position.y = 0.02;
  root.add(inlay);

  // instanced crystal rocks around the rim
  const cry = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: m.grad, emissive: 0x2a5f88 }), 70);
  const col = new THREE.Color();
  for (let i = 0; i < 70; i++) {
    const cluster = Math.floor(i / 5);
    const a = cluster * 0.449 + (Math.random() - 0.5) * 0.16, r = FLOOR_R - 0.5 - Math.random() * 0.9;
    const s = 0.25 + Math.random() * 0.55;
    o.position.set(Math.cos(a) * r, s * 0.9, Math.sin(a) * r);
    o.rotation.set((Math.random() - 0.5) * 0.7, Math.random() * 6, (Math.random() - 0.5) * 0.7);
    o.scale.set(s * 0.5, s * (1.6 + Math.random() * 1.6), s * 0.5);
    o.updateMatrix();
    cry.setMatrixAt(i, o.matrix);
    cry.setColorAt(i, col.setHSL(0.52 + Math.random() * 0.1, 0.75, 0.68 + Math.random() * 0.15));
  }
  root.add(cry);

  // wind-blown grass (custom vertex shader)
  const blade = new THREE.BufferGeometry();
  blade.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.05, 0, 0, 0.05, 0, 0, 0, 1, 0]), 3));
  const N = 2600;
  const grass = new THREE.InstancedMesh(
    blade,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTime: time },
      vertexShader: `uniform float uTime; varying float vH; varying float vT;
      void main(){ vH = position.y; vec4 wp = instanceMatrix * vec4(position,1.);
        float w = sin(uTime*2.2 + wp.x*.6 + wp.z*.45) + .5*sin(uTime*3.7 + wp.x*1.3);
        wp.x += w * .16 * vH * vH; wp.z += w * .09 * vH * vH; vT = w;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * wp; }`,
      fragmentShader: `varying float vH; varying float vT;
      void main(){ vec3 c = mix(vec3(.18,.52,.36), vec3(.62,.92,.50), vH); c += vT*.04*vH; gl_FragColor = vec4(c,1.); }`,
    }),
    N,
  );
  for (let i = 0; i < N; i++) {
    const a = Math.random() * 6.283;
    const r = FLOOR_R - 0.15 - Math.pow(Math.random(), 1.8) * 3.4;
    o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    o.rotation.set(0, Math.random() * 6.283, 0);
    const s = 0.35 + Math.random() * 0.5;
    o.scale.set(1.6, s, 1);
    o.updateMatrix();
    grass.setMatrixAt(i, o.matrix);
  }
  grass.frustumCulled = false;
  root.add(grass);

  // ambient motes and petals
  const MN = 260;
  const mp = new Float32Array(MN * 3), ms = new Float32Array(MN);
  for (let i = 0; i < MN; i++) {
    mp[i * 3] = (Math.random() - 0.5) * 52;
    mp[i * 3 + 1] = Math.random() * 12;
    mp[i * 3 + 2] = (Math.random() - 0.5) * 52;
    ms[i] = Math.random();
  }
  const mg = new THREE.BufferGeometry();
  mg.setAttribute("position", new THREE.BufferAttribute(mp, 3));
  mg.setAttribute("aSeed", new THREE.BufferAttribute(ms, 1));
  const motes = new THREE.Points(
    mg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: time, uScale: { value: 600 } },
      vertexShader: `uniform float uTime; uniform float uScale; attribute float aSeed; varying float vS;
      void main(){ vS = aSeed; vec3 p = position;
        p.y = mod(p.y + uTime*(.25+aSeed*.5), 12.);
        p.x += sin(uTime*.5 + aSeed*40.)*1.2; p.z += cos(uTime*.4 + aSeed*30.)*1.2;
        vec4 mv = modelViewMatrix * vec4(p,1.);
        gl_PointSize = (.10 + aSeed*.14) * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vS; void main(){ vec2 c = gl_PointCoord - .5; float d = length(c * vec2(1., 1.6));
        if(d>.5) discard; vec3 col = vS > .55 ? vec3(1.,.78,.86) : vec3(1.,.95,.7);
        gl_FragColor = vec4(col, (1.-d*2.)*.9); }`,
    }),
  );
  motes.frustumCulled = false;
  root.add(motes);

  const fog = new THREE.Fog(0xcfe6ff, 60, 330);
  const FOG_DAY = new THREE.Color(0xcfe6ff), FOG_NIGHT = new THREE.Color(0x24336e);
  return {
    root,
    fog,
    /** `dk` 0..1 fades the bright day into the frozen night used by Anastasya's ice form. */
    update(t: number, camera: THREE.Camera, pxScale: number, dk = 0) {
      time.value = t;
      dark.value = dk;
      hemi.intensity = 1.5 - 0.6 * dk;
      dl.intensity = 2.2 - 1.3 * dk;
      fog.color.copy(FOG_DAY).lerp(FOG_NIGHT, dk);
      sky.position.copy(camera.position);
      clouds.rotation.y = t * 0.004;
      (motes.material as THREE.ShaderMaterial).uniforms["uScale"]!.value = pxScale;
    },
  };
}
