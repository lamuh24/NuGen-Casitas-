import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer()
      .then((buffer) => {
        this.result = buffer;
        this.onloadend?.({ target: this });
      })
      .catch((error) => this.onerror?.(error));
  }
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, '..');
const modelDir = path.join(appRoot, 'public', 'assets', 'realism', 'models');
const textureDir = path.join(appRoot, 'public', 'assets', 'realism', 'textures');

mkdirSync(modelDir, { recursive: true });
mkdirSync(textureDir, { recursive: true });

const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = crcTable[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data = Buffer.alloc(0)) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function writePng(fileName, width, height, pixelFn) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a = 255] = pixelFn(x, y, width, height);
      const offset = row + 1 + x * 4;
      raw[offset] = clampByte(r);
      raw[offset + 1] = clampByte(g);
      raw[offset + 2] = clampByte(b);
      raw[offset + 3] = clampByte(a);
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND')
  ]);

  writeFileSync(path.join(textureDir, fileName), png);
}

function noise(x, y, seed = 1) {
  const v = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453123;
  return v - Math.floor(v);
}

function softNoise(x, y, seed = 1) {
  let total = 0;
  let scale = 1;
  let weight = 0;
  for (let i = 0; i < 4; i += 1) {
    const amp = 1 / (i + 1);
    total += noise(x / scale, y / scale, seed + i * 17) * amp;
    weight += amp;
    scale *= 2.25;
  }
  return total / weight;
}

function textureSet() {
  const size = 1024;

  writePng('light-gray-wall-panel_1k.png', size, size, (x, y, w, h) => {
    const seamX = x % 256;
    const seamY = y % 384;
    const seam = seamX < 4 || seamX > 252 || seamY < 3 || seamY > 381 ? -32 : 0;
    const gloss = Math.sin((x / w) * Math.PI) * 18 + Math.sin((y / h) * Math.PI * 2) * 5;
    const grain = softNoise(x * 0.07, y * 0.09, 8) * 16;
    const base = 188 + gloss + grain + seam;
    return [base, base + 4, base + 7, 255];
  });

  writePng('gloss-gray-ceiling-panel_1k.png', size, size, (x, y) => {
    const seamX = x % 320;
    const seamY = y % 240;
    const seam = seamX < 3 || seamX > 317 || seamY < 3 || seamY > 237 ? -26 : 0;
    const reflection = 22 * Math.max(0, Math.sin((x + y) * 0.012));
    const base = 202 + reflection + softNoise(x * 0.05, y * 0.08, 14) * 10 + seam;
    return [base, base + 1, base + 2, 255];
  });

  writePng('black-satin-trim-rail_1k.png', size, size, (x, y) => {
    const streak = Math.sin(y * 0.11) * 8 + softNoise(x * 0.08, y * 0.04, 22) * 15;
    const edge = x % 128 < 4 || x % 128 > 124 ? 18 : 0;
    const base = 24 + streak + edge;
    return [base, base, base + 2, 255];
  });

  writePng('warm-herringbone-floor_1k.png', size, size, (x, y) => {
    const cell = 128;
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    const localX = x % cell;
    const localY = y % cell;
    const rotate = (cx + cy) % 2 === 0;
    const plank = rotate ? localY : localX;
    const seam = plank % 24 < 2 || localX < 2 || localY < 2 ? -48 : 0;
    const grain = rotate ? Math.sin(x * 0.12) : Math.sin(y * 0.12);
    const shade = 128 + grain * 16 + softNoise(x * 0.08, y * 0.08, 31) * 34 + seam;
    return [shade + 44, shade + 15, shade - 20, 255];
  });

  writePng('premium-cedar-cladding_1k.png', size, size, (x, y) => {
    const plankWidth = 92;
    const localX = x % plankWidth;
    const seam = localX < 5 || localX > plankWidth - 5 ? -42 : 0;
    const grain = Math.sin(y * 0.07 + softNoise(x * 0.04, y * 0.02, 41) * 4) * 24;
    const base = 130 + grain + softNoise(x * 0.11, y * 0.06, 44) * 18 + seam;
    return [base + 42, base + 5, base - 35, 255];
  });

  writePng('white-marble-shower-panel_1k.png', size, size, (x, y) => {
    const flow = Math.sin((x * 0.009 + y * 0.014) + softNoise(x * 0.025, y * 0.02, 52) * 6);
    const vein = Math.abs(flow) > 0.94 ? -58 : Math.abs(flow) > 0.87 ? -28 : 0;
    const base = 226 + softNoise(x * 0.05, y * 0.05, 55) * 18 + vein;
    return [base, base + 1, base + 2, 255];
  });

  writePng('tropical-grass-ground_1k.png', size, size, (x, y) => {
    const blades = Math.sin(x * 0.37 + noise(x, y, 61) * 8) > 0.82 ? 22 : 0;
    const patch = softNoise(x * 0.035, y * 0.035, 66) * 46;
    const small = noise(x, y, 68) * 18;
    const dry = softNoise(x * 0.012, y * 0.015, 69) * 24;
    const g = 58 + patch + blades + small;
    return [42 + dry + patch * 0.12, g + dry * 0.3, 34 + patch * 0.12, 255];
  });
}

function mat(name, color, options = {}) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.62,
    metalness: 0,
    ...options
  });
  material.name = name;
  return material;
}

function glassMaterial(name = 'smoked tempered glass') {
  const material = new THREE.MeshPhysicalMaterial({
    color: '#8fb7c5',
    roughness: 0.06,
    metalness: 0,
    transmission: 0.38,
    thickness: 0.08,
    transparent: true,
    opacity: 0.42,
    envMapIntensity: 1.4
  });
  material.name = name;
  return material;
}

function addRounded(group, name, position, size, material, radius = 0.025, rotation = [0, 0, 0]) {
  const [w, h, d] = size;
  const geometry = new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, w * 0.25, h * 0.25, d * 0.25));
  geometry.name = `${name} geometry`;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addCylinder(group, name, position, args, material, rotation = [0, 0, 0]) {
  const geometry = new THREE.CylinderGeometry(...args);
  geometry.name = `${name} geometry`;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addPanelWall(group, prefix, width, height, z, y, materials, front = true) {
  const panelW = Math.max(1.15, width / 4.8);
  const count = Math.ceil(width / panelW);
  const actual = width / count;
  for (let i = 0; i < count; i += 1) {
    const x = -width / 2 + actual * (i + 0.5);
    addRounded(group, `${prefix} glossy wall panel ${i + 1}`, [x, y, z], [actual - 0.035, height, 0.09], materials.panel, 0.018);
    addRounded(group, `${prefix} black vertical seam ${i + 1}`, [x + actual / 2, y, z + (front ? 0.052 : -0.052)], [0.035, height + 0.04, 0.035], materials.trim, 0.01);
  }
}

function addWindow(group, name, x, y, z, width, height, materials, front = true) {
  const depth = 0.075;
  const offset = front ? 0.065 : -0.065;
  addRounded(group, `${name} glass`, [x, y, z + offset], [width, height, 0.035], materials.glass, 0.018);
  addRounded(group, `${name} top rail`, [x, y + height / 2 + 0.04, z + offset], [width + 0.12, 0.07, depth], materials.trim, 0.012);
  addRounded(group, `${name} sill rail`, [x, y - height / 2 - 0.04, z + offset], [width + 0.12, 0.07, depth], materials.trim, 0.012);
  addRounded(group, `${name} left jamb`, [x - width / 2 - 0.04, y, z + offset], [0.07, height + 0.18, depth], materials.trim, 0.012);
  addRounded(group, `${name} right jamb`, [x + width / 2 + 0.04, y, z + offset], [0.07, height + 0.18, depth], materials.trim, 0.012);
}

function addDoor(group, name, x, z, width, materials) {
  addRounded(group, `${name} sliding glass leaf`, [x, 1.42, z + 0.08], [width, 2.4, 0.045], materials.glass, 0.02);
  addRounded(group, `${name} black head track`, [x, 2.66, z + 0.08], [width + 0.22, 0.08, 0.1], materials.trim, 0.014);
  addRounded(group, `${name} black threshold`, [x, 0.18, z + 0.08], [width + 0.24, 0.09, 0.14], materials.trim, 0.014);
  addRounded(group, `${name} left stile`, [x - width / 2 - 0.05, 1.42, z + 0.08], [0.08, 2.48, 0.12], materials.trim, 0.014);
  addRounded(group, `${name} right stile`, [x + width / 2 + 0.05, 1.42, z + 0.08], [0.08, 2.48, 0.12], materials.trim, 0.014);
  addCylinder(group, `${name} brushed pull handle`, [x + width * 0.35, 1.42, z + 0.16], [0.025, 0.025, 0.8, 16], materials.metal, [0, 0, Math.PI / 2]);
}

function createHomeShell(width, depth, tier) {
  const group = new THREE.Group();
  group.name = `${tier} modular home shell`;
  const materials = {
    panel: mat('gloss light gray modular panels', '#cfd4d7', { roughness: 0.22, metalness: 0.04 }),
    trim: mat('satin black structural frame', '#090909', { roughness: 0.42, metalness: 0.35 }),
    glass: glassMaterial('blue gray insulated glass'),
    cedar: mat('warm cedar accent cladding', '#9b5d31', { roughness: 0.5 }),
    roof: mat('low slope black roof membrane', '#141414', { roughness: 0.66, metalness: 0.12 }),
    floor: mat('warm interior floor glimpse', '#b77b45', { roughness: 0.38 }),
    metal: mat('brushed dark metal handles', '#2c2a27', { roughness: 0.28, metalness: 0.82 })
  };

  addRounded(group, 'insulated modular floor cassette', [0, 0.12, 0], [width + 0.35, 0.24, depth + 0.3], materials.trim, 0.035);
  addRounded(group, 'warm floor visible through glazing', [0, 0.27, 0], [width - 0.35, 0.08, depth - 0.35], materials.floor, 0.018);
  addPanelWall(group, 'front', width, 2.55, depth / 2, 1.58, materials, true);
  addPanelWall(group, 'rear', width, 2.55, -depth / 2, 1.58, materials, false);
  addRounded(group, 'left exterior panel bank', [-width / 2, 1.58, 0], [0.1, 2.55, depth], materials.panel, 0.018);
  addRounded(group, 'right exterior panel bank', [width / 2, 1.58, 0], [0.1, 2.55, depth], materials.panel, 0.018);
  addRounded(group, 'left black corner post', [-width / 2 - 0.07, 1.62, depth / 2 + 0.06], [0.15, 2.8, 0.15], materials.trim, 0.02);
  addRounded(group, 'right black corner post', [width / 2 + 0.07, 1.62, depth / 2 + 0.06], [0.15, 2.8, 0.15], materials.trim, 0.02);
  addRounded(group, 'rear left black corner post', [-width / 2 - 0.07, 1.62, -depth / 2 - 0.06], [0.15, 2.8, 0.15], materials.trim, 0.02);
  addRounded(group, 'rear right black corner post', [width / 2 + 0.07, 1.62, -depth / 2 - 0.06], [0.15, 2.8, 0.15], materials.trim, 0.02);
  addRounded(group, 'low slope roof plane', [0, 3.08, 0], [width + 0.68, 0.17, depth + 0.72], materials.roof, 0.04, [0.045, 0, 0]);
  addRounded(group, 'front black roof lip', [0, 3.17, depth / 2 + 0.38], [width + 0.86, 0.2, 0.14], materials.trim, 0.022, [0.045, 0, 0]);
  addRounded(group, 'rear black roof lip', [0, 3.0, -depth / 2 - 0.38], [width + 0.86, 0.18, 0.14], materials.trim, 0.022, [0.045, 0, 0]);
  addDoor(group, 'front entry', 0, depth / 2, Math.min(2.3, width * 0.24), materials);
  addWindow(group, 'front picture window left', -width * 0.31, 1.6, depth / 2, Math.min(1.8, width * 0.2), 1.35, materials, true);
  addWindow(group, 'front picture window right', width * 0.31, 1.6, depth / 2, Math.min(1.8, width * 0.2), 1.35, materials, true);
  addWindow(group, 'rear bedroom window', -width * 0.2, 1.62, -depth / 2, Math.min(1.5, width * 0.16), 1.15, materials, false);
  addWindow(group, 'rear bath window', width * 0.28, 1.72, -depth / 2, Math.min(1.2, width * 0.12), 0.9, materials, false);

  const accentCount = tier === '40ft' ? 5 : tier === '30ft' ? 4 : 3;
  for (let i = 0; i < accentCount; i += 1) {
    const x = -width / 2 + 0.55 + i * ((width - 1.1) / Math.max(1, accentCount - 1));
    addRounded(group, `cedar accent cladding pier ${i + 1}`, [x, 1.58, depth / 2 + 0.115], [0.28, 2.45, 0.08], materials.cedar, 0.014);
  }

  if (tier !== '20ft') {
    addRounded(group, 'expandable side volume left', [-width * 0.24, 1.48, -depth / 2 - 0.28], [width * 0.24, 2.26, 0.5], materials.panel, 0.02);
    addRounded(group, 'expandable side volume right', [width * 0.24, 1.48, -depth / 2 - 0.28], [width * 0.24, 2.26, 0.5], materials.panel, 0.02);
    addRounded(group, 'rear expansion black rail', [0, 2.78, -depth / 2 - 0.55], [width * 0.6, 0.1, 0.12], materials.trim, 0.014);
  }

  return group;
}

function createFrameKit() {
  const group = new THREE.Group();
  group.name = 'satin black modular frame kit';
  const black = mat('powder coated black aluminum', '#050505', { roughness: 0.36, metalness: 0.55 });
  const rubber = mat('dark rubber gasket', '#111111', { roughness: 0.78 });
  const fastener = mat('brushed cap fasteners', '#6f6a60', { roughness: 0.32, metalness: 0.9 });
  const dims = [
    ['roof edge rail long', [0, 2.6, 0], [4, 0.16, 0.16]],
    ['floor edge rail long', [0, 0.2, 0], [4, 0.18, 0.16]],
    ['vertical corner post', [-2.2, 1.4, 0], [0.18, 2.5, 0.18]],
    ['door jamb post', [2.2, 1.4, 0], [0.14, 2.3, 0.16]],
    ['window mullion rail', [0, 1.4, 0.35], [0.12, 1.4, 0.12]],
    ['side expansion hinge rail', [0, 1.4, -0.35], [0.12, 2.4, 0.16]],
    ['threshold rail', [0, 0.42, 0.68], [2.7, 0.12, 0.22]],
    ['roof cap rail short', [0, 2.9, -0.68], [2.1, 0.14, 0.18]]
  ];
  dims.forEach(([name, pos, size]) => addRounded(group, name, pos, size, black, 0.025));
  for (let i = 0; i < 10; i += 1) {
    addCylinder(group, `flush fastener cap ${i + 1}`, [-1.8 + i * 0.4, 2.72, 0.11], [0.035, 0.035, 0.018, 18], fastener, [Math.PI / 2, 0, 0]);
  }
  addRounded(group, 'compressible glazing gasket sample', [0, 1.2, 0.55], [2.4, 0.08, 0.08], rubber, 0.02);
  return group;
}

function createDoorWindowKit() {
  const group = new THREE.Group();
  group.name = 'manufacturer style door and window kit';
  const frame = mat('satin black door and window frames', '#080808', { roughness: 0.38, metalness: 0.45 });
  const glass = glassMaterial('low iron smoked glass');
  const metal = mat('brushed handle metal', '#514c43', { roughness: 0.22, metalness: 0.85 });
  const seal = mat('rubber weather seal', '#161616', { roughness: 0.8 });
  addDoor(group, 'full height slider', 0, 0, 2.4, { trim: frame, glass, metal });
  addWindow(group, 'fixed window module', -2.4, 1.5, 0, 1.35, 1.1, { trim: frame, glass }, true);
  addWindow(group, 'bathroom awning window', 2.2, 1.65, 0, 1.0, 0.72, { trim: frame, glass }, true);
  addRounded(group, 'sliding door lower gasket', [0, 0.32, 0.18], [2.25, 0.055, 0.06], seal, 0.014);
  addRounded(group, 'screen track insert', [0, 0.25, -0.08], [2.35, 0.05, 0.07], seal, 0.012);
  return group;
}

function leafGeometry(length = 1.2, width = 0.28) {
  const geometry = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    0, 0, 0,
    width * 0.38, 0.03, length * 0.18,
    width * 0.56, 0.05, length * 0.42,
    width * 0.38, 0.04, length * 0.72,
    0, 0.02, length,
    -width * 0.38, 0.04, length * 0.72,
    -width * 0.56, 0.05, length * 0.42,
    -width * 0.38, 0.03, length * 0.18
  ]);
  const indices = [
    0, 1, 2,
    0, 2, 7,
    7, 2, 6,
    6, 2, 5,
    5, 2, 4,
    2, 3, 4
  ];
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createVegetationPack() {
  const group = new THREE.Group();
  group.name = 'realistic tropical vegetation pack';
  const trunk = mat('fibrous palm bark', '#5a3d2c', { roughness: 0.9 });
  const leafA = mat('deep green palm leaf tops', '#1f5f2c', { roughness: 0.7, side: THREE.DoubleSide });
  const leafB = mat('yellow green new palm growth', '#3a742f', { roughness: 0.72, side: THREE.DoubleSide });
  const shrub = mat('dense tropical shrub foliage', '#204b20', { roughness: 0.86 });
  const flower = mat('small warm landscape flowers', '#c89f4d', { roughness: 0.7 });

  for (let t = 0; t < 3; t += 1) {
    const x = t * 2.8 - 2.8;
    const trunkHeight = 2.8 + t * 0.22;
    addCylinder(group, `tapered palm trunk ${t + 1}`, [x, trunkHeight / 2, 0], [0.2, 0.28, trunkHeight, 14], trunk, [0.06 * (t - 1), 0, 0.035 * t]);
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18;
      const mesh = new THREE.Mesh(leafGeometry(1.25 + (i % 4) * 0.18, 0.72), i % 3 === 0 ? leafB : leafA);
      mesh.name = `broad palm leaf ${t + 1}.${i + 1}`;
      mesh.position.set(x, trunkHeight + 0.08, 0);
      mesh.rotation.set(-0.72 - (i % 4) * 0.04, angle, (i % 2 === 0 ? 0.1 : -0.1));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), leafA);
    crown.name = `dense palm crown cluster ${t + 1}`;
    crown.position.set(x, trunkHeight + 0.03, 0);
    crown.scale.set(1.35, 0.45, 1.15);
    crown.castShadow = true;
    crown.receiveShadow = true;
    group.add(crown);
  }

  for (let s = 0; s < 7; s += 1) {
    const x = -4 + s * 1.35;
    const z = 2 + Math.sin(s) * 0.6;
    for (let i = 0; i < 10; i += 1) {
      const angle = (Math.PI * 2 * i) / 10 + s * 0.2;
      const mesh = new THREE.Mesh(leafGeometry(0.58 + (i % 3) * 0.12, 0.34), i % 2 === 0 ? shrub : leafA);
      mesh.name = `broad tropical ground leaf ${s + 1}.${i + 1}`;
      mesh.position.set(x + Math.cos(angle) * 0.22, 0.18 + (i % 3) * 0.035, z + Math.sin(angle) * 0.22);
      mesh.rotation.set(-0.88, angle, 0.08 * Math.sin(i));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    if (s % 2 === 0) {
      addCylinder(group, `landscape flower cluster ${s + 1}`, [x + 0.18, 0.82, z - 0.1], [0.045, 0.06, 0.08, 10], flower);
    }
  }

  return group;
}

function createHardscapePack() {
  const group = new THREE.Group();
  group.name = 'deck paver hardscape path';
  const deck = mat('oiled dark composite deck board', '#4b382b', { roughness: 0.46 });
  const paver = mat('warm gray concrete paver', '#77736a', { roughness: 0.82 });
  const edge = mat('black metal landscape edge', '#111111', { roughness: 0.5, metalness: 0.35 });
  const gravel = mat('mixed tan landscape gravel', '#b6a078', { roughness: 0.95 });
  for (let i = 0; i < 9; i += 1) {
    addRounded(group, `parallel deck board ${i + 1}`, [0, 0.08, -1.2 + i * 0.3], [4.6, 0.12, 0.22], deck, 0.018);
  }
  for (let i = 0; i < 10; i += 1) {
    addRounded(group, `individual walkway paver ${i + 1}`, [(i % 2) * 0.32 - 0.16, 0.05, 1.4 + i * 0.44], [1.1, 0.1, 0.34], paver, 0.025);
  }
  addRounded(group, 'front deck step tread', [0, 0.22, 0.2], [4.9, 0.22, 0.36], deck, 0.025);
  addRounded(group, 'left black landscape edge', [-0.85, 0.08, 3.4], [0.08, 0.16, 4.5], edge, 0.014);
  addRounded(group, 'right black landscape edge', [0.85, 0.08, 3.4], [0.08, 0.16, 4.5], edge, 0.014);
  addRounded(group, 'gravel planting bed strip', [0, 0.01, 3.4], [2.25, 0.035, 5.05], gravel, 0.02);
  return group;
}

function createKitchenPack() {
  const group = new THREE.Group();
  group.name = 'compact real kitchen pack';
  const white = mat('warm white cabinet lacquer', '#f5f2ec', { roughness: 0.36 });
  const counter = mat('black quartz countertop', '#111111', { roughness: 0.24, metalness: 0.08 });
  const metal = mat('brushed stainless fixtures', '#9b9890', { roughness: 0.18, metalness: 0.86 });
  const cooktop = mat('black glass induction cooktop', '#050505', { roughness: 0.08, metalness: 0.2 });
  const backsplash = mat('light gray glossy backsplash panel', '#d4d6d8', { roughness: 0.18 });
  const shadow = mat('cabinet reveal shadow lines', '#202020', { roughness: 0.55 });
  addRounded(group, 'lower left cabinet with bevels', [-0.95, 0.45, 0], [0.82, 0.86, 0.56], white, 0.035);
  addRounded(group, 'lower sink cabinet with bevels', [0, 0.45, 0], [0.9, 0.86, 0.56], white, 0.035);
  addRounded(group, 'lower right drawer stack', [0.95, 0.45, 0], [0.82, 0.86, 0.56], white, 0.035);
  addRounded(group, 'continuous black counter slab', [0, 0.92, 0], [2.85, 0.12, 0.62], counter, 0.035);
  addRounded(group, 'rectangular stainless sink basin', [-0.28, 0.99, -0.04], [0.54, 0.07, 0.34], metal, 0.026);
  addCylinder(group, 'curved faucet neck', [-0.28, 1.22, -0.18], [0.025, 0.025, 0.44, 16], metal, [Math.PI / 2, 0, 0]);
  addRounded(group, 'black induction cooktop plate', [0.66, 1.005, -0.02], [0.58, 0.025, 0.38], cooktop, 0.025);
  addRounded(group, 'glossy backsplash wall panel', [0, 1.45, -0.32], [2.9, 1.0, 0.08], backsplash, 0.025);
  addRounded(group, 'upper left cabinet', [-0.72, 1.72, -0.36], [0.8, 0.6, 0.36], white, 0.032);
  addRounded(group, 'upper right cabinet', [0.72, 1.72, -0.36], [0.8, 0.6, 0.36], white, 0.032);
  for (let i = 0; i < 6; i += 1) {
    addRounded(group, `thin black cabinet pull ${i + 1}`, [-1.22 + i * 0.48, 0.68, 0.31], [0.22, 0.035, 0.035], shadow, 0.01);
  }
  return group;
}

function createLivingPack() {
  const group = new THREE.Group();
  group.name = 'living dining furniture pack';
  const sofa = mat('soft oatmeal sofa fabric', '#e7ddd0', { roughness: 0.88 });
  const pillow = mat('muted blue accent pillows', '#c9dcea', { roughness: 0.82 });
  const wood = mat('walnut table wood', '#7b4f2e', { roughness: 0.5 });
  const white = mat('white dining chair shells', '#f5f4ef', { roughness: 0.45 });
  const black = mat('black chair metal legs', '#111111', { roughness: 0.42, metalness: 0.35 });
  const rug = mat('woven low pile rug', '#b8a996', { roughness: 0.92 });
  addRounded(group, 'sofa one piece seat cushion', [-1.2, 0.42, 0], [2.1, 0.34, 0.78], sofa, 0.08);
  addRounded(group, 'sofa rounded back cushion', [-1.2, 0.74, -0.34], [2.1, 0.62, 0.18], sofa, 0.075);
  addRounded(group, 'sofa left arm', [-2.34, 0.58, 0], [0.18, 0.58, 0.82], sofa, 0.06);
  addRounded(group, 'sofa right arm', [-0.06, 0.58, 0], [0.18, 0.58, 0.82], sofa, 0.06);
  addRounded(group, 'left soft throw pillow', [-1.74, 0.78, -0.2], [0.42, 0.28, 0.16], pillow, 0.06);
  addRounded(group, 'right soft throw pillow', [-0.78, 0.78, -0.2], [0.42, 0.28, 0.16], pillow, 0.06);
  addCylinder(group, 'larger round nested coffee table', [-1.34, 0.28, 0.94], [0.42, 0.42, 0.1, 36], wood);
  addCylinder(group, 'smaller round nested coffee table', [-0.62, 0.24, 0.86], [0.3, 0.3, 0.08, 32], white);
  addRounded(group, 'woven dining area rug', [1.05, 0.025, 0.38], [2.3, 0.04, 1.55], rug, 0.04);
  addCylinder(group, 'round dining table top', [1.05, 0.76, 0.35], [0.58, 0.58, 0.08, 40], wood);
  addCylinder(group, 'round dining pedestal', [1.05, 0.42, 0.35], [0.08, 0.12, 0.66, 20], black);
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2;
    const x = 1.05 + Math.cos(angle) * 0.92;
    const z = 0.35 + Math.sin(angle) * 0.68;
    addRounded(group, `white dining chair seat ${i + 1}`, [x, 0.48, z], [0.44, 0.09, 0.42], white, 0.045, [0, -angle, 0]);
    addRounded(group, `curved dining chair back ${i + 1}`, [x - Math.cos(angle) * 0.18, 0.78, z - Math.sin(angle) * 0.18], [0.46, 0.54, 0.08], white, 0.05, [0, -angle, 0]);
    addCylinder(group, `black dining chair leg ${i + 1}`, [x, 0.25, z], [0.025, 0.025, 0.48, 12], black);
  }
  return group;
}

function createBedroomPack() {
  const group = new THREE.Group();
  group.name = 'compact bedroom furniture pack';
  const textile = mat('soft ivory mattress textile', '#eee6dc', { roughness: 0.86 });
  const blue = mat('calm blue bedding textile', '#b8d8ea', { roughness: 0.86 });
  const wood = mat('walnut bedroom casework', '#6b432a', { roughness: 0.55 });
  const white = mat('white cotton pillows', '#faf9f5', { roughness: 0.84 });
  const metal = mat('warm brass lamp metal', '#b89256', { roughness: 0.28, metalness: 0.72 });
  addRounded(group, 'upholstered platform bed base', [0, 0.22, 0], [1.55, 0.34, 2.04], wood, 0.055);
  addRounded(group, 'rounded real mattress', [0, 0.52, 0.05], [1.45, 0.28, 1.88], textile, 0.09);
  addRounded(group, 'folded blue duvet with softened edges', [0, 0.7, 0.4], [1.35, 0.13, 1.0], blue, 0.08);
  addRounded(group, 'left pillow with volume', [-0.37, 0.78, -0.63], [0.52, 0.16, 0.38], white, 0.075);
  addRounded(group, 'right pillow with volume', [0.37, 0.78, -0.63], [0.52, 0.16, 0.38], white, 0.075);
  addRounded(group, 'vertical slat headboard', [0, 0.98, -1.05], [1.65, 1.05, 0.14], wood, 0.04);
  addRounded(group, 'small floating side table left', [-1.04, 0.48, -0.62], [0.44, 0.36, 0.38], wood, 0.04);
  addRounded(group, 'small floating side table right', [1.04, 0.48, -0.62], [0.44, 0.36, 0.38], wood, 0.04);
  addCylinder(group, 'round bedside lamp shade', [-1.04, 0.9, -0.62], [0.16, 0.22, 0.24, 24], white);
  addCylinder(group, 'slender brass lamp stem', [-1.04, 0.68, -0.62], [0.022, 0.022, 0.34, 14], metal);
  return group;
}

function createBathroomPack() {
  const group = new THREE.Group();
  group.name = 'bathroom fixture and shower pack';
  const porcelain = mat('gloss white porcelain', '#f7f8f7', { roughness: 0.22 });
  const vanity = mat('warm white bathroom vanity', '#f1eee8', { roughness: 0.38 });
  const black = mat('black bathroom frame trim', '#0a0a0a', { roughness: 0.34, metalness: 0.35 });
  const metal = mat('chrome bathroom fixtures', '#b5b7b3', { roughness: 0.16, metalness: 0.9 });
  const marble = mat('white marble shower panels', '#d9d9d6', { roughness: 0.26 });
  const frosted = glassMaterial('frosted bathroom glass');
  frosted.opacity = 0.32;
  frosted.roughness = 0.55;
  addRounded(group, 'vanity cabinet with door lines', [-0.85, 0.42, 0], [0.9, 0.75, 0.48], vanity, 0.04);
  addRounded(group, 'black vanity counter', [-0.85, 0.83, 0], [0.96, 0.08, 0.52], black, 0.025);
  addCylinder(group, 'oval vessel sink basin', [-0.85, 0.94, 0], [0.24, 0.3, 0.11, 32], porcelain);
  addCylinder(group, 'single lever faucet', [-0.55, 1.16, -0.05], [0.025, 0.025, 0.42, 16], metal, [Math.PI / 2, 0, 0]);
  addCylinder(group, 'toilet bowl rounded front', [0.45, 0.38, -0.04], [0.28, 0.34, 0.28, 32], porcelain, [Math.PI / 2, 0, 0]);
  addRounded(group, 'toilet tank with lid', [0.45, 0.72, -0.38], [0.56, 0.48, 0.18], porcelain, 0.045);
  addCylinder(group, 'toilet seat ring', [0.45, 0.55, 0.03], [0.22, 0.29, 0.045, 32], porcelain, [Math.PI / 2, 0, 0]);
  addRounded(group, 'marble shower back panel', [1.55, 1.14, -0.46], [1.15, 2.18, 0.08], marble, 0.03);
  addRounded(group, 'marble shower side panel', [0.95, 1.14, 0.13], [0.08, 2.18, 1.05], marble, 0.03);
  addRounded(group, 'frosted shower door glass', [1.55, 1.16, 0.7], [1.1, 2.08, 0.055], frosted, 0.025);
  addRounded(group, 'black shower door frame', [1.55, 2.24, 0.73], [1.18, 0.08, 0.08], black, 0.015);
  addCylinder(group, 'round rainfall shower head', [1.35, 2.1, -0.18], [0.16, 0.16, 0.04, 28], metal, [Math.PI / 2, 0, 0]);
  addCylinder(group, 'vertical shower pipe', [1.35, 1.55, -0.2], [0.02, 0.02, 1.05, 14], metal);
  addRounded(group, 'linear floor drain', [1.55, 0.05, 0.32], [0.72, 0.025, 0.06], black, 0.008);
  return group;
}

function createLightingPack() {
  const group = new THREE.Group();
  group.name = 'interior exterior lighting fixtures pack';
  const black = mat('black fixture housings', '#080808', { roughness: 0.35, metalness: 0.45 });
  const diffuser = mat('warm frosted diffuser lens', '#fff2d2', { roughness: 0.4, emissive: '#c78b40', emissiveIntensity: 0.35 });
  const brass = mat('warm brass trim rings', '#b9894e', { roughness: 0.28, metalness: 0.76 });
  for (let i = 0; i < 5; i += 1) {
    addRounded(group, `square recessed ceiling light housing ${i + 1}`, [-1.6 + i * 0.8, 2.6, 0], [0.34, 0.08, 0.34], black, 0.03);
    addRounded(group, `warm square recessed diffuser ${i + 1}`, [-1.6 + i * 0.8, 2.55, 0], [0.24, 0.025, 0.24], diffuser, 0.022);
  }
  addCylinder(group, 'round bedroom ceiling light brass ring', [0, 2.55, 0.9], [0.28, 0.28, 0.06, 32], brass);
  addCylinder(group, 'round bedroom warm glass diffuser', [0, 2.5, 0.9], [0.22, 0.22, 0.05, 32], diffuser);
  addRounded(group, 'exterior black sconce backplate', [-2.3, 1.7, 0], [0.24, 0.54, 0.09], black, 0.028);
  addCylinder(group, 'exterior downlight cylinder', [-2.3, 1.42, 0.08], [0.12, 0.12, 0.16, 24], diffuser);
  return group;
}

async function saveGlb(fileName, object) {
  const exporter = new GLTFExporter();
  const scene = new THREE.Scene();
  scene.name = fileName.replace(/\.glb$/, '');
  scene.add(object);
  const result = await exporter.parseAsync(scene, { binary: true, trs: false, onlyVisible: true });
  writeFileSync(path.join(modelDir, fileName), Buffer.from(result));
}

async function main() {
  textureSet();
  await saveGlb('home-shell-20ft.glb', createHomeShell(6.2, 5.9, '20ft'));
  await saveGlb('home-shell-30ft.glb', createHomeShell(9.3, 5.9, '30ft'));
  await saveGlb('home-shell-40ft.glb', createHomeShell(12.4, 5.9, '40ft'));
  await saveGlb('black-modular-frame-kit.glb', createFrameKit());
  await saveGlb('door-window-kit.glb', createDoorWindowKit());
  await saveGlb('real-vegetation-pack.glb', createVegetationPack());
  await saveGlb('hardscape-deck-path.glb', createHardscapePack());
  await saveGlb('interior-kitchen-pack.glb', createKitchenPack());
  await saveGlb('interior-living-pack.glb', createLivingPack());
  await saveGlb('interior-bedroom-pack.glb', createBedroomPack());
  await saveGlb('interior-bathroom-pack.glb', createBathroomPack());
  await saveGlb('interior-lighting-pack.glb', createLightingPack());
  console.log(`Generated realism assets in ${path.relative(appRoot, path.join(appRoot, 'public', 'assets', 'realism'))}`);
}

await main();
