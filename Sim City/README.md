# Civic Skyline (3D SimCity-style Prototype)

A browser-based city-builder prototype built with Three.js + TypeScript + Vite.

## Included in this build

- 96x96 tile world with 32x32 unlocked start district.
- Build tools: roads, zones (R/C/I), power plant, water pump, hospital, park, police station, fire station, school, power lines, pipes, bulldoze.
- Monthly simulation with demand, growth stages, taxes, upkeep, and treasury updates.
- Service overlays: power, water, land value, traffic.
- Collapsible economy panel with tax sliders and save/load controls.
- Local save/load slot (`slot 1`) using a versioned JSON contract.
- Rapier placement-collision checks for structural placements.
- Manifest-driven GLB assets with imported free Kenney city packs (CC0).
- Iconized HUD buttons for tools, overlays, speed, and economy actions.

## Controls

- `1..9` switch base tools, `0` inspect.
- `H` hospital, `P` park, `O` police station, `F` fire station, `K` school.
- `G` power line, `N` pipe.
- `F1..F5` overlay switch.
- `Space` pause/resume.
- `[` and `]` speed down/up.
- `S` save slot 1, `L` load slot 1.
- `U` unlock next district ring.

## Run

```bash
npm install
npm run dev
```

## Tests

```bash
npm test
```

## Asset pipeline docs

See `docs/asset-pipeline.md`.
Free sources list: `docs/free-assets.md`.
Imported asset attribution: `docs/asset-attribution.md`.
