import { EXHIBITS } from './data.js';
import { createHud } from './hud.js';
import { createAudio } from './audio.js';

const root = document.documentElement;
const TITLE = 'LIAW KAI FAN — Interactive Portfolio';

// Build the plain, accessible content list (used as the fallback too).
const list = document.querySelector('#fallback-list');
list.innerHTML = EXHIBITS.map(
  (ex) => `<li><a href="${ex.link}"><span>${ex.no}</span><strong>${ex.title}</strong><em>${ex.subtitle}</em></a></li>`
).join('');

function showFallback() {
  root.dataset.mode = 'plain';
  document.querySelector('#fallback').hidden = false;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

async function boot() {
  if (new URLSearchParams(location.search).has('plain') || !hasWebGL()) {
    showFallback();
    return;
  }

  try {
    const [{ createWorld }, { createControls }] = await Promise.all([
      import('./world.js'),
      import('./controls.js'),
    ]);
    const canvas = document.querySelector('#gl');
    const world = createWorld(canvas);
    const audio = createAudio(document.querySelector('#audio'));
    let hud;

    const controls = createControls({
      camera: world.camera,
      domElement: canvas,
      screenMeshes: world.screenMeshes,
      onHover: (ex) => { if (ex) audio.blip(420); },
      onSelect: (ex) => { audio.blip(680); hud.open(ex); },
      onLockChange: (locked) => { root.dataset.locked = String(locked); },
    });
    hud = createHud(controls);

    window.addEventListener('resize', () => world.resize());
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= EXHIBITS.length) {
        audio.blip(680);
        hud.open(EXHIBITS[n - 1]);
        if (document.pointerLockElement) document.exitPointerLock();
      } else if (e.key === 'Escape' && hud.isOpen()) {
        hud.close();
      } else if (hud.isOpen() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const i = EXHIBITS.findIndex((x) => document.querySelector('#panel-title').textContent === x.title);
        const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + EXHIBITS.length) % EXHIBITS.length;
        audio.blip(600);
        hud.open(EXHIBITS[next]);
      }
    });

    document.addEventListener('visibilitychange', () => {
      document.title = document.hidden ? 'The facility will wait' : TITLE;
    });

    let last = performance.now();
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!document.hidden) {
        controls.update(dt);
        world.update(dt);
        hud.update();
        world.renderer.render(world.scene, world.camera);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    root.dataset.mode = 'game';
    window.__pos = controls.position;
    window.dispatchEvent(new Event('world:ready'));
  } catch (err) {
    console.error('[portfolio-animated] 3D failed to start:', err);
    showFallback();
  }
}

boot();
