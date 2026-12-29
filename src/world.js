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
  for (const s of LAYOUT.spaces) {
    const w = s.x1 - s.x0;
    const d = s.z1 - s.z0;
    const tex = makeTileTexture('#272a35', '#3d4254', s.id === 'hall' ? 31 : 13);
    tex.repeat.set(w / 1.5, d / 1.5);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshLambertMaterial({ map: tex })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((s.x0 + s.x1) / 2, 0, (s.z0 + s.z1) / 2);
    scene.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilingMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set((s.x0 + s.x1) / 2, CEILING, (s.z0 + s.z1) / 2);
    scene.add(ceil);
  }

  // --- Walls ------------------------------------------------------------
  function addWall(x0, x1, z0, z1, h = CEILING) {
    const w = x1 - x0;
    const d = z1 - z0;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    mesh.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    scene.add(mesh);
    return mesh;
  }

  addWall(-3 - WALL_T, -3, -12, 10);
  addWall(3, 3 + WALL_T, -12, 10);
  addWall(-3 - WALL_T, 3 + WALL_T, 10, 10 + WALL_T);
  addWall(-9 - WALL_T, -3, -12 - WALL_T, -12);
  addWall(3, 9 + WALL_T, -12 - WALL_T, -12);
  addWall(-9 - WALL_T, -9, -26, -12);
  addWall(9, 9 + WALL_T, -26, -12);
  addWall(-9 - WALL_T, 9 + WALL_T, -26 - WALL_T, -26);

  // Low orange trim running along the corridor walls
  for (const x of [-2.99, 2.99]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 22), trimMat);
    strip.position.set(x, 0.18, -1);
    scene.add(strip);
  }

  // Floor guide line down the corridor
  const guide = new THREE.Mesh(
    new THREE.PlaneGeometry(0.08, 18),
    new THREE.MeshBasicMaterial({ color: '#ff9c2b', transparent: true, opacity: 0.45 })
  );
  guide.rotation.x = -Math.PI / 2;
  guide.position.set(0, 0.01, 0);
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

    const frame = new THREE.Mesh(frameGeo, frameMat);
    group.add(frame);

    const screen = new THREE.Mesh(
      screenGeo,
      new THREE.MeshBasicMaterial({ map: makeScreenTexture(ex) })
    );
    screen.position.z = 0.05;
    screen.userData.exhibit = ex;
    group.add(screen);
    screenMeshes.push(screen);

    const bar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: ex.accent }));
    bar.position.set(0, -0.83, 0.055);
    group.add(bar);

    scene.add(group);
  }

  // --- Name sign above the far wall -------------------------------------
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 0.86),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('LIAW KAI FAN') })
  );
  sign.position.set(0, 2.95, -25.93);
  scene.add(sign);

  // --- Props & lights ---------------------------------------------------
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 1.4), darkMat);
  table.position.set(0, 0.425, -18.9);
  scene.add(table);
  const tableTrim = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.04, 1.44), trimMat);
  tableTrim.position.set(0, 0.86, -18.9);
  scene.add(tableTrim);

  scene.add(new THREE.AmbientLight('#5a627d', 1.35));

  const lamps = [
    { x: 0, z: 6, color: '#ffb066', intensity: 16, dist: 12 },
    { x: 0, z: -2, color: '#ffb066', intensity: 16, dist: 12 },
    { x: 0, z: -10, color: '#ffb066', intensity: 16, dist: 12 },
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

  return { scene, camera, renderer, screenMeshes, resize };
}
