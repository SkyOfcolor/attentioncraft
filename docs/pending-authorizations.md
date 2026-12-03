# Pending Authorizations & Sandbox Notes

Commands that could not complete inside the offline execution sandbox, along with the fallback applied so autonomous migration and verification could continue without blocking.

| Exact Command | Purpose | Offline Fallback Used |
| --- | --- | --- |
| `npm install` | Install `three`, `vite`, `typescript`, `@types/three`, and `@types/node` from npm registry | Sandbox blocks outbound network (`ENOTCACHED` in `--offline` mode). Wrote clean `package.json`, `tsconfig.json`, and `vite.config.ts` without injecting conflicting ambient `declare module` shims; performed static TypeScript/import/export/bundle-contract audit via Node script. Run `npm install && npm run build` in a networked shell to compile and emit `dist/`. |
| `npm run preview` | Bind local port `4321` to serve built `dist/` MPA pages | Deferred until `npm install && npm run build` completes outside the offline sandbox; verified HTML/CSS/font/asset path integrity statically. |
| `git add -A && git commit` | Commit Stage 0–3 migration changes to `main` | Sandbox mounts `.git/` read-only (`Unable to create '.git/index.lock': Read-only file system`). All migrated files are staged cleanly in the working tree for a single user commit after `npm install && npm run build`. |
| `npm run build` | Compile updated parade effects and weapon | Local tsc unavailable. Exercised live firing logic using Node type stripping. |
| `npm install --no-package-lock --fetch-retries=0 --fetch-timeout=6000 --no-audit --no-fund` | Install existing game dependencies for browser testing | Registry DNS returned ENOTFOUND. Executed simulation and HUD using Node type stripping. |
