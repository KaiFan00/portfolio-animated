import * as THREE from 'three';
import { EXHIBITS, LAYOUT } from './data.js';
import { makeSignTexture, makeScreenTexture, makeTileTexture } from './textures.js';

const CEILING = 3.6;
const WALL_T = 0.2;

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0c10');
  scene.fog = new THREE.FogExp2('#0b0c10', 0.035);

  const camera = new THREE.PerspectiveCamera(72, 1, 0.08, 70);
  camera.rotation.order = 'YXZ';

  // --- Shared materials -------------------------------------------------
  const wallTex = makeTileTexture('#22242e', '#3a3d4d', 7);
  wallTex.repeat.set(3, 1);
  const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
  const trimMat = new THREE.MeshBasicMaterial({ color: '#ff9c2b' });
  const darkMat = new THREE.MeshLambertMaterial({ color: '#15171e' });
  const frameMat = new THREE.MeshLambertMaterial({ color: '#0e1015' });
  const ceilingMat = new THREE.MeshLambertMaterial({ color: '#171922' });

  // --- Floors & ceilings ------------------------------------------------
  const floorRects = [
    { x0: -3, x1: 3, z0: -14, z1: 10, seed: 13 },    // corridor
    { x0: -11, x1: -3, z0: -8, z1: 0, seed: 41 },    // archive
    { x0: 3, x1: 11, z0: -10, z1: -2, seed: 53 },    // lab
    { x0: -9, x1: 9, z0: -26, z1: -12, seed: 31 },   // hall
  ];
  floorRects.forEach((s, i) => {
    const w = s.x1 - s.x0;
    const d = s.z1 - s.z0;
    const tex = makeTileTexture('#272a35', '#3d4254', s.seed);
    tex.repeat.set(w / 1.5, d / 1.5);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshLambertMaterial({ map: tex })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((s.x0 + s.x1) / 2, i * 0.001, (s.z0 + s.z1) / 2);
    scene.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilingMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set((s.x0 + s.x1) / 2, CEILING - i * 0.001, (s.z0 + s.z1) / 2);
    scene.add(ceil);
  });

  // --- Walls ------------------------------------------------------------
  function addWall(x0, x1, z0, z1, h = CEILING) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), wallMat);
    mesh.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    scene.add(mesh);
    return mesh;
  }

  // Corridor (doorways cut into the left and right walls)
  addWall(-3 - WALL_T, -3, -14, -6);
  addWall(-3 - WALL_T, -3, -2, 10);
  addWall(3, 3 + WALL_T, -14, -8);
  addWall(3, 3 + WALL_T, -4, 10);
  addWall(-3 - WALL_T, 3 + WALL_T, 10, 10 + WALL_T);

  // Archive (west wing)
  addWall(-11 - WALL_T, -11, -8, 0);
  addWall(-11, -3, -8 - WALL_T, -8);
  addWall(-11, -3, 0, 0 + WALL_T);

  // Lab (east wing)
  addWall(11, 11 + WALL_T, -10, -2);
  addWall(3, 11, -10 - WALL_T, -10);
  addWall(3, 11, -2, -2 + WALL_T);

  // Main hall
  addWall(-9 - WALL_T, -3, -12 - WALL_T, -12);
  addWall(3, 9 + WALL_T, -12 - WALL_T, -12);
  addWall(-9 - WALL_T, -9, -26, -12);
  addWall(9, 9 + WALL_T, -26, -12);
  addWall(-9 - WALL_T, 9 + WALL_T, -26 - WALL_T, -26);

  // --- Door frames & signage --------------------------------------------
  function addDoorway(axis, at, from, to, color, label) {
    const jamb = 0.12;
    const depth = 0.26;
    if (axis === 'x') {
      // Opening along z at constant x
      for (const z of [from, to]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(depth, CEILING, jamb), trimMat);
        m.position.set(at, CEILING / 2, z);
        m.material = new THREE.MeshBasicMaterial({ color });
        scene.add(m);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(depth, 0.1, to - from), new THREE.MeshBasicMaterial({ color }));
      lintel.position.set(at, 3.15, (from + to) / 2);
      scene.add(lintel);
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.36),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, color) })
      );
      sign.position.set(at + (at < 0 ? 0.02 : -0.02), 2.85, (from + to) / 2);
      sign.rotation.y = at < 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(sign);
    } else {
      // Opening along x at constant z
      for (const x of [from, to]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(jamb, CEILING, depth), new THREE.MeshBasicMaterial({ color }));
        m.position.set(x, CEILING / 2, at);
        scene.add(m);
      }
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(to - from, 0.1, depth), new THREE.MeshBasicMaterial({ color }));
      lintel.position.set((from + to) / 2, 3.15, at);
      scene.add(lintel);
      const sign = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 0.45),
        new THREE.MeshBasicMaterial({ map: makeSignTexture(label, color) })
      );
      sign.position.set((from + to) / 2, 2.85, at + 0.02);
      scene.add(sign);
    }
  }

  addDoorway('x', -3, -6, -2, '#7ee8fa', 'ARCHIVE');
  addDoorway('x', 3, -8, -4, '#ff6f91', 'LAB');
  addDoorway('z', -12, -3, 3, '#ff9c2b', 'MAIN HALL');

  // Room placards
  function addPlacard(text, color, pos, rotY, w = 2.6) {
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(w, w * 96 / 512),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(text, color) })
    );
    sign.position.set(...pos);
    sign.rotation.y = rotY;
    scene.add(sign);
  }
  addPlacard('ROOM 02 / ARCHIVE', '#7ee8fa', [-7, 2.95, -7.94], 0);
  addPlacard('ROOM 03 / LAB', '#ff6f91', [7, 2.95, -9.94], 0);
  addPlacard('LIAW KAI FAN', '#ff9c2b', [0, 2.95, -25.93], 0, 4.6);

  // Corridor floor trim and guide line
  for (const x of [-2.99, 2.99]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 22), trimMat);
    strip.position.set(x, 0.18, -1);
    scene.add(strip);
  }
  const guide = new THREE.Mesh(
    new THREE.PlaneGeometry(0.08, 18),
    new THREE.MeshBasicMaterial({ color: '#ff9c2b', transparent: true, opacity: 0.45 })
  );
  guide.rotation.x = -Math.PI / 2;
  guide.position.set(0, 0.012, 0);
  scene.add(guide);

  // --- Exhibit screens --------------------------------------------------
  const screenMeshes = [];
  const frameGeo = new THREE.BoxGeometry(2.58, 1.68, 0.09);
  const screenGeo = new THREE.PlaneGeometry(2.4, 1.5);
  const barGeo = new THREE.BoxGeometry(2.4, 0.035, 0.02);

  for (const ex of EXHIBITS) {
    const group = new THREE.Group();
    group.position.set(ex.pos[0], ex.pos[1], ex.pos[2]);
    group.rotation.y = ex.rotY;

    group.add(new THREE.Mesh(frameGeo, frameMat));
    const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: makeScreenTexture(ex) }));
    screen.position.z = 0.05;
    screen.userData.exhibit = ex;
    group.add(screen);
    screenMeshes.push(screen);

    const bar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: ex.accent }));
    bar.position.set(0, -0.83, 0.055);
    group.add(bar);
    scene.add(group);
  }

  // --- Props ------------------------------------------------------------
  // Archive shelving unit
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 6.8), darkMat);
  shelf.position.set(-10.2, 1.1, -4);
  scene.add(shelf);
  for (let i = 0; i < 3; i++) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 6.84), new THREE.MeshBasicMaterial({ color: '#7ee8fa' }));
    edge.position.set(-10.2, 0.5 + i * 0.7, -4);
    scene.add(edge);
  }
  // Archive filing cabinets
  for (const x of [-8.5, -6.7]) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.55), darkMat);
    cab.position.set(x, 0.6, -0.35);
    scene.add(cab);
    for (let i = 0; i < 3; i++) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: '#ffd166' }));
      handle.position.set(x, 0.3 + i * 0.35, -0.08);
      scene.add(handle);
    }
  }
  // Archive pedestal with a slowly rotating artifact
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.0, 0.8), darkMat);
  pedestal.position.set(-6, 0.5, -4);
  scene.add(pedestal);
  const artifact = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.32, 0),
    new THREE.MeshBasicMaterial({ color: '#7ee8fa', wireframe: true })
  );
  artifact.position.set(-6, 1.42, -4);
  artifact.userData.target = { isArtifact: true, title: 'ARTIFACT', no: '◆' };
  scene.add(artifact);

  // Lab server rack
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.6, 6.8), darkMat);
  rack.position.set(10.2, 1.3, -6);
  scene.add(rack);
  for (let z = -9; z <= -3; z += 0.75) {
    for (let y = 0.5; y <= 2.2; y += 0.55) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#ff6f91' }));
      led.position.set(9.79, y, z);
      scene.add(led);
    }
  }
  // Lab console desk + monitor
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.4), darkMat);
  desk.position.set(6.4, 0.45, -6.5);
  scene.add(desk);
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.04, 1.44), new THREE.MeshBasicMaterial({ color: '#ff6f91' }));
  deskTrim.position.set(6.4, 0.91, -6.5);
  scene.add(deskTrim);
  const monitor = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshBasicMaterial({ color: '#1b2a38' }));
  monitor.position.set(6.4, 1.45, -6.8);
  monitor.rotation.x = -0.18;
  scene.add(monitor);
  const monitorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.64), new THREE.MeshBasicMaterial({ color: '#7ee8fa' }));
  monitorGlow.position.set(6.4, 1.45, -6.79);
  monitorGlow.rotation.x = -0.18;
  scene.add(monitorGlow);

  // Hall central table
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 1.4), darkMat);
  table.position.set(0, 0.425, -18.9);
  scene.add(table);
  const tableTrim = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.04, 1.44), trimMat);
  tableTrim.position.set(0, 0.86, -18.9);
  scene.add(tableTrim);

  // --- Lights -----------------------------------------------------------
  scene.add(new THREE.AmbientLight('#5a627d', 1.35));

  const lamps = [
    { x: 0, z: 6, color: '#ffb066', intensity: 16, dist: 12 },
    { x: 0, z: -2, color: '#ffb066', intensity: 16, dist: 12 },
    { x: 0, z: -10, color: '#ffb066', intensity: 16, dist: 12 },
    { x: -7, z: -2, color: '#7ee8fa', intensity: 16, dist: 10 },
    { x: -7, z: -6, color: '#7ee8fa', intensity: 16, dist: 10 },
    { x: 7, z: -4, color: '#ff6f91', intensity: 16, dist: 10 },
    { x: 7, z: -8, color: '#ffb066', intensity: 16, dist: 10 },
    { x: 0, z: -15, color: '#7ee8fa', intensity: 18, dist: 12 },
    { x: -5, z: -18, color: '#7ee8fa', intensity: 24, dist: 16 },
    { x: 5, z: -21, color: '#ff9c2b', intensity: 24, dist: 16 },
  ];
  for (const l of lamps) {
    const light = new THREE.PointLight(l.color, l.intensity, l.dist, 2);
    light.position.set(l.x, 3.15, l.z);
    scene.add(light);
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.04, 0.35),
      new THREE.MeshBasicMaterial({ color: l.color })
    );
    panel.position.set(l.x, CEILING - 0.03, l.z);
    scene.add(panel);
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();

  function update(dt) {
    artifact.rotation.y += dt * 0.7;
    artifact.rotation.x += dt * 0.3;
  }

  return { scene, camera, renderer, screenMeshes, interactives: [...screenMeshes, artifact], resize, update };
}
