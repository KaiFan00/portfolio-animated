import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function pixelTexture(c, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

// Deterministic pseudo-random so the surfaces look the same every visit.
function rand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function makeTileTexture(base, fleck, seed = 1) {
  const c = canvas(64, 64);
  const g = c.getContext('2d');
  const r = rand(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 4) {
    for (let x = 0; x < 64; x += 4) {
      const v = r();
      if (v > 0.82) {
        g.fillStyle = fleck;
        g.globalAlpha = 0.18 + (v - 0.82) * 1.4;
        g.fillRect(x, y, 4, 4);
      }
    }
  }
  g.globalAlpha = 0.12;
  g.fillStyle = '#000';
  g.fillRect(0, 0, 64, 64);
  return pixelTexture(c);
}

function drawGlyph(g, kind, cx, cy, color) {
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 3;
  g.globalAlpha = 0.9;
  switch (kind) {
    case 'grid':
      for (let y = -28; y < 28; y += 14) {
        for (let x = -28; x < 28; x += 14) {
          g.fillRect(x, y, 10, 10);
        }
      }
      break;
    case 'steps':
      for (let i = 0; i < 4; i++) {
        g.fillRect(-44 + i * 22, 24 - i * 14, 18, 10 + i * 14);
      }
      break;
    case 'bars':
      [-36, -18, 0, 18, 36].forEach((x, i) => {
        const h = 14 + ((i * 17) % 44);
        g.fillRect(x, 28 - h, 12, h);
      });
      break;
    case 'rings':
      [14, 26, 38].forEach((r, i) => {
        g.globalAlpha = 0.9 - i * 0.22;
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.stroke();
      });
      break;
    case 'signal':
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = 1 - i * 0.3;
        g.beginPath();
        g.arc(-26, 26, 12 + i * 14, -Math.PI / 2, 0);
        g.stroke();
      }
      g.fillRect(-30, 22, 10, 10);
      break;
    case 'archive':
      for (let i = 0; i < 3; i++) {
        const y = -30 + i * 22;
        g.strokeRect(-36, y, 72, 18);
        g.fillRect(-32, y + 6, 12 + i * 8, 6);
      }
      break;
    case 'door':
      g.strokeRect(-24, -34, 48, 68);
      g.fillRect(10, 0, 5, 5);
      g.beginPath();
      g.moveTo(-12, 34);
      g.lineTo(-12, -14);
      g.lineTo(12, -26);
      g.lineTo(12, 34);
      g.stroke();
      break;
    default:
      g.strokeRect(-30, -30, 60, 60);
  }
  g.restore();
}

export function makeScreenTexture(exhibit) {
  const W = 320;
  const H = 200;
  const c = canvas(W, H);
  const g = c.getContext('2d');

  g.fillStyle = '#0d0e12';
  g.fillRect(0, 0, W, H);

  // Faint grid
  g.strokeStyle = '#1c1e27';
  g.lineWidth = 1;
  for (let x = 0; x < W; x += 20) {
    g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke();
  }
  for (let y = 0; y < H; y += 20) {
    g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke();
  }

  // Header
  g.fillStyle = exhibit.accent;
  g.fillRect(0, 0, W, 3);
  g.font = 'bold 10px monospace';
  g.fillText(`EXHIBIT ${exhibit.no}`, 12, 18);
  g.fillStyle = '#6d7282';
  g.textAlign = 'right';
  g.fillText('KF / 2026', W - 12, 18);
  g.textAlign = 'left';

  // Glyph
  drawGlyph(g, exhibit.glyph, 252, 82, exhibit.accent);

  // Title + subtitle
  g.fillStyle = '#f2f0e9';
  g.font = 'bold 34px monospace';
  g.fillText(exhibit.title, 12, 132);
  g.fillStyle = exhibit.accent;
  g.font = 'bold 10px monospace';
  g.fillText(exhibit.subtitle, 12, 154, 210);
  g.fillStyle = '#6d7282';
  g.font = '9px monospace';
  g.fillText('CLICK TO INSPECT >', 12, 184);

  // Scanlines
  g.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);

  return pixelTexture(c);
}

export function makeSignTexture(text, accent = '#ff9c2b') {
  const W = 512;
  const H = 96;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#14151b';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#f2f0e9';
  g.font = 'bold 34px monospace';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, W / 2, H / 2 + 2, W - 32);
  return pixelTexture(c);
}
