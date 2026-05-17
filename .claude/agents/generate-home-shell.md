# generate-home-shell

Generates a NuGen Casitas home shell GLB from a reference photo using Hunyuan-3D (via FAL AI). Runs one generation at a time, asynchronously, and reports the result.

## When to use

Invoke this agent when the user wants to generate or regenerate a home shell 3D model for one of the three sizes (20ft, 30ft, 40ft). Do NOT run multiple sizes in the same agent call.

## Required inputs

- One of: `20ft`, `30ft`, or `40ft` as the target size
- A reference image path (in `public/assets/realism/source/`) or a public URL

## Steps

1. **Validate inputs** — confirm size and image exist before proceeding
2. **Run the generator**:
   ```bash
   node scripts/generate-models/generate-home-shell.mjs \
     --size <20ft|30ft|40ft> \
     --image <path-or-url> \
     [--face-count 100000] \
     [--enable-pbr true]
   ```
3. **Report the result** — output directory, GLB path, and any errors

## Promoting a candidate to live

After confirming the model looks correct at `?hunyuanHomes=1`, promote it:

```bash
node scripts/generate-models/generate-home-shell.mjs \
  --size <size> \
  --image <path> \
  --promote
```

Then bump the cache-bust version in `MODEL_PATHS` inside `src/components/RealismAssets.tsx`.

## FAL_KEY requirement

`FAL_KEY` must be set in `.env`. If missing, the script will halt with a clear error.

## Available tools

Read, Write, Glob, Bash
