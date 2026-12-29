import * as THREE from 'three';

// Small standalone viewer for the archive artifact: drag to rotate, scroll to zoom.
export function createArtifactViewer(rootEl, canvasEl) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1.6, 0.1, 50);
  camera.position.set(0, 0.4, 4.2);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight('#8aa0c8', 1.2));
  const key = new THREE.PointLight('#7ee8fa', 30, 20, 2);
  key.position.set(3, 3, 4);
  scene.add(key);

  const group = new THREE.Group();
  const solid = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: '#14202c', roughness: 0.55, metalness: 0.25, flatShading: true })
  );
  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.02, 0),
    new THREE.MeshBasicMaterial({ color: '#7ee8fa', wireframe: true })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.025, 8, 64),
    new THREE.MeshBasicMaterial({ color: '#ff9c2b' })
  );
  ring.rotation.x = Math.PI / 2.4;
  group.add(solid, wire, ring);
  scene.add(group);

  let open = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let idle = 0;
  const rot = { x: 0.35, y: 0.6 };

  function resize() {
    const w = canvasEl.clientWidth || 560;
    const h = canvasEl.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  canvasEl.addEventListener('pointerdown', (e) => {
    dragging = true;
    idle = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvasEl.setPointerCapture(e.pointerId);
  });
  canvasEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    rot.y += (e.clientX - lastX) * 0.01;
    rot.x += (e.clientY - lastY) * 0.01;
    rot.x = Math.max(-1.4, Math.min(1.4, rot.x));
    lastX = e.clientX;
    lastY = e.clientY;
  });
  const stop = () => { dragging = false; };
  canvasEl.addEventListener('pointerup', stop);
  canvasEl.addEventListener('pointercancel', stop);
  canvasEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    camera.position.z = Math.max(2.4, Math.min(7, camera.position.z + Math.sign(e.deltaY) * 0.35));
    camera.lookAt(0, 0, 0);
  }, { passive: false });

  function show() {
    open = true;
    rootEl.hidden = false;
    document.documentElement.dataset.viewer = 'open';
    resize();
    document.querySelector('#viewer-close').focus();
  }
  function hide() {
    open = false;
    rootEl.hidden = true;
    delete document.documentElement.dataset.viewer;
  }

  document.querySelector('#viewer-close').addEventListener('click', hide);
  rootEl.addEventListener('click', (e) => { if (e.target === rootEl) hide(); });

  function update(dt) {
    if (!open) return;
    idle += dt;
    if (!dragging && idle > 1.5) rot.y += dt * 0.5;
    group.rotation.set(rot.x, rot.y, 0);
    ring.rotation.z += dt * 0.4;
    renderer.render(scene, camera);
  }

  return { show, hide, update, get isOpen() { return open; } };
}
