import { EXHIBITS, LAYOUT } from './data.js';

export function createHud(controls, { onPlace } = {}) {
  const $ = (s) => document.querySelector(s);
  const place = $('#place');
  const target = $('#target');
  const crosshair = $('#crosshair');
  const panel = $('#panel');
  const map = $('#map');
  const ctx = map.getContext('2d');
  const W = map.width;
  const H = map.height;

  function toMap(x, z) {
    return [((x + 12) / 24) * W, ((z + 27) / 38) * H];
  }

  function open(ex) {
    $('#panel-no').textContent = `EXHIBIT ${ex.no} / 0${EXHIBITS.length}`;
    $('#panel-title').textContent = ex.title;
    $('#panel-subtitle').textContent = ex.subtitle;
    $('#panel-copy').textContent = ex.copy;
    const link = $('#panel-link');
    link.href = ex.link;
    panel.style.setProperty('--accent', ex.accent);
    panel.hidden = false;
    document.documentElement.dataset.panel = 'open';
    $('#panel-close').focus();
  }

  function close() {
    panel.hidden = true;
    delete document.documentElement.dataset.panel;
  }

  $('#panel-close').addEventListener('click', close);
  panel.addEventListener('click', (e) => { if (e.target === panel) close(); });

  const fwd = $('#touch-forward');
  const back = $('#touch-back');
  const bindHold = (el, val) => {
    el.addEventListener('pointerdown', (e) => { controls.setTouchForward(val); el.setPointerCapture(e.pointerId); });
    const stop = () => controls.setTouchForward(0);
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);
    el.addEventListener('lostpointercapture', stop);
  };
  bindHold(fwd, 1);
  bindHold(back, -1);

  function drawMap() {
    const p = controls.position;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(10,11,15,0.85)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#252936';
    ctx.strokeStyle = '#4a5068';
    ctx.lineWidth = 1;
    for (const s of LAYOUT.spaces) {
      const [x, y] = toMap(s.x0, s.z0);
      const [x2, y2] = toMap(s.x1, s.z1);
      ctx.fillRect(x, y, x2 - x, y2 - y);
      ctx.strokeRect(x + 0.5, y + 0.5, x2 - x - 1, y2 - y - 1);
    }

    ctx.fillStyle = '#ff9c2b';
    for (const ex of EXHIBITS) {
      const [x, y] = toMap(ex.pos[0], ex.pos[2]);
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
    const [ax, ay] = toMap(-6, -4);
    ctx.fillStyle = '#7ee8fa';
    ctx.fillRect(ax - 2, ay - 2, 4, 4);

    const [px, py] = toMap(p.x, p.z);
    const a = -controls.yaw - Math.PI / 2;
    ctx.strokeStyle = '#7ee8fa';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9);
    ctx.stroke();
    ctx.fillStyle = '#f2f0e9';
    ctx.fillRect(px - 2, py - 2, 4, 4);
  }

  let lastPlaceId = null;

  function update() {
    const p = controls.position;
    // Where walkable rectangles overlap at doorways, prefer the more specific room.
    const space = LAYOUT.spaces
      .filter((s) => p.x >= s.x0 && p.x <= s.x1 && p.z >= s.z0 && p.z <= s.z1)
      .sort((a, b) => (a.x1 - a.x0) * (a.z1 - a.z0) - (b.x1 - b.x0) * (b.z1 - b.z0))[0];
    place.textContent = space ? space.name : 'THE FACILITY';
    if (space && space.id !== lastPlaceId) {
      const prev = lastPlaceId;
      lastPlaceId = space.id;
      if (prev) onPlace?.(space);
    }
    const hov = controls.hovered;
    target.textContent = hov
      ? (hov.isArtifact ? '◆ / ARTIFACT — CLICK TO INSPECT' : `${hov.no} / ${hov.title}`)
      : '';
    crosshair.classList.toggle('is-hot', Boolean(hov));
    drawMap();
  }

  return { open, close, update, isOpen: () => !panel.hidden };
}
