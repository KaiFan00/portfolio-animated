import * as THREE from 'three';
import { LAYOUT } from './data.js';

const MAX_PITCH = Math.PI / 2.6;

export function createControls({ camera, domElement, screenMeshes = [], interactives, onHover, onSelect, onLockChange }) {
  const targets = interactives || screenMeshes;
  const { start, radius, speed, sprint, spaces, blockers } = LAYOUT;
  const pos = { x: start.x, z: start.z };
  let yaw = start.yaw;
  let pitch = 0;
  let wheelBoost = 0;
  let touchForward = 0;
  let locked = false;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let hovered = null;
  const keys = new Set();

  const raycaster = new THREE.Raycaster();
  raycaster.far = 8;
  const center = new THREE.Vector2(0, 0);

  function canStand(x, z) {
    const insideSpace = spaces.some(
      (s) => x >= s.x0 + radius && x <= s.x1 - radius && z >= s.z0 + radius && z <= s.z1 - radius
    );
    if (!insideSpace) return false;
    for (const b of blockers) {
      if (x >= b.x0 - radius && x <= b.x1 + radius && z >= b.z0 - radius && z <= b.z1 + radius) {
        return false;
      }
    }
    return true;
  }

  function applyLook(dx, dy) {
    yaw -= dx * 0.0026;
    pitch -= dy * 0.0026;
    pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, pitch));
  }

  function syncCamera() {
    camera.position.set(pos.x, LAYOUT.eyeHeight, pos.z);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }
  syncCamera();

  function updateHover() {
    raycaster.setFromCamera(center, camera);
    const hit = raycaster.intersectObjects(targets, false)[0];
    const next = hit ? (hit.object.userData.exhibit || hit.object.userData.target) : null;
    if (next !== hovered) {
      hovered = next;
      onHover?.(hovered);
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
      keys.add(k);
    }
    if (e.key === 'Escape' && locked) document.exitPointerLock?.();
  });

  document.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());

  document.addEventListener('mousemove', (e) => {
    if (locked) applyLook(e.movementX, e.movementY);
    else if (dragging) {
      applyLook(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  document.addEventListener('mouseup', () => { dragging = false; });

  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === domElement;
    onLockChange?.(locked);
  });

  domElement.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      return;
    }
    if (e.button !== 0) return;
    if (hovered) {
      onSelect?.(hovered);
      if (locked) document.exitPointerLock?.();
      return;
    }
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    if (!locked) domElement.requestPointerLock?.();
  });

  domElement.addEventListener('touchmove', (e) => {
    if (!dragging || !e.touches[0]) return;
    const t = e.touches[0];
    applyLook(t.clientX - lastX, t.clientY - lastY);
    lastX = t.clientX;
    lastY = t.clientY;
    e.preventDefault();
  }, { passive: false });

  domElement.addEventListener('touchend', () => { dragging = false; });

  window.addEventListener('wheel', (e) => {
    // Scrolling down walks you forward down the corridor.
    wheelBoost = Math.max(-4, Math.min(8, wheelBoost + Math.sign(e.deltaY) * 0.9));
  }, { passive: true });

  function update(dt) {
    let forward = 0;
    let strafe = 0;
    if (keys.has('w') || keys.has('arrowup')) forward += 1;
    if (keys.has('s') || keys.has('arrowdown')) forward -= 1;
    if (keys.has('d') || keys.has('arrowright')) strafe += 1;
    if (keys.has('a') || keys.has('arrowleft')) strafe -= 1;
    forward += wheelBoost + touchForward;
    wheelBoost *= Math.pow(0.03, dt);
    if (Math.abs(wheelBoost) < 0.01) wheelBoost = 0;

    const len = Math.hypot(forward, strafe);
    if (len > 0) {
      const step = (keys.has('shift') ? sprint : speed) * dt * Math.min(len, 1);
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);
      const rx = Math.cos(yaw);
      const rz = -Math.sin(yaw);
      const dx = ((forward / len) * fx + (strafe / len) * rx) * step;
      const dz = ((forward / len) * fz + (strafe / len) * rz) * step;
      if (canStand(pos.x + dx, pos.z)) pos.x += dx;
      if (canStand(pos.x, pos.z + dz)) pos.z += dz;
    }

    syncCamera();
    updateHover();
  }

  return {
    update,
    position: pos,
    get yaw() { return yaw; },
    get locked() { return locked; },
    get hovered() { return hovered; },
    setTouchForward(v) { touchForward = v; },
    lookAt(x, z) { yaw = Math.atan2(-(x - pos.x), -(z - pos.z)); syncCamera(); },
  };
}
