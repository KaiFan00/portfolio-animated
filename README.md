# portfolio-animated

An interactive, walkable 3D portfolio — a small world you explore instead of a plain page.

This repo is the experimental sibling of [`portfolio`](https://github.com/KaiFan00/portfolio). The original stays a fast, dependency-free static site; this one is where we build the game-like experience inspired by [koigeorgi.com](https://koigeorgi.com/).

## What we're aiming for

The 3D world is the **navigation layer**. The content is still ordinary web content embedded inside it:

- A first-person building you walk through (scroll / `↓` / WASD + mouse look).
- Projects displayed on screens mounted in the walls; clicking one opens the real project page.
- Several rooms (e.g. Work, Experiments, About) connected without a page load.
- Ambient sound, an on-screen HUD (map, labels, hints), and small details that make it feel alive.

## Reference: how koigeorgi.com is built

From inspecting the live source:

- **Three.js** is the only real dependency (vendored locally, loaded with an import map).
- A **hand-written first-person controller** handles walking, collision, and camera — not a heavy engine.
- The building is assembled in code from **simple boxes/planes** with a stylized retro/PS1 look (low-poly, nearest-neighbor textures, flat colors).
- **Web Audio** provides ambience and interaction sounds.
- A **Canvas 2D HUD** sits over the WebGL canvas; readable panels are plain DOM/CSS.
- It **degrades gracefully**: a plain listing when WebGL is unavailable, plus a watchdog that redirects if the 3D never starts.

Takeaway: this is closer to building a small game than adding an animation. We'll grow it in stages.

## Roadmap

1. **Scene** — Three.js scene, camera, renderer, floor + walls, retro texture style, render/resize loop.
2. **Movement** — first-person camera with WASD + mouse look and scroll/`↓` to walk; simple collision and room bounds.
3. **Content in the world** — project screens as textured planes; raycast click → DOM overlay → real project page.
4. **World layout** — a few connected corridors/rooms with seamless room transitions.
5. **Feel** — ambient sound, HUD (minimap, location label, hints, clock), menu on `Esc`.
6. **Polish** — rotatable object viewer, easter eggs, dynamic tab title.
7. **Robustness** — WebGL detection + plain fallback, performance, keyboard accessibility, reduced motion.

## Local development

Open decisions (to settle before the first build):

- **Tooling:** Vite + npm Three.js (recommended for maintainability) vs. dependency-free vendored files like the original portfolio.
- **Entry point:** 3D as the landing page with a "skip to plain portfolio" link, vs. a separate `/world` page alongside a normal homepage.
- **Deployment:** GitHub Pages via GitHub Actions, same pattern as the original repo (Settings → Pages source must be **GitHub Actions**).

Until tooling is chosen, a dependency-free preview can be served with:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Relationship to the other repo

| Repo | Role |
| --- | --- |
| [`KaiFan00/portfolio`](https://github.com/KaiFan00/portfolio) | Plain, fast, dependency-free static portfolio (live site) |
| `KaiFan00/portfolio-animated` | Interactive 3D/walkable experiment (this repo) |
