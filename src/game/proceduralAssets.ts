import * as THREE from 'three';
import type { VehicleKind } from './types';

export interface ProceduralTexturePack {
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  limePlasterMap: THREE.CanvasTexture;
  limePlasterBump: THREE.CanvasTexture;
  glassTowerMap: THREE.CanvasTexture;
  glassTowerEmissive: THREE.CanvasTexture;
  groundMap: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  waterNormalBump: THREE.CanvasTexture;
  woodGateMap: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
}

export interface SharedMaterials {
  limeCream: THREE.MeshStandardMaterial;
  limeWarm: THREE.MeshStandardMaterial;
  limePastel: THREE.MeshStandardMaterial;
  graniteDark: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  teakWood: THREE.MeshStandardMaterial;
  gateGreenWood: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  hedge: THREE.MeshStandardMaterial;
  glassTower: THREE.MeshPhysicalMaterial;
  water: THREE.MeshPhysicalMaterial;
  neonEmissives: THREE.MeshStandardMaterial[];
  lampBulbMat: THREE.MeshStandardMaterial;
  windowGlowMat: THREE.MeshStandardMaterial;
  contactShadowMat: THREE.MeshBasicMaterial;
  railSteel: THREE.MeshStandardMaterial;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTex(tex: THREE.CanvasTexture, isColor: boolean, maxAniso: number, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAniso);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAniso: number): ProceduralTexturePack {
  // 1. Asphalt with double-yellow center line and white edge lines (Reference 3!)
  const [ac, actx] = makeCanvas(512);
  actx.fillStyle = '#3b3e42';
  actx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const g = 45 + Math.floor(Math.random() * 38);
    actx.fillStyle = `rgb(${g},${g},${g + 2})`;
    actx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Subtle tire wear lanes
  actx.fillStyle = 'rgba(20,22,25,0.22)';
  actx.fillRect(105, 0, 62, 512);
  actx.fillRect(345, 0, 62, 512);
  // Crisp white shoulder lines
  actx.fillStyle = 'rgba(235,235,228,0.85)';
  actx.fillRect(28, 0, 9, 512);
  actx.fillRect(475, 0, 9, 512);
  // Double yellow center line
  actx.fillStyle = '#e1b547';
  actx.fillRect(244, 0, 8, 512);
  actx.fillRect(260, 0, 8, 512);
  const asphaltMap = configureTex(new THREE.CanvasTexture(ac), true, maxAniso, 1, 1);

  const [abc, abctx] = makeCanvas(256);
  abctx.fillStyle = '#808080';
  abctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    const v = 90 + Math.floor(Math.random() * 90);
    abctx.fillStyle = `rgb(${v},${v},${v})`;
    abctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const asphaltBump = configureTex(new THREE.CanvasTexture(abc), false, maxAniso, 1, 1);

  // 2. Weathered Hyderabadi lime plaster
  const [lc, lctx] = makeCanvas(256);
  lctx.fillStyle = '#e5dac7';
  lctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const a = 0.04 + Math.random() * 0.08;
    lctx.fillStyle = Math.random() > 0.5 ? `rgba(148,125,98,${a})` : `rgba(255,250,242,${a})`;
    lctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 14, 4 + Math.random() * 14);
  }
  const limePlasterMap = configureTex(new THREE.CanvasTexture(lc), true, maxAniso, 2, 2);
  const limePlasterBump = configureTex(new THREE.CanvasTexture(abc), false, maxAniso, 2, 2);

  // 3. HITEC City glass curtain wall + night emissive office grid
  const [gc, gctx] = makeCanvas(256);
  const [gec, gectx] = makeCanvas(256);
  gctx.fillStyle = '#2d4b64';
  gctx.fillRect(0, 0, 256, 256);
  gectx.fillStyle = '#000000';
  gectx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 6; x++) {
      const lit = Math.random() > 0.42;
      gctx.fillStyle = lit ? '#4f7a9c' : '#243c50';
      gctx.fillRect(x * 42 + 4, y * 32 + 4, 34, 24);
      gctx.fillStyle = '#739bb9';
      gctx.fillRect(x * 42 + 4, y * 32 + 4, 34, 5);
      if (lit) {
        const warm = Math.random() > 0.35;
        gectx.fillStyle = warm ? '#ffcf86' : '#8ed6ff';
        gectx.fillRect(x * 42 + 6, y * 32 + 6, 30, 18);
      }
    }
  }
  const glassTowerMap = configureTex(new THREE.CanvasTexture(gc), true, maxAniso, 1, 2);
  const glassTowerEmissive = configureTex(new THREE.CanvasTexture(gec), true, maxAniso, 1, 2);

  // 4. Sunlit Deccan earth/grass ground texture (calibrated for ACES tone mapping)
  const [grc, grctx] = makeCanvas(256);
  grctx.fillStyle = '#4e5d3a';
  grctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const shade = Math.random();
    grctx.fillStyle = shade > 0.65 ? 'rgba(58,76,42,0.42)' : shade > 0.3 ? 'rgba(98,92,62,0.34)' : 'rgba(48,60,34,0.38)';
    grctx.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 8, 3 + Math.random() * 8);
  }
  const groundMap = configureTex(new THREE.CanvasTexture(grc), true, maxAniso, 22, 22);

  // 5. Concrete granite sidewalk
  const [swc, swctx] = makeCanvas(256);
  swctx.fillStyle = '#c4c1b8';
  swctx.fillRect(0, 0, 256, 256);
  swctx.strokeStyle = 'rgba(90,88,82,0.32)';
  swctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 64) {
    swctx.beginPath();
    swctx.moveTo(i, 0);
    swctx.lineTo(i, 256);
    swctx.moveTo(0, i);
    swctx.lineTo(256, i);
    swctx.stroke();
  }
  const sidewalkMap = configureTex(new THREE.CanvasTexture(swc), true, maxAniso, 1, 1);

  // 6. Water wave bump
  const [wc, wctx] = makeCanvas(256);
  wctx.fillStyle = '#7f7f7f';
  wctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      const w = Math.sin(x * 0.09 + y * 0.04) * 32 + Math.cos(y * 0.14 - x * 0.05) * 28;
      const v = Math.max(0, Math.min(255, Math.round(128 + w)));
      wctx.fillStyle = `rgb(${v},${v},${v})`;
      wctx.fillRect(x, y, 6, 6);
    }
  }
  const waterNormalBump = configureTex(new THREE.CanvasTexture(wc), false, maxAniso, 6, 6);

  // 7. Green wooden arched compound gate panel (Reference 3!)
  const [wdc, wdctx] = makeCanvas(128);
  wdctx.fillStyle = '#4f6348';
  wdctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 12) {
    wdctx.fillStyle = x % 24 === 0 ? 'rgba(55,70,48,0.6)' : 'rgba(92,110,80,0.45)';
    wdctx.fillRect(x, 0, 10, 128);
    wdctx.fillStyle = 'rgba(30,36,26,0.45)';
    wdctx.fillRect(x + 10, 0, 2, 128);
  }
  const woodGateMap = configureTex(new THREE.CanvasTexture(wdc), true, maxAniso, 1, 1);

  // 8. Soft radial contact shadow
  const [csc, csctx] = makeCanvas(128);
  const grad = csctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(8,10,14,0.52)');
  grad.addColorStop(0.6, 'rgba(8,10,14,0.22)');
  grad.addColorStop(1, 'rgba(8,10,14,0)');
  csctx.fillStyle = grad;
  csctx.fillRect(0, 0, 128, 128);
  const contactShadowTex = new THREE.CanvasTexture(csc);
  contactShadowTex.needsUpdate = true;

  return {
    asphaltMap,
    asphaltBump,
    limePlasterMap,
    limePlasterBump,
    glassTowerMap,
    glassTowerEmissive,
    groundMap,
    sidewalkMap,
    waterNormalBump,
    woodGateMap,
    contactShadowTex,
  };
}

export function createSharedMaterials(tex: ProceduralTexturePack): SharedMaterials {
  const neonColors = [0xffa94d, 0x3ec5c0, 0xe86b58, 0xf2c94c];
  const neonEmissives = neonColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.9,
        roughness: 0.3,
        metalness: 0.2,
      }),
  );

  return {
    limeCream: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.limePlasterMap,
      bumpMap: tex.limePlasterBump,
      bumpScale: 0.08,
      roughness: 0.86,
      metalness: 0.02,
    }),
    limeWarm: new THREE.MeshStandardMaterial({
      color: 0xe6c79c,
      bumpMap: tex.limePlasterBump,
      bumpScale: 0.07,
      roughness: 0.85,
      metalness: 0.02,
    }),
    limePastel: new THREE.MeshStandardMaterial({
      color: 0xc9d7d2,
      bumpMap: tex.limePlasterBump,
      bumpScale: 0.06,
      roughness: 0.84,
      metalness: 0.02,
    }),
    graniteDark: new THREE.MeshStandardMaterial({
      color: 0x4b4f54,
      roughness: 0.78,
      metalness: 0.08,
    }),
    terracotta: new THREE.MeshStandardMaterial({
      color: 0xa4543d,
      roughness: 0.82,
      metalness: 0.04,
    }),
    teakWood: new THREE.MeshStandardMaterial({
      color: 0x5c3a24,
      roughness: 0.68,
      metalness: 0.05,
    }),
    gateGreenWood: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.woodGateMap,
      roughness: 0.76,
      metalness: 0.05,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd0a24c,
      roughness: 0.28,
      metalness: 0.88,
    }),
    asphalt: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.asphaltMap,
      bumpMap: tex.asphaltBump,
      bumpScale: 0.05,
      roughness: 0.82,
      metalness: 0.04,
    }),
    sidewalk: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.sidewalkMap,
      roughness: 0.88,
      metalness: 0.02,
    }),
    hedge: new THREE.MeshStandardMaterial({
      color: 0x456338,
      roughness: 0.9,
      metalness: 0.0,
    }),
    glassTower: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: tex.glassTowerMap,
      emissive: 0xffffff,
      emissiveMap: tex.glassTowerEmissive,
      emissiveIntensity: 0.2,
      roughness: 0.14,
      metalness: 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
    water: new THREE.MeshPhysicalMaterial({
      color: 0x1e6078,
      roughness: 0.16,
      metalness: 0.2,
      bumpMap: tex.waterNormalBump,
      bumpScale: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
    }),
    neonEmissives,
    lampBulbMat: new THREE.MeshStandardMaterial({
      color: 0xfff0c8,
      emissive: 0xffd27a,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    }),
    windowGlowMat: new THREE.MeshStandardMaterial({
      color: 0x3b4958,
      emissive: 0xffcb78,
      emissiveIntensity: 0.2,
      roughness: 0.3,
    }),
    contactShadowMat: new THREE.MeshBasicMaterial({
      map: tex.contactShadowTex,
      transparent: true,
      depthWrite: false,
    }),
    railSteel: new THREE.MeshStandardMaterial({
      color: 0x8e9399,
      roughness: 0.35,
      metalness: 0.86,
    }),
  };
}

// Composite Contact Shadow helper
export function addContactShadow(parent: THREE.Object3D, mat: THREE.MeshBasicMaterial, radius: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.03;
  parent.add(m);
  return m;
}

// 1. Charminar Four-Arch Monument (12+ composite architectural parts!)
export function buildCharminar(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const stone = mats.limeCream;
  const trim = mats.limeWarm;

  // Raised stepped plinth
  const baseGeo = new THREE.BoxGeometry(20, 0.7, 20);
  const base = new THREE.Mesh(baseGeo, mats.graniteDark);
  base.position.y = 0.35;
  base.receiveShadow = true;
  g.add(base);

  // 4 monumental corner piers with hollow central arch corridors
  const pierOffsets = [
    [-6.6, -6.6],
    [6.6, -6.6],
    [-6.6, 6.6],
    [6.6, 6.6],
  ];
  const pierGeo = new THREE.BoxGeometry(5.6, 15.5, 5.6);
  const minaretShaftGeo = new THREE.CylinderGeometry(1.15, 1.48, 17, 16);
  const balconyGeo = new THREE.CylinderGeometry(2.05, 1.85, 0.9, 16);
  const domeGeo = new THREE.SphereGeometry(1.45, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const finialGeo = new THREE.ConeGeometry(0.28, 1.6, 8);

  for (const [px, pz] of pierOffsets) {
    const pier = new THREE.Mesh(pierGeo, stone);
    pier.position.set(px, 8.2, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);

    // Tall corner minaret
    const shaft = new THREE.Mesh(minaretShaftGeo, stone);
    shaft.position.set(px, 24, pz);
    shaft.castShadow = true;
    g.add(shaft);

    // 2 projecting carved minaret balconies
    for (const by of [18.5, 27.5]) {
      const bal = new THREE.Mesh(balconyGeo, trim);
      bal.position.set(px, by, pz);
      g.add(bal);
    }

    // Onion-inspired dome + brass finial
    const dome = new THREE.Mesh(domeGeo, stone);
    dome.position.set(px, 32.1, pz);
    g.add(dome);
    const fin = new THREE.Mesh(finialGeo, mats.brass);
    fin.position.set(px, 34.1, pz);
    g.add(fin);
  }

  // Upper gallery connecting the 4 piers over the grand arches
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(17.6, 4.4, 17.6), stone);
  upperDeck.position.y = 14.4;
  upperDeck.castShadow = true;
  upperDeck.receiveShadow = true;
  g.add(upperDeck);

  // Scalloped parapet & arched cornice framing
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(19.2, 1.1, 19.2), trim);
  cornice.position.y = 16.9;
  g.add(cornice);

  // Upper mosque arcades
  const arcade = new THREE.Mesh(new THREE.BoxGeometry(15.2, 3.2, 15.2), mats.limePastel);
  arcade.position.y = 18.6;
  g.add(arcade);

  // Decorative glowing arch trims & dark recessed four-arch portals on all 4 facades
  const archVoidMat = new THREE.MeshStandardMaterial({ color: 0x261f1a, roughness: 0.95 });
  for (let i = 0; i < 4; i++) {
    const facade = new THREE.Group();
    const archVoid = new THREE.Mesh(new THREE.BoxGeometry(7.2, 10.2, 0.6), archVoidMat);
    archVoid.position.set(0, 5.4, 8.75);
    facade.add(archVoid);
    const archTop = new THREE.Mesh(new THREE.CircleGeometry(3.6, 16, 0, Math.PI), archVoidMat);
    archTop.position.set(0, 10.5, 9.06);
    facade.add(archTop);
    const archLint = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.36, 8, 18, Math.PI), mats.brass);
    archLint.position.set(0, 8.2, 9.2);
    facade.add(archLint);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.15, 16), mats.lampBulbMat);
    clockFace.position.set(0, 14.4, 8.95);
    facade.add(clockFace);
    facade.rotation.y = (i * Math.PI) / 2;
    g.add(facade);
  }

  return g;
}

// 2. Hussain Sagar Buddha Statue Monolith Island
export function buildBuddhaStatueIsland(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();
  const island = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 9.8, 1.9, 24), mats.graniteDark);
  island.position.y = 0.6;
  island.receiveShadow = true;
  g.add(island);

  // Lotus plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.4, 2.2, 16), mats.limeWarm);
  plinth.position.y = 2.5;
  plinth.castShadow = true;
  g.add(plinth);

  const graniteLight = new THREE.MeshStandardMaterial({
    color: 0xd9d8d2,
    roughness: 0.62,
    metalness: 0.06,
  });

  // Standing monolith figure
  const robeBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.15, 8.8, 16), graniteLight);
  robeBase.position.y = 7.8;
  robeBase.castShadow = true;
  g.add(robeBase);

  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.65, 3.6, 16), graniteLight);
  shoulders.position.y = 12.6;
  shoulders.castShadow = true;
  g.add(shoulders);

  const head = new THREE.Mesh(new THREE.SphereGeometry(1.38, 16, 14), graniteLight);
  head.position.y = 15.8;
  head.castShadow = true;
  g.add(head);

  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), graniteLight);
  crown.position.y = 17.25;
  g.add(crown);

  // Uplight beacon ring
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.14, 8, 28), mats.lampBulbMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 1.65;
  g.add(glowRing);

  return g;
}

// 3. Player's Enterable Hyderabadi Courtyard House (Home Base)
export function buildPlayerHouse(mats: SharedMaterials): THREE.Group {
  const g = new THREE.Group();

  // Courtyard stone paving
  const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.25, 20), mats.sidewalk);
  floor.position.set(0, 0.12, 0);
  floor.receiveShadow = true;
  g.add(floor);

  // Main U-shaped residence walls framing the open central courtyard (aangan)
  const backWing = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 5.2), mats.limeCream);
  backWing.position.set(0, 3.2, -5.2);
  backWing.castShadow = true;
  backWing.receiveShadow = true;
  g.add(backWing);

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.6, 9), mats.limeWarm);
  leftWing.position.set(-7, 2.9, 0.5);
  leftWing.castShadow = true;
  g.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.6, 9), mats.limeWarm);
  rightWing.position.set(7, 2.9, 0.5);
  rightWing.castShadow = true;
  g.add(rightWing);

  // Terracotta sloped veranda awning
  const roof = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.55, 6.2), mats.terracotta);
  roof.position.set(0, 6.5, -5.0);
  roof.castShadow = true;
  g.add(roof);

  // Carved brass/teak veranda pillars
  const pillarGeo = new THREE.CylinderGeometry(0.24, 0.28, 4.4, 10);
  for (const px of [-4.2, -1.4, 1.4, 4.2]) {
    const p = new THREE.Mesh(pillarGeo, mats.teakWood);
    p.position.set(px, 2.3, -2.0);
    g.add(p);
  }

  // Compound wall with carved teak double gate opening (+Z side)
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(8, 2.6, 0.6), mats.limeCream);
  wallL.position.set(-7, 1.3, 9.6);
  wallL.castShadow = true;
  g.add(wallL);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(8, 2.6, 0.6), mats.limeCream);
  wallR.position.set(7, 1.3, 9.6);
  wallR.castShadow = true;
  g.add(wallR);

  // Arched green wooden fence panels atop perimeter (Reference 3 style)
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.6, 19.6), mats.limeCream);
  sideL.position.set(-10.8, 1.3, 0);
  g.add(sideL);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.6, 19.6), mats.limeCream);
  sideR.position.set(10.8, 1.3, 0);
  g.add(sideR);

  // Gate posts with lantern globes
  for (const gx of [-3.1, 3.1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.2, 0.95), mats.limeWarm);
    post.position.set(gx, 1.6, 9.6);
    g.add(post);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.lampBulbMat);
    globe.position.set(gx, 3.45, 9.6);
    g.add(globe);
  }

  // Carved open double teak doors
  const doorGeo = new THREE.BoxGeometry(2.4, 2.7, 0.2);
  const dL = new THREE.Mesh(doorGeo, mats.teakWood);
  dL.position.set(-2.5, 1.35, 8.3);
  dL.rotation.y = Math.PI * 0.36;
  g.add(dL);
  const dR = new THREE.Mesh(doorGeo, mats.teakWood);
  dR.position.set(2.5, 1.35, 8.3);
  dR.rotation.y = -Math.PI * 0.36;
  g.add(dR);

  // Warm illuminated living room windows
  for (const wx of [-5.8, 0, 5.8]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 0.15), mats.windowGlowMat);
    win.position.set(wx, 3.4, -2.55);
    g.add(win);
  }

  // Rooftop parapet trim
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.8, 0.45), mats.brass);
  parapet.position.set(0, 7.1, -2.4);
  g.add(parapet);

  return g;
}

// 4. Rotating Amusement Park Ferris Wheel (with glowing gondolas)
export function buildFerrisWheel(mats: SharedMaterials): { group: THREE.Group; wheel: THREE.Group } {
  const g = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: 0xe2e4e8, roughness: 0.35, metalness: 0.7 });

  // A-frame support legs
  for (const zSide of [-2.4, 2.4]) {
    for (const xLean of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 18.5, 8), legMat);
      leg.position.set(xLean * 4.5, 8.5, zSide);
      leg.rotation.z = xLean * 0.46;
      leg.castShadow = true;
      g.add(leg);
    }
  }

  const wheel = new THREE.Group();
  wheel.position.set(0, 16.5, 0);

  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.32, 10, 28), mats.neonEmissives[1]);
  rim1.position.z = -1.1;
  wheel.add(rim1);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.32, 10, 28), mats.neonEmissives[0]);
  rim2.position.z = 1.1;
  wheel.add(rim2);

  const numGondolas = 12;
  const gondolaGeo = new THREE.BoxGeometry(1.5, 1.4, 1.6);
  const spokeGeo = new THREE.CylinderGeometry(0.1, 0.1, 22.8, 6);
  for (let i = 0; i < numGondolas; i++) {
    const a = (i / numGondolas) * Math.PI * 2;
    if (i < 6) {
      const spoke = new THREE.Mesh(spokeGeo, legMat);
      spoke.rotation.z = a;
      wheel.add(spoke);
    }
    const pod = new THREE.Mesh(gondolaGeo, mats.neonEmissives[i % mats.neonEmissives.length]);
    pod.position.set(Math.cos(a) * 11.5, Math.sin(a) * 11.5, 0);
    wheel.add(pod);
  }

  g.add(wheel);
  return { group: g, wheel };
}

// 5. South Central Railway Diesel Locomotive + Freight/Passenger Cars (Reference 1!)
export function buildTrain(mats: SharedMaterials): THREE.Group {
  const train = new THREE.Group();
  const locoYellow = new THREE.MeshStandardMaterial({ color: 0xd49a3c, roughness: 0.48, metalness: 0.25 });
  const locoCream = new THREE.MeshStandardMaterial({ color: 0xe3dfd4, roughness: 0.55, metalness: 0.15 });
  const cargoBlue = new THREE.MeshStandardMaterial({ color: 0x365470, roughness: 0.62, metalness: 0.35 });

  // Locomotive
  const locoBody = new THREE.Mesh(new THREE.BoxGeometry(14, 3.2, 3.2), locoYellow);
  locoBody.position.set(0, 2.2, 0);
  locoBody.castShadow = true;
  train.add(locoBody);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.8, 3.3), locoCream);
  cab.position.set(4.5, 2.5, 0);
  train.add(cab);
  const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mats.lampBulbMat);
  headlight.position.set(7.05, 2.5, 0);
  train.add(headlight);

  // 3 Trailing coaches / freight cars
  for (let i = 1; i <= 3; i++) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(13, i === 1 ? 2.4 : 3.4, 3.1), i === 1 ? cargoBlue : locoCream);
    car.position.set(-i * 15, i === 1 ? 1.8 : 2.3, 0);
    car.castShadow = true;
    train.add(car);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.35, 3.3), mats.graniteDark);
    roof.position.set(-i * 15, i === 1 ? 3.1 : 4.1, 0);
    train.add(roof);
  }
  return train;
}

// 6. Composite Vehicles (Auto-rickshaw, Bike, White Sports Coupe [Ref 3], Hatchback, SUV, Sedan, RTC Bus)
export function buildVehicleMesh(kind: VehicleKind, mats: SharedMaterials, customColor?: number): {
  group: THREE.Group;
  headlightMeshes: THREE.Mesh[];
  brakeMeshes: THREE.Mesh[];
  wheels: THREE.Mesh[];
} {
  const g = new THREE.Group();
  const headlightMeshes: THREE.Mesh[] = [];
  const brakeMeshes: THREE.Mesh[] = [];
  const wheels: THREE.Mesh[] = [];

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.88, metalness: 0.05 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x24384a, roughness: 0.08, metalness: 0.4, clearcoat: 1.0 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xfff0b0, emissiveIntensity: 0.25, roughness: 0.1 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0xa11a1a, emissive: 0xff2a2a, emissiveIntensity: 0.25, roughness: 0.2 });

  const addWheel = (x: number, y: number, z: number, r = 0.38, w = 0.26) => {
    const wm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 12), tireMat);
    wm.rotation.z = Math.PI / 2;
    wm.position.set(x, y, z);
    g.add(wm);
    wheels.push(wm);
  };

  if (kind === 'auto') {
    // Classic Indian green/yellow 3-wheel auto-rickshaw
    const bodyGreen = new THREE.MeshStandardMaterial({ color: 0x1d6a3c, roughness: 0.42, metalness: 0.18 });
    const canopyYellow = new THREE.MeshStandardMaterial({ color: 0xe6be32, roughness: 0.58, metalness: 0.08 });
    const lower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.82, 2.35), bodyGreen);
    lower.position.set(0, 0.68, 0);
    lower.castShadow = true;
    g.add(lower);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.78, 1.9), canopyYellow);
    roof.position.set(0, 1.48, -0.15);
    roof.castShadow = true;
    g.add(roof);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.58, 0.08), glassMat);
    wind.position.set(0, 1.4, 0.92);
    wind.rotation.x = -0.18;
    g.add(wind);
    addWheel(0, 0.28, 1.0, 0.28, 0.2);
    addWheel(-0.68, 0.28, -0.78, 0.28, 0.2);
    addWheel(0.68, 0.28, -0.78, 0.28, 0.2);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.14, 10), headMat);
    hl.position.set(0, 0.76, 1.19);
    g.add(hl);
    headlightMeshes.push(hl);
    for (const bx of [-0.5, 0.5]) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.06), brakeMat);
      bl.position.set(bx, 0.72, -1.19);
      g.add(bl);
      brakeMeshes.push(bl);
    }
    addContactShadow(g, mats.contactShadowMat, 1.6);
    return { group: g, headlightMeshes, brakeMeshes, wheels };
  }

  if (kind === 'bike') {
    const paint = new THREE.MeshStandardMaterial({ color: customColor ?? 0xb8352a, roughness: 0.25, metalness: 0.55 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 1.78), paint);
    frame.position.set(0, 0.72, 0);
    frame.castShadow = true;
    g.add(frame);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.85), tireMat);
    seat.position.set(0, 1.02, -0.22);
    g.add(seat);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.88, 8), mats.brass);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 1.16, 0.62);
    g.add(handle);
    addWheel(0, 0.34, 0.76, 0.34, 0.14);
    addWheel(0, 0.34, -0.76, 0.34, 0.14);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), headMat);
    hl.position.set(0, 0.96, 0.92);
    g.add(hl);
    headlightMeshes.push(hl);
    addContactShadow(g, mats.contactShadowMat, 1.1);
    return { group: g, headlightMeshes, brakeMeshes, wheels };
  }

  const isBus = kind === 'bus';
  const isLuxury = kind === 'luxury';
  const isSuv = kind === 'suv';

  const defaultColor =
    kind === 'luxury'
      ? 0xeeeae2 // Reference 3 crisp pearl-white sports coupe!
      : kind === 'bus'
        ? 0xb6332c
        : kind === 'suv'
          ? 0x2a313a
          : kind === 'hatchback'
            ? 0x3b6e8c
            : 0xc9cfd4;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: customColor ?? defaultColor,
    roughness: isBus ? 0.52 : 0.22,
    metalness: isBus ? 0.12 : isLuxury ? 0.35 : 0.28,
    clearcoat: isBus ? 0.2 : 1.0,
    clearcoatRoughness: 0.12,
  });

  const w = isBus ? 2.5 : isLuxury ? 2.04 : isSuv ? 1.98 : 1.82;
  const l = isBus ? 8.2 : isSuv ? 4.55 : isLuxury ? 4.4 : 4.2;
  const h = isBus ? 2.25 : isSuv ? 1.02 : isLuxury ? 0.68 : 0.78;
  const cabH = isBus ? 0.55 : isSuv ? 0.74 : isLuxury ? 0.42 : 0.56;
  const cabL = isBus ? 7.9 : isSuv ? 2.85 : isLuxury ? 1.9 : 2.1;

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), paintMat);
  body.position.set(0, 0.38 + h * 0.5, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  if (isBus) {
    // Classic white upper stripe for Telangana RTC-style city bus
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.55, l + 0.02), mats.limeCream);
    stripe.position.set(0, 1.9, 0);
    g.add(stripe);
    const winBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.85, l - 0.6), glassMat);
    winBand.position.set(0, 2.38, 0);
    g.add(winBand);
  } else {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, cabH, cabL), isLuxury ? mats.graniteDark : paintMat);
    cab.position.set(0, 0.38 + h + cabH * 0.45, -0.15);
    cab.castShadow = true;
    g.add(cab);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, cabH * 0.72, cabL * 0.9), glassMat);
    glass.position.set(0, 0.38 + h + cabH * 0.42, -0.15);
    g.add(glass);

    if (isLuxury) {
      // Rear engine louvers + twin circular tail lights matching Reference 3!
      const louver = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.08, 1.15), mats.graniteDark);
      louver.position.set(0, 0.38 + h + 0.05, -1.25);
      g.add(louver);
    }
  }

  const wz = l * 0.32;
  const wx = w * 0.48;
  const wr = isBus ? 0.5 : isSuv ? 0.43 : 0.36;
  addWheel(-wx, wr, wz, wr);
  addWheel(wx, wr, wz, wr);
  addWheel(-wx, wr, -wz, wr);
  addWheel(wx, wr, -wz, wr);

  for (const sx of [-w * 0.34, w * 0.34]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), headMat);
    hl.position.set(sx, 0.74, l * 0.5 + 0.02);
    g.add(hl);
    headlightMeshes.push(hl);

    const bl = new THREE.Mesh(
      isLuxury ? new THREE.CircleGeometry(0.14, 12) : new THREE.BoxGeometry(0.42, 0.16, 0.08),
      brakeMat,
    );
    bl.position.set(sx, 0.78, -l * 0.5 - 0.03);
    if (isLuxury) bl.rotation.y = Math.PI;
    g.add(bl);
    brakeMeshes.push(bl);
  }

  addContactShadow(g, mats.contactShadowMat, isBus ? 4.4 : 2.65);
  return { group: g, headlightMeshes, brakeMeshes, wheels };
}

// 7. Articulated Indo-Western Human Character (Player + Citizens + Suspects)
export interface ArticulatedHuman {
  group: THREE.Group;
  torso: THREE.Mesh;
  legs: [THREE.Mesh, THREE.Mesh];
  arms: [THREE.Mesh, THREE.Mesh];
  gunMesh: THREE.Mesh;
  telegraphRing: THREE.Mesh;
}

export function buildHumanMesh(
  primaryColor: number,
  secondaryColor: number,
  gender: 'M' | 'F',
  skinTone: number,
  mats: SharedMaterials,
  isSuspect = false,
): ArticulatedHuman {
  const g = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: primaryColor, roughness: 0.82, metalness: 0.04 });
  const botMat = new THREE.MeshStandardMaterial({ color: secondaryColor, roughness: 0.86, metalness: 0.02 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinTone, roughness: 0.66, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1b1817, roughness: 0.85, metalness: 0.05 });

  // Legs (articulated around hip pivot)
  const legGeo = new THREE.BoxGeometry(0.22, 0.78, 0.22);
  const legL = new THREE.Mesh(legGeo, botMat);
  legL.position.set(-0.14, 0.42, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, botMat);
  legR.position.set(0.14, 0.42, 0);
  legR.castShadow = true;
  g.add(legL, legR);

  // Torso (kurta / blazer / kurti / saree blouse)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, gender === 'F' ? 0.68 : 0.72, 0.28), topMat);
  torso.position.set(0, 1.15, 0);
  torso.castShadow = true;
  g.add(torso);

  if (gender === 'F') {
    // Dupatta / saree drape accent
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.31), botMat);
    drape.position.set(0, 1.18, 0);
    drape.rotation.z = 0.28;
    g.add(drape);
  }

  // Head + Hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), skinMat);
  head.position.set(0, 1.72, 0);
  head.castShadow = true;
  g.add(head);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hair.position.set(0, 1.74, -0.02);
  g.add(hair);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.15, 0.6, 0.15);
  const armL = new THREE.Mesh(armGeo, topMat);
  armL.position.set(-0.35, 1.16, 0);
  const armR = new THREE.Mesh(armGeo, topMat);
  armR.position.set(0.35, 1.16, 0);
  g.add(armL, armR);

  // Pistol mesh attached to right arm (hidden until equipped)
  const gunMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.38), mats.graniteDark);
  gunMesh.position.set(0, -0.28, 0.24);
  gunMesh.visible = false;
  armR.add(gunMesh);

  // Telegraph ring for hostile crime suspects
  const telegraphRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.05, 24),
    new THREE.MeshBasicMaterial({
      color: isSuspect ? 0xef4444 : 0xe5a93c,
      transparent: true,
      opacity: isSuspect ? 0.55 : 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  telegraphRing.rotation.x = -Math.PI / 2;
  telegraphRing.position.y = 0.05;
  g.add(telegraphRing);

  addContactShadow(g, mats.contactShadowMat, 0.58);
  return { group: g, torso, legs: [legL, legR], arms: [armL, armR], gunMesh, telegraphRing };
}
