# AttentionCraft

A modular collection of Minecraft-style 3D voxel mini-games featuring AI companions, built as a **Vite + TypeScript + Three.js** Multi-Page Application (MPA) with self-hosted assets and zero heavy UI frameworks.

## Games

- **Elytra Zero** (`/games/elytra-zero/`): Top-down 3D voxel Touhou-style danmaku shooter. Swap between 5 characters (`Chiyo`, `Nyaruko`, `Gemini`, `ChatGPT`, `DeepSeek`) via color-cycling Totems of Undying, cast unique Spell Cards, and battle across 4 looping dimensions (Overworld → Nether → Sky Islands → The End) against Ender Dreadnought and Claude.

## Local Development

Requires Node.js 20+.

```sh
npm install
npm run dev
```

Opens on `http://localhost:4321`.

## Typecheck, Build & Preview

```sh
npm run typecheck   # tsc --noEmit
npm run build       # tsc --noEmit && vite build
npm run preview     # vite preview --port 4321
```

`npm run build` outputs a static MPA bundle into `dist/`, ready for Cloudflare Pages, GitHub Pages, or any static host. The root Arcade Hub (`dist/index.html`) remains pure HTML/CSS with zero Three.js or game JS chunks.

## Structure

```text
attentioncraft/
├── index.html                         # Pure HTML/CSS Arcade Hub
├── package.json                       # Vite + TypeScript + Three.js scripts
├── tsconfig.json                      # Strict TS config with @shared/* alias
├── vite.config.ts                     # MPA config auto-discovering games/*/index.html
├── public/
│   └── assets/fonts/                  # Self-hosted Monocraft & ArkPixel WOFF2 fonts
├── shared/
│   ├── theme.css                      # Shared voxel UI theme
│   ├── audio/synth.ts                 # Lazy WebAudio synth + persisted mute state
│   ├── engine/                        # WebGLRenderer stage, clamped RAF loop, input
│   ├── voxel/                         # Linear-sRGB VoxelMeshBuilder, voxel ShaderMaterial, GLB loader
│   └── characters/                    # 5 voxel character specs, poses, rigs, face textures, flyer baker
└── games/
    └── elytra-zero/                   # Game 01: Elytra Zero
        ├── index.html
        ├── style.css
        └── src/                       # Constants, types, SFX, HUD, voxel models, simulation, renderer, main
```

## Contributing

1. Fork or branch from `main`.
2. Add a new game under `games/<your-game>/index.html` (auto-discovered by `vite.config.ts`) and link it from `index.html`, or extend `games/elytra-zero/`.
3. Run `npm run typecheck` and `npm run build` to verify before opening a PR.
