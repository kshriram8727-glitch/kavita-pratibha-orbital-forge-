import * as THREE from 'three';

function pseudoNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

export function createPlanetSurfaceTexture(
  palette: [string, string, string, string],
  seed: number,
  maxAnisotropy: number,
  bands = 10,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, palette[0]);
  grad.addColorStop(0.32, palette[1]);
  grad.addColorStop(0.65, palette[2]);
  grad.addColorStop(1, palette[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Atmospheric horizontal bands / tectonic strata
  for (let i = 0; i < bands; i++) {
    const y = (i / bands) * canvas.height;
    const h = 10 + pseudoNoise(i, seed, 1) * 24;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(5,8,20,0.16)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= canvas.width; x += 32) {
      const wave = Math.sin((x / canvas.width) * Math.PI * 2 + i * 1.4 + seed) * 6;
      ctx.lineTo(x, y + wave);
    }
    ctx.lineTo(canvas.width, y + h);
    ctx.lineTo(0, y + h);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle surface craters / storm eddies
  for (let i = 0; i < 42; i++) {
    const cx = pseudoNoise(i, 2, seed) * canvas.width;
    const cy = 24 + pseudoNoise(i, 5, seed) * (canvas.height - 48);
    const rx = 8 + pseudoNoise(i, 9, seed) * 26;
    const ry = rx * (0.35 + pseudoNoise(i, 12, seed) * 0.3);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(245, 158, 11, 0.09)' : 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPlanetaryRingTexture(
  innerColor: string,
  midColor: string,
  outerColor: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0.0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.14, innerColor);
  grad.addColorStop(0.36, midColor);
  grad.addColorStop(0.45, 'rgba(0,0,0,0.06)'); // Cassini-style division
  grad.addColorStop(0.55, midColor);
  grad.addColorStop(0.82, outerColor);
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine concentric dust ringlets
  for (let x = 30; x < canvas.width - 20; x += 4) {
    const alpha = pseudoNoise(x, 7, 3) * 0.22;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 1.5, canvas.height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
