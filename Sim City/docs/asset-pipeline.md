# 3D Asset Pipeline (GLB-first)

This prototype is wired for GLB/gltf assets with stable IDs in `src/game/content/assetManifest.ts`.

## Conventions

- Unit scale: `1 unit = 1 city tile` (tile footprint about 1x1).
- Up axis: `+Y`.
- Forward axis: `-Z`.
- Origins: center-bottom pivot for buildings and utility props.
- Naming: lowercase snake case for source files; stable asset IDs in code.

## Suggested Blender Export Workflow

1. Apply transforms (`Ctrl+A` -> all transforms).
2. Reset object origins to gameplay pivots.
3. Reuse materials across variants where possible.
4. Export as GLB with:
   - `+Y Up`
   - `Apply Modifiers`
   - `Tangents` enabled
   - animation disabled for static props

## Optimization (glTF Transform)

```bash
# Example pipeline (run after exporting raw GLB)
# npm i -D @gltf-transform/cli

gltf-transform prune input.glb output.glb
gltf-transform dedup output.glb output.glb
gltf-transform meshopt output.glb output.glb
```

## Runtime Notes

- `src/render/loaders/loadGltf.ts` loads and caches GLB scenes.
- Missing assets gracefully fall back to procedural geometry in `cityMeshes.ts`.
- Keep manifest keys stable to avoid breaking save compatibility and content lookups.
- If a GLB references external textures (for example `Textures/colormap.png`), keep that relative folder next to the GLB source path.
- Add civic service GLBs under `public/assets/glb/utilities/`:
  - `hospital.glb`
  - `park.glb`
  - `police_station.glb`
  - `fire_station.glb`
  - `school.glb`

## Current Free Asset Baseline

- This project now includes imported CC0 city models from Kenney City Kit packs.
- Source and local mapping: `docs/asset-attribution.md`.
- Additional curated sources for expansion: `docs/free-assets.md`.
