# NuGen Casitas — Claude Code Instructions

## What this project is
A mobile-first 3D home configurator for NuGen Casitas modular prefab homes (20ft, 30ft, 40ft).
Built with React + React Three Fiber + Three.js + Tailwind. Deployed to Netlify.

**Live site:** https://tiny-home-viewer-demo.netlify.app
**GitHub:** https://github.com/lamuh24/NuGen-Casitas-

## Always read first
Before doing anything, read `../SESSION_CONTEXT.md` (one level up from this file).
It has the full current state of the project, what's done, and what's next.

## Dev commands
```bash
# from C:\real estate viewer\app
npm run dev          # Vite dev server on :3000
npm run build        # production build (run from real path, NOT the junction)
npx tsc --noEmit     # lint — run before every commit
npm run assets:build # regenerate procedural GLB placeholders (don't use for real models)
```

**IMPORTANT: Always build from `C:\real estate viewer\app`, never from `C:\NuGen Casitas\app`**
The NuGen Casitas path is a Windows junction — Vite has a path resolution bug from junction paths.

## Architecture at a glance

```
src/
  App.tsx                 — routing, mobile detection (isTouchDevice()), viewer selection
  store.ts                — isTouchDevice() helper
  components/
    SpinViewer.tsx        — MOBILE viewer: lightweight, bottom sheet, AR button, material swaps
    Experience.tsx        — DESKTOP viewer: full post-processing, 4D time-of-day slider
    House.tsx             — 3D scene: geometry, materials, add-ons (pool, jacuzzi, etc.)
    RealismAssets.tsx     — GLB loader, exteriorColor prop, material traversal
    FloorplanSelector.tsx — model picker cards
    LandingPage.tsx       — hero / marketing page
  data/
    floorplans.ts         — plan dimensions and wall data for all three sizes
  utils/
    textures.ts           — procedural texture generators (floor, tile, wood, etc.)

public/
  assets/realism/
    hdr/venice_sunset_1k.hdr   — Polyhaven CC0 HDRI, real IBL lighting
    models/                     — GLB home shells (currently placeholder boxes — REPLACE)
    textures/                   — PBR texture PNGs
  nugen-20ft.png, nugen-30ft.png, nugen-40ft.png  — model card images
```

## The #1 priority right now

**Replace the placeholder GLB models with real geometry built in Blender.**

The files to replace:
- `public/assets/realism/models/home-shell-20ft.glb` (6.1m × 5.9m)
- `public/assets/realism/models/home-shell-30ft.glb` (9.3m × 5.9m)
- `public/assets/realism/models/home-shell-40ft.glb` (12.4m × 5.9m)

Each GLB **must have these named mesh groups** for the material swap system to work:
- `frame` — black steel I-beam structure
- `cladding` — flat wall panels
- `roof` — slightly pitched roof
- `windows` — aluminum frames + glass
- `door` — front entry
- `foundation` — base rail

## Blender MCP setup (for model building session)
1. Install Blender 4.x from https://www.blender.org/download/
2. Download https://github.com/ahujasid/blender-mcp → install `addon.py` in Blender
3. Blender: press N → MCP tab → Start MCP Server
4. Add to `~/.claude/settings.json` mcpServers:
   ```json
   "blender": { "command": "uvx", "args": ["blender-mcp"] }
   ```
5. Restart Claude Code → start modeling session

## Key systems

### Material swaps
`RealismHomeShell` in `RealismAssets.tsx` accepts `exteriorColor?: string`.
It traverses the GLB scene and sets `material.color` on all non-roof meshes.
SpinViewer passes this from the swatch selection state.

### 4D time-of-day
`sunParams(hour: number)` in `Experience.tsx` — takes 0–24 float.
Returns: sun position, color, intensity, hemisphere colors, fog color, sky params, exposure.
`SceneLighting` component consumes it and renders all lights + sky.
The desktop toolbar has a slider that sets `timeOfDay` state (default: 15 = 3pm).

### Mobile vs desktop routing
`App.tsx` checks `isTouchDevice()`:
- Mobile + `useMobileViewer` state → `<SpinViewer />`
- Desktop (or "Full 3D" tap on mobile) → `<Experience />`

## Commit rules
- Run `npx tsc --noEmit` first — must be clean
- Use HTTPS remote: `https://github.com/lamuh24/NuGen-Casitas-.git`
- Don't commit `app/dist/` (in .gitignore)
- Don't commit `.env` files or API keys

## What NOT to break
- The `exteriorColor` prop flow: `SpinViewer → RealismHomeShell → AssetModel → GLB traverse`
- The `sunParams` function — it's the core of the 4D feature
- The `isTouchDevice()` routing in App.tsx
- The HDRI path — `public/assets/realism/hdr/venice_sunset_1k.hdr`
