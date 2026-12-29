// Tiny achievement toasts. Persisted unlocks keep them one-per-visitor.
const KEY = 'kf-animated-achievements';

function load() {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); }
  catch { return new Set(); }
}

export function createAchievements(container) {
  const unlocked = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify([...unlocked])); } catch {}
  }

  function toast(title, desc) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="toast-kicker">ACHIEVEMENT</span><strong></strong><em></em>`;
    el.querySelector('strong').textContent = title;
    el.querySelector('em').textContent = desc;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => {
      el.classList.remove('is-in');
      setTimeout(() => el.remove(), 350);
    }, 4500);
  }

  function unlock(id, title, desc) {
    if (unlocked.has(id)) return false;
    unlocked.add(id);
    save();
    toast(title, desc);
    return true;
  }

  return {
    unlock,
    has: (id) => unlocked.has(id),
    count: () => unlocked.size,
    reset() { unlocked.clear(); save(); },
  };
}
