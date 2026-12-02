# AGENTS.md

Constraints and non-obvious rules for AI agents working in this repository.

## Architecture & Dependencies

- **Stack**: Vanilla multi-page HTML/CSS + TypeScript + Vite + Three.js. Do **not** introduce heavy UI frameworks (React, Vue, Next.js, Tailwind, etc.).
- **Self-hosted assets only**: Bundle or serve all fonts, models, textures, and audio locally from the repository. Never load runtime scripts, stylesheets, or fonts from external CDNs.
- **Keep dependencies minimal**: Only add npm packages when they solve substantial engine problems (e.g., physics like Rapier) rather than trivial utilities.

## Routing & Asset Paths

- Always use root-relative URLs (`/shared/...`, `/assets/...`, `/games/<slug>/...`) and trailing slashes on game links (`/games/<slug>/`) so paths resolve identically in local dev and static hosts (`dist/`).

## Code & 3D Performance

- Query interactive DOM hooks via `data-*` attributes rather than coupling logic to styling classes.
- Do not attach new globals to `window` (except maintaining `window.ChiyoCharacters` while legacy non-module scripts still reference it).
- Avoid per-frame heap allocations (`new THREE.Vector3()`, `new Float32Array()`, temporary arrays/closures) inside hot `requestAnimationFrame` loops; reuse module-scoped scratch objects and prefer `InstancedMesh` or merged geometries for dense voxel/bullet scenes.
- Voxel and pixel-art textures must use `THREE.NearestFilter` (`magFilter` and `minFilter`) and `THREE.SRGBColorSpace` to preserve crisp pixel edges and accurate colors; convert hex strings via a reusable `THREE.Color` when writing custom vertex color `BufferAttribute`s so linear-to-sRGB output does not wash out palettes.
- Shared character IDs are exact and case-sensitive: `'Chiyo'`, `'nyaruko'`, `'Gemini'`, `'ChatGPT'`, `'DeepSeek'`.

## UX, Input & Audio

- Honor `prefers-reduced-motion: reduce` for ambient/UI animations and camera shake.
- Clamp `devicePixelRatio` (e.g., `Math.min(window.devicePixelRatio, 2)`) and clamp frame `dt` (e.g., `<= 0.05s`) so background tab switches do not cause simulation tunneling.
- Initialize/resume `AudioContext` lazily on user gesture and always provide a working mute toggle.
- Call `preventDefault()` on game keys (`Space`, arrow keys) only when the game canvas/stage is active—never intercept input inside form controls or browser shortcuts.

## Multi-Agent & Unattended Guardrails

- When using `/swarm` or subagents, always pin workers explicitly to the low-tier **Hydrogen** model (never omit `model` to inherit a high-tier model; cap active workers at `<= 2`; `kill` all workers once merged).
- Workers must not mutate shared contract files (`tsconfig.json`, `vite.config.ts`, `shared/characters/types.ts`, `shared/voxel/*`) outside their assigned scope.
- Never block or retry-loop on sandbox-restricted commands (e.g., offline `npm install`): log `[command, purpose, fallback]` to `docs/pending-authorizations.md`, use local type stubs/fallbacks so unattended verification continues, and summarize in `docs/handover-report.md`.
