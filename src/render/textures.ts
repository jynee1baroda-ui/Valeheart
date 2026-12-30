import * as THREE from 'three';

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function finalizeDataTex(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

export function createGrassTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(101);
  // Neutral mid-light albedo so vertexColors biome tinting stays crisp & vibrant
  ctx.fillStyle = '#d4d9c9';
  ctx.fillRect(0, 0, 256, 256);

  // Soft tonal dapple patches
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 6 + rand() * 18;
    const light = rand() > 0.48;
    ctx.fillStyle = light ? 'rgba(245, 248, 232, 0.14)' : 'rgba(130, 145, 118, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp grass blade strokes & organic grain
  ctx.lineCap = 'round';
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const h = 3 + rand() * 6;
    const tilt = (rand() - 0.5) * 3;
    ctx.strokeStyle =
      i % 4 === 0
        ? 'rgba(255, 255, 242, 0.28)'
        : i % 3 === 0
        ? 'rgba(112, 128, 98, 0.26)'
        : 'rgba(182, 196, 158, 0.28)';
    ctx.lineWidth = 0.8 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + tilt, y - h);
    ctx.stroke();
  }

  // Tiny wild clover / pebble specks
  for (let i = 0; i < 120; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(252, 246, 224, 0.32)' : 'rgba(98, 108, 88, 0.22)';
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeColorTex(canvas, renderer, 30, 30);
}

export function createGrassBumpTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(102);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = Math.floor(90 + rand() * 140);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 1.8, 3.2);
  }
  return finalizeDataTex(canvas, renderer, 30, 30);
}

export function createCobbleTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(202);
  ctx.fillStyle = '#474036';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle moss flecks in mortar
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = 'rgba(78, 108, 62, 0.38)';
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, 2 + rand() * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let row = 0; row < 8; row++) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 9; col++) {
      const w = 28 + Math.floor((rand() - 0.5) * 4);
      const h = 27 + Math.floor((rand() - 0.5) * 3);
      const x = col * 32 + offset + 2;
      const y = row * 32 + 2;
      const shade = 126 + Math.floor(rand() * 48);
      const warm = Math.floor((rand() - 0.5) * 14);
      const r = shade + 10 + warm;
      const g = shade + 4 + Math.floor(warm * 0.5);
      const b = shade - 10;

      // Shadow lip
      ctx.fillStyle = 'rgba(24, 19, 14, 0.45)';
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1.5, w, h, 5);
      ctx.fill();

      // Main stone face
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 5);
      ctx.fill();

      // Top-left bevel highlight
      ctx.strokeStyle = 'rgba(248, 238, 218, 0.24)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + h - 5);
      ctx.lineTo(x + 4, y + 4);
      ctx.lineTo(x + w - 4, y + 4);
      ctx.stroke();

      // Speckle grain
      for (let s = 0; s < 5; s++) {
        ctx.fillStyle = s % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(x + 3 + rand() * (w - 6), y + 3 + rand() * (h - 6), 2, 2);
      }
    }
  }
  return finalizeColorTex(canvas, renderer, 5, 5);
}

export function createCobbleBumpTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  ctx.fillStyle = '#262626';
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 9; col++) {
      ctx.fillStyle = '#d4d4d4';
      ctx.beginPath();
      ctx.roundRect(col * 32 + offset + 3, row * 32 + 3, 26, 26, 5);
      ctx.fill();
    }
  }
  return finalizeDataTex(canvas, renderer, 5, 5);
}

export function createRoadTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(303);
  ctx.fillStyle = '#9c8663';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle wagon wheel tracks
  ctx.fillStyle = 'rgba(110, 88, 56, 0.28)';
  ctx.fillRect(58, 0, 22, 256);
  ctx.fillRect(176, 0, 22, 256);

  // Scattered gravel & packed dirt patches
  for (let i = 0; i < 680; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1.2 + rand() * 3.8;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(196, 178, 142, 0.3)'
        : i % 3 === 1
        ? 'rgba(94, 76, 50, 0.28)'
        : 'rgba(156, 134, 96, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeColorTex(canvas, renderer, 1, 4);
}

export function createWoodTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(404);
  ctx.fillStyle = '#7c5838';
  ctx.fillRect(0, 0, 256, 256);

  const plankCount = 8;
  const ph = 256 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y = p * ph;
    const tint = Math.floor((rand() - 0.5) * 20);
    ctx.fillStyle = `rgb(${124 + tint}, ${88 + Math.floor(tint * 0.7)}, ${56 + Math.floor(tint * 0.5)})`;
    ctx.fillRect(0, y + 1, 256, ph - 2);

    // Fine horizontal wood grain lines
    for (let g = 0; g < 10; g++) {
      const gy = y + 2 + rand() * (ph - 4);
      ctx.strokeStyle = g % 2 === 0 ? 'rgba(48, 28, 14, 0.22)' : 'rgba(176, 134, 88, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(85, gy + (rand() - 0.5) * 3, 170, gy + (rand() - 0.5) * 3, 256, gy);
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(28, 17, 9, 0.65)';
    ctx.fillRect(0, y, 256, 2);

    // Iron nail heads
    const seamX = (p % 2 === 0 ? 64 : 192);
    ctx.fillStyle = 'rgba(32, 26, 22, 0.7)';
    ctx.fillRect(seamX, y, 2, ph);
    for (const nx of [seamX - 6, seamX + 6]) {
      ctx.beginPath();
      ctx.arc(nx, y + 7, 1.8, 0, Math.PI * 2);
      ctx.arc(nx, y + ph - 7, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return finalizeColorTex(canvas, renderer, 2, 2);
}

export function createStoneWallTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(505);
  ctx.fillStyle = '#5c554c';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 6; c++) {
      const bw = 60;
      const x = c * 64 + off + 2;
      const y = r * rh + 2;
      const shade = 196 + Math.floor((rand() - 0.5) * 34);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      ctx.fillRect(x, y, bw, rh - 4);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x, y, bw, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(x, y + rh - 6, bw, 2);
    }
  }
  return finalizeColorTex(canvas, renderer, 2, 1.5);
}

export function createRoofShingleTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(606);
  ctx.fillStyle = '#c8c4bc';
  ctx.fillRect(0, 0, 256, 256);

  const rows = 10;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 16;
    for (let c = -1; c < 10; c++) {
      const x = c * 32 + off;
      const y = r * rh;
      const shade = 205 + Math.floor((rand() - 0.5) * 42);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, 30, rh - 1, [2, 2, 7, 7]);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 1, y + rh - 3, 30, 3);
    }
  }
  return finalizeColorTex(canvas, renderer, 2, 2);
}

export function createBarkTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128);
  const rand = seededRand(707);
  ctx.fillStyle = '#5e432a';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 64; i++) {
    const x = rand() * 128;
    const w = 1.5 + rand() * 4;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 21, 11, 0.36)' : 'rgba(128, 96, 64, 0.24)';
    ctx.fillRect(x, 0, w, 128);
  }
  return finalizeColorTex(canvas, renderer, 1, 2);
}

export function createShadowBlobTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  grad.addColorStop(0, 'rgba(0,0,0,0.52)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWaterTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(808);
  ctx.fillStyle = '#256c96';
  ctx.fillRect(0, 0, 256, 256);

  // Deep current gradients
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(20, 62, 92, 0.45)');
  grad.addColorStop(0.5, 'rgba(66, 152, 198, 0.24)');
  grad.addColorStop(1, 'rgba(20, 62, 92, 0.45)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Shimmering caustic wave ribbons
  ctx.lineCap = 'round';
  for (let i = 0; i < 48; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 18 + rand() * 44;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(218, 246, 255, 0.34)' : 'rgba(148, 214, 240, 0.22)';
    ctx.lineWidth = 1.6 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, y);
    ctx.quadraticCurveTo(x, y + (rand() - 0.5) * 14, x + w * 0.5, y);
    ctx.stroke();
  }
  return finalizeColorTex(canvas, renderer, 2, 6);
}

export function createTrailTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(901);
  ctx.fillStyle = '#5e523a';
  ctx.fillRect(0, 0, 256, 256);
  // Grassy worn edges
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const edge = Math.abs(x - 128) / 128;
    if (rand() < edge * 0.85) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(66, 94, 48, 0.5)' : 'rgba(84, 108, 56, 0.42)';
      ctx.beginPath();
      ctx.ellipse(x, y, 4 + rand() * 10, 3 + rand() * 7, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 108, 72, 0.34)' : 'rgba(72, 58, 40, 0.32)';
      ctx.beginPath();
      ctx.arc(x, y, 2 + rand() * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Small pebbles & roots
  for (let i = 0; i < 140; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(165, 152, 130, 0.45)' : 'rgba(48, 38, 26, 0.45)';
    ctx.beginPath();
    ctx.ellipse(x, y, 1.5 + rand() * 3.5, 1 + rand() * 2.5, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeColorTex(canvas, renderer, 1, 1);
}

export function createBoardwalkTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(902);
  ctx.fillStyle = '#3b2c1e';
  ctx.fillRect(0, 0, 256, 256);
  const plankCount = 12;
  const plankH = 256 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const y = i * plankH;
    const tone = 82 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${tone + 18}, ${tone}, ${Math.floor(tone * 0.72)})`;
    ctx.fillRect(2, y + 2, 252, plankH - 3);
    // Grain streaks
    for (let g = 0; g < 6; g++) {
      ctx.fillStyle = g % 2 === 0 ? 'rgba(42, 28, 16, 0.24)' : 'rgba(155, 130, 96, 0.16)';
      ctx.fillRect(2, y + 3 + rand() * (plankH - 6), 252, 1.2 + rand() * 1.4);
    }
    // Slight moss near edges
    if (rand() > 0.45) {
      ctx.fillStyle = 'rgba(54, 86, 48, 0.34)';
      ctx.fillRect(rand() > 0.5 ? 2 : 226, y + 2, 28, plankH - 3);
    }
    // Iron nail heads
    ctx.fillStyle = 'rgba(34, 34, 36, 0.75)';
    ctx.beginPath();
    ctx.arc(20, y + plankH * 0.5, 2.2, 0, Math.PI * 2);
    ctx.arc(236, y + plankH * 0.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeColorTex(canvas, renderer, 1, 1);
}

export function createFlagstoneTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(903);
  ctx.fillStyle = '#4c4b47';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 4;
  const cols = 4;
  const cellW = 256 / cols;
  const cellH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cellW + off + 3;
      const y = r * cellH + 3;
      const w = cellW - 6;
      const h = cellH - 6;
      const v = 112 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v + 4}, ${v + 2}, ${v - 4})`;
      ctx.fillRect(x, y, w, h);
      // Subtle worn top bevel
      ctx.fillStyle = 'rgba(225, 222, 210, 0.14)';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = 'rgba(38, 36, 32, 0.18)';
      ctx.fillRect(x, y + h - 4, w, 4);
      // Weathering crack
      if (rand() > 0.65) {
        ctx.strokeStyle = 'rgba(42, 40, 36, 0.42)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x + rand() * w, y);
        ctx.lineTo(x + rand() * w, y + h);
        ctx.stroke();
      }
    }
  }
  return finalizeColorTex(canvas, renderer, 1, 1);
}

export function createSandTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(904);
  ctx.fillStyle = '#c8a66a';
  ctx.fillRect(0, 0, 256, 256);
  // Wind ripples
  for (let y = 0; y < 256; y += 16) {
    ctx.strokeStyle = 'rgba(176, 136, 76, 0.28)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + 6, 170, y - 6, 256, y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242, 218, 168, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y + 4);
    ctx.bezierCurveTo(85, y + 10, 170, y - 2, 256, y + 4);
    ctx.stroke();
  }
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(246, 228, 186, 0.35)' : 'rgba(148, 110, 56, 0.28)';
    ctx.fillRect(rand() * 256, rand() * 256, 1.5, 1.5);
  }
  return finalizeColorTex(canvas, renderer, 2, 2);
}

export function createSnowTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256);
  const rand = seededRand(905);
  ctx.fillStyle = '#d4e4f0';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 255, 255, 0.42)' : 'rgba(158, 186, 214, 0.28)';
    ctx.beginPath();
    ctx.ellipse(rand() * 256, rand() * 256, 8 + rand() * 22, 4 + rand() * 12, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle sparkle specks
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(rand() * 256, rand() * 256, 1.6, 1.6);
  }
  return finalizeColorTex(canvas, renderer, 2, 2);
}

/**
 * Horizontal soft alpha mask so dirt, trail, and stone road ribbons blend
 * smoothly into terrain shoulders with zero hard polygon cut edges.
 */
export function createRoadEdgeAlphaTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128);
  const grad = ctx.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0.0, 'rgb(0,0,0)');
  grad.addColorStop(0.07, 'rgb(20,20,20)');
  grad.addColorStop(0.18, 'rgb(230,230,230)');
  grad.addColorStop(0.24, 'rgb(255,255,255)');
  grad.addColorStop(0.76, 'rgb(255,255,255)');
  grad.addColorStop(0.82, 'rgb(230,230,230)');
  grad.addColorStop(0.93, 'rgb(20,20,20)');
  grad.addColorStop(1.0, 'rgb(0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

/**
 * Striped cloth texture for village market stalls.
 */
export function createAwningStripeTexture(
  renderer: THREE.WebGLRenderer,
  stripeA = '#b43e32',
  stripeB = '#f2e6cc'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128);
  const stripes = 8;
  const sw = 128 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.fillRect(i * sw, 0, sw + 0.5, 128);
  }
  // Subtle woven linen shading
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, 'rgba(255,255,255,0.12)');
  grad.addColorStop(0.85, 'rgba(0,0,0,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeColorTex(canvas, renderer, 1, 1);
}
