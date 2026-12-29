import { EXHIBITS } from './data.js';
import { createHud } from './hud.js';
import { createAudio } from './audio.js';
import { createAchievements } from './achievements.js';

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
    const [{ createWorld }, { createControls }, { createArtifactViewer }] = await Promise.all([
      import('./world.js'),
      import('./controls.js'),
      import('./viewer.js'),
    ]);
    const canvas = document.querySelector('#gl');
    const world = createWorld(canvas);
    const audio = createAudio(document.querySelector('#audio'));
    const achievements = createAchievements(document.querySelector('#toasts'));
    const viewer = createArtifactViewer(document.querySelector('#viewer'), document.querySelector('#viewer-gl'));
    let hud;

    const visitedRooms = new Set(['corridor']);
    const openedExhibits = new Set();

    function openExhibit(ex) {
      audio.blip(680);
      hud.open(ex);
      openedExhibits.add(ex.id);
      if (openedExhibits.size === 1) achievements.unlock('first-exhibit', 'FIRST EXHIBIT', `${ex.title} inspected. Eight more are waiting in the facility.`);
      if (openedExhibits.size === 3) achievements.unlock('three-exhibits', 'GETTING CURIOUS', 'Three exhibits inspected.');
      if (openedExhibits.size === EXHIBITS.length) achievements.unlock('all-exhibits', 'COMPLETE COLLECTION', 'Every exhibit in the facility inspected.');
    }

    function openArtifact() {
      audio.blip(760);
      viewer.show();
      achievements.unlock('artifact', 'ARTIFACT RECOVERED', 'You found the object on the archive pedestal. Drag to turn it.');
    }

    const controls = createControls({
      camera: world.camera,
      domElement: canvas,
      interactives: world.interactives,
      onHover: (ex) => { if (ex) audio.blip(420); },
      onSelect: (ex) => { if (ex.isArtifact) openArtifact(); else openExhibit(ex); },
      onLockChange: (locked) => { root.dataset.locked = String(locked); },
    });
    hud = createHud(controls, {
      onPlace: (space) => {
        if (space.id === 'corridor') return;
        const first = !visitedRooms.has(space.id);
        visitedRooms.add(space.id);
        if (first) {
          achievements.unlock(`room-${space.id}`, space.name.toUpperCase(), 'New room discovered.');
          if (space.id === 'hall') achievements.unlock('hall', 'THE HALL REACHED', 'You made it to the main hall.');
          if (visitedRooms.size === 4) achievements.unlock('all-rooms', 'FACILITY TOUR COMPLETE', 'All four rooms visited: corridor, archive, lab and hall.');
        }
      },
    });

    window.addEventListener('resize', () => world.resize());
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const n = Number(e.key);
      if (viewer.isOpen && e.key === 'Escape') {
        e.preventDefault();
        viewer.hide();
      } else if (n >= 1 && n <= EXHIBITS.length) {
        openExhibit(EXHIBITS[n - 1]);
        if (document.pointerLockElement) document.exitPointerLock();
      } else if (e.key === 'Escape' && hud.isOpen()) {
        hud.close();
      } else if (hud.isOpen() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const i = EXHIBITS.findIndex((x) => document.querySelector('#panel-title').textContent === x.title);
        const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + EXHIBITS.length) % EXHIBITS.length;
        audio.blip(600);
        openExhibit(EXHIBITS[next]);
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
        if (!hud.isOpen() && !viewer.isOpen) controls.update(dt);
        world.update(dt);
        viewer.update(dt);
        hud.update();
        world.renderer.render(world.scene, world.camera);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    root.dataset.mode = 'game';
    window.__pos = controls.position;
    window.__controls = controls;
    window.__viewer = viewer;
    window.__achievements = achievements;
    window.dispatchEvent(new Event('world:ready'));
  } catch (err) {
    console.error('[portfolio-animated] 3D failed to start:', err);
    showFallback();
  }
}

boot();
