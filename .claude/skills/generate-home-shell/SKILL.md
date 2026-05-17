# generate-home-shell skill

Generate a NuGen Casitas home shell GLB from a reference photo.

## Trigger

Use this skill when the user says things like:
- "generate the 20ft home shell"
- "blast the 30ft model from this photo"
- "regenerate the 40ft GLB"
- "make a new home shell"

## Workflow

1. Ask for the home size (20ft / 30ft / 40ft) if not stated
2. Ask for the reference image path or URL if not provided
   - Suggest `public/assets/realism/source/` as the standard location for source photos
3. Delegate to the `generate-home-shell` agent:
   > "Generate the `<size>` home shell from `<image>`. Run with --face-count 100000 and --enable-pbr true."
4. After completion, show the candidate path and remind the user to preview at `?hunyuanHomes=1`
5. Offer to promote the model to the live path with `--promote`

## Notes

- Generating all three sizes from scratch = 3 separate agent calls (one per size)
- Each generation takes roughly 2–5 minutes on FAL
- The generated GLB is a single-mesh model; material colour swaps (exteriorColor) work on all non-roof meshes automatically because the traversal uses `/roof/i` regex on mesh names
- If the roof mesh is not named with "roof", remind the user to rename it in Blender after download
