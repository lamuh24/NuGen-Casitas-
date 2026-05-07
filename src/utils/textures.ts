import * as THREE from 'three';

const textureCache: Record<string, THREE.CanvasTexture> = {};

// --- Helper Functions ---
function createTexture(key: string, drawFn: (ctx: CanvasRenderingContext2D, size: number) => void): THREE.CanvasTexture {
  if (textureCache[key]) return textureCache[key];
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  drawFn(ctx, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache[key] = texture;
  return texture;
}

// --- Materials ---
export function getStuccoTexture() {
  return createTexture('stucco', (ctx, size) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 150000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const c = 200 + Math.random() * 55;
      ctx.fillStyle = `rgba(${c},${c},${c}, 0.5)`;
      ctx.fillRect(x, y, 2, 2);
    }
  });
}

export function getGenericColorMap(hex: string) {
  return createTexture(`solid-${hex}`, (ctx, size) => {
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, size, size);
  });
}

export function getWoodTexture(baseColor = '#ddb88a', grainColor = '#4a2f1d') {
  return createTexture(`wood-${baseColor}`, (ctx, size) => {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);
    
    // Wood grain lines
    ctx.globalAlpha = 0.15;
    for (let i = 0; i < 800; i++) {
        const y = Math.random() * size;
        const h = Math.random() * 10 + 2;
        ctx.fillStyle = grainColor;
        ctx.fillRect(0, y, size, h);
    }
    
    // Planks
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000';
    for (let i = 1; i < 8; i++) {
        ctx.fillRect(0, i * 64, size, 2); 
    }
  });
}

export function getFloorTexture(baseColor = '#c59d70', plankColor = '#3d2514') {
  return createTexture(`plank-floor-${baseColor}`, (ctx, size) => {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);
    
    ctx.globalAlpha = 0.1;
    for (let i = 0; i < 1500; i++) {
        const x = Math.random() * size;
        const w = Math.random() * 4 + 1;
        ctx.fillStyle = plankColor;
        ctx.fillRect(x, 0, w, size);
    }
    
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#2c1e16';
    for (let i = 1; i < 16; i++) {
        ctx.fillRect(i * 32, 0, 1.5, size);
        for (let j = 0; j < 5; j++) {
            const y = Math.random() * size;
            ctx.fillRect(i * 32, y, 32, 1);
        }
    }
  });
}

export function getTileTexture(baseColor = '#f0f0f0', groutColor = '#cccccc', tileSize = 64) {
  return createTexture(`tile-${baseColor}-${tileSize}`, (ctx, size) => {
    ctx.fillStyle = groutColor;
    ctx.fillRect(0, 0, size, size);
    
    const count = size / tileSize;
    for (let x = 0; x < count; x++) {
      for (let y = 0; y < count; y++) {
        ctx.fillStyle = baseColor;
        ctx.fillRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
      }
    }
  });
}

export function getCheckeredTexture() {
  return createTexture('checkered-floor', (ctx, size) => {
    const tileSize = 64;
    const count = size / tileSize;
    for (let x = 0; x < count; x++) {
      for (let y = 0; y < count; y++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#111' : '#eee';
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }
  });
}

export function getCarpetTexture(baseColor = '#e6dbc3') {
  return createTexture(`carpet-${baseColor}`, (ctx, size) => {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);
    
    // Noise map for carpet fuzz
    for (let i = 0; i < 300000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const darkness = Math.random() > 0.5 ? 0 : 255;
      ctx.fillStyle = `rgba(${darkness},${darkness},${darkness}, 0.05)`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  });
}

export function getMarbleTexture(baseColor = '#ffffff', veinColor = '#aaaaaa') {
  return createTexture(`marble-${baseColor}`, (ctx, size) => {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);
    
    // Simple marble veins
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = 10;
    
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * size, 0);
      ctx.bezierCurveTo(
        Math.random() * size, Math.random() * size,
        Math.random() * size, Math.random() * size,
        Math.random() * size, size
      );
      ctx.stroke();
    }
  });
}

export function getBrickTexture() {
  return createTexture('brick', (ctx, size) => {
    ctx.fillStyle = '#cccccc'; // mortar
    ctx.fillRect(0, 0, size, size);
    
    const rows = 16;
    const cols = 8;
    const brickH = size / rows;
    const brickW = size / cols;
    const gap = 4;
    
    ctx.globalAlpha = 1;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2 === 0) ? 0 : brickW / 2;
      for (let c = -1; c < cols + 1; c++) {
        const x = c * brickW + offset + gap;
        const y = r * brickH + gap;
        const w = brickW - gap * 2;
        const h = brickH - gap * 2;
        
        const colorVary = Math.random() * 40 - 20;
        ctx.fillStyle = `rgb(${180 + colorVary}, ${70 + colorVary}, ${60 + colorVary})`;
        ctx.fillRect(x, y, w, h);
        
        ctx.globalAlpha = 0.15;
        for (let n = 0; n < 100; n++) {
          ctx.fillStyle = '#000';
          ctx.fillRect(x + Math.random() * w, y + Math.random() * h, 2, 2);
        }
        ctx.globalAlpha = 1;
      }
    }
  });
}

export function getSubwayTileTexture() {
  return createTexture('subway-tile', (ctx, size) => {
    ctx.fillStyle = '#dddddd'; // Grout
    ctx.fillRect(0, 0, size, size);
    
    const tileW = 128;
    const tileH = 64;
    const gap = 3;
    
    const countX = size / tileW + 1;
    const countY = size / tileH + 1;
    
    for (let y = 0; y < countY; y++) {
      const offset = (y % 2 === 0) ? 0 : tileW / 2;
      for (let x = -1; x < countX; x++) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x * tileW + offset + gap, y * tileH + gap, tileW - gap * 2, tileH - gap * 2);
        
        // Add slight shine
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(x * tileW + offset + gap + 4, y * tileH + gap + 4, tileW - gap * 2 - 8, tileH - gap * 2 - 8);
      }
    }
  });
}

export function getMosaicTexture() {
    return createTexture('mosaic-glass', (ctx, size) => {
        ctx.fillStyle = '#ddd';
        ctx.fillRect(0, 0, size, size);
        const tileSize = 8;
        const gap = 1;
        const count = size / tileSize;
        for (let x = 0; x < count; x++) {
            for (let y=0; y < count; y++) {
                const colorVary = Math.floor(Math.random() * 50);
                const r = 100 + colorVary;
                const g = 180 + colorVary;
                const b = 180 + colorVary;
                ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                ctx.fillRect(x*tileSize+gap, y*tileSize+gap, tileSize - gap*2, tileSize - gap*2);
            }
        }
    });
}

