# portfolio-animated

An interactive, walkable 3D portfolio — a small building you explore instead of a plain page.

This repo is the experimental sibling of [`KaiFan00/portfolio`](https://github.com/KaiFan00/portfolio). The original stays a fast, dependency-free static site; this one is where we build the game-like experience inspired by [koigeorgi.com](https://koigeorgi.com/).

## What's here (Milestone 1)

A working first-person prototype:

- **Corridor + hall** built from low-poly boxes with a retro PS1-like look (pixelated procedural textures, fog, warm/cool point lights).
- **Six exhibit screens** on the walls, each generated as a `CanvasTexture` from `src/data.js`.
- **Movement**: WASD / arrow keys, Shift to sprint, scroll wheel to walk forward, pointer-lock mouse look (with drag-to-look fallback), simple collision and wall sliding.
- **Inspection**: aim at a screen and click, or press `1`–`6`, to open a detail panel with a link to the matching section of the plain portfolio. `←`/`→` browse, `Esc` closes.
- **HUD**: location label, crosshair/target, top-down minimap with player dot and facing, touch walk buttons on coarse pointers.
- **Procedural Web Audio** room tone and UI blips (off by default, toggle in the top bar).
- **Graceful fallback**: `?plain` or missing WebGL shows the same content as an accessible list.

No build step, no npm install — Three.js r187 is vendored in `vendor/`, same as the original portfolio.

## Run locally

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> (or `?plain` for the fallback view).

## Deploy

Pushes to `main` deploy via `.github/workflows/deploy.yml`. In the repo's **Settings → Pages**, set the source to **GitHub Actions**.

## Reference: how koigeorgi.com is built

From inspecting the live source:

- **Three.js** is the only real dependency (vendored locally, loaded with an import map).
- A **hand-written first-person controller** handles walking, collision, and camera — not a heavy engine.
- The building is assembled in code from **simple boxes/planes** with a stylized retro/PS1 look.
- **Web Audio** provides ambience and interaction sounds.
- A **Canvas 2D HUD** sits over the WebGL canvas; readable panels are plain DOM/CSS.
- It **degrades gracefully**: a plain listing when WebGL is unavailable, plus a watchdog that redirects if the 3D never starts.

## Next milestones

1. More rooms / branching layout and seamless room transitions.
2. Richer props, signage and environmental storytelling (the "small research facility" feel).
3. Rotatable object viewer, achievements / easter eggs, dynamic tab title.
4. Project-specific pages inside the world instead of linking out to the plain site.
5. Accessibility and performance pass (reduced motion, keyboard-only tour, mobile polish).

## Relationship to the other repo

| Repo | Role |
| --- | --- |
| [`KaiFan00/portfolio`](https://github.com/KaiFan00/portfolio) | Plain, fast, dependency-free static portfolio (live site) |
| `KaiFan00/portfolio-animated` | Interactive 3D/walkable experiment (this repo) |
