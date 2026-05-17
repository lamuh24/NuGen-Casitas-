#!/usr/bin/env node
/**
 * Generate a NuGen Casitas home shell GLB from a reference photo.
 *
 * Usage:
 *   node scripts/generate-models/generate-home-shell.mjs \
 *     --size 20ft \
 *     --image public/assets/realism/source/nugen-20ft-reference.jpg
 *
 * Options:
 *   --size        20ft | 30ft | 40ft  (required)
 *   --image       path or URL to reference photo (required)
 *   --output-dir  where to save the GLB (default: public/assets/realism/candidates/hunyuan-<date>/)
 *   --face-count  polygon budget, 40000-1500000 (default: 100000)
 *   --enable-pbr  true | false (default: true)
 *
 * FAL_KEY must be set in .env
 *
 * The generated GLB is saved to --output-dir. To promote it to the live model path,
 * copy it to public/assets/realism/models/home-shell-<size>.glb.
 * Preview in-browser at ?hunyuanHomes=1 before promoting.
 */

import path from "node:path";
import { copyFile, rename } from "node:fs/promises";
import { one, parseArgs, ensureDir, pathExists } from "./fal-queue.mjs";
import {
  runHunyuan3D,
  DEFAULT_HUNYUAN_FACE_COUNT,
  DEFAULT_HUNYUAN_ENABLE_PBR,
  DEFAULT_HUNYUAN_GENERATE_TYPE,
} from "./hunyuan-3d.mjs";

const VALID_SIZES = ["20ft", "30ft", "40ft"];

// Expected real-world dimensions for each home size (metres)
const HOME_DIMS = {
  "20ft": { width: 6.1, depth: 5.9 },
  "30ft": { width: 9.3, depth: 5.9 },
  "40ft": { width: 12.4, depth: 5.9 },
};

async function main() {
  const { flags } = parseArgs();

  const size = one(flags, "size");
  const image = one(flags, "image");
  const promote = flags["promote"] === true || flags["promote"] === "true";

  if (!size || !VALID_SIZES.includes(size)) {
    throw new Error(`--size must be one of: ${VALID_SIZES.join(", ")}`);
  }
  if (!image) {
    throw new Error("--image <path-or-url> is required");
  }

  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const defaultOutputDir = path.join(
    "public/assets/realism/candidates",
    `hunyuan-${dateStamp}`
  );
  const outputDir = one(flags, "output-dir", defaultOutputDir);
  const faceCount = Number(one(flags, "face-count", DEFAULT_HUNYUAN_FACE_COUNT));
  const enablePbr = one(flags, "enable-pbr", DEFAULT_HUNYUAN_ENABLE_PBR);

  await ensureDir(outputDir);

  const dims = HOME_DIMS[size];
  console.log(`\nGenerating ${size} home shell (${dims.width}m × ${dims.depth}m)...`);
  console.log(`  Image: ${image}`);
  console.log(`  Output: ${outputDir}`);
  console.log(`  Face count: ${faceCount}`);
  console.log(`  PBR: ${enablePbr}`);
  console.log();

  const summary = await runHunyuan3D({
    image,
    outputDir,
    assetName: `home-shell-${size}`,
    faceCount,
    enablePbr,
    generateType: one(flags, "generate-type", DEFAULT_HUNYUAN_GENERATE_TYPE),
    metadata: { nugen_size: size, nugen_dims: dims },
    onSubmit: (s) => console.log(`  Submitted: ${s.request_id}`),
    onStatus: (s) => console.log(`  Status: ${s.status} (${s.checked_at})`),
  });

  // Find the generated GLB file in the summary output
  const glbFile = summary.downloaded_files?.find((f) => f.path.endsWith(".glb"))?.path;

  if (!glbFile) {
    console.error("No GLB found in generation output. Files generated:");
    for (const f of summary.downloaded_files || []) console.error(" ", f.path);
    process.exit(1);
  }

  // Rename to a predictable name within the candidate folder
  const candidatePath = path.join(outputDir, `home-shell-${size}.glb`);
  if (glbFile !== candidatePath) {
    await rename(glbFile, candidatePath).catch(() =>
      copyFile(glbFile, candidatePath)
    );
  }

  console.log(`\nGenerated: ${candidatePath}`);

  if (promote) {
    const liveModelPath = path.join("public/assets/realism/models", `home-shell-${size}.glb`);
    await copyFile(candidatePath, liveModelPath);
    console.log(`Promoted to: ${liveModelPath}`);
    console.log("Remember to bump the cache-bust version in MODEL_PATHS (RealismAssets.tsx).");
  } else {
    console.log("\nTo preview in browser: add ?hunyuanHomes=1 to the URL");
    console.log("To promote to live: re-run with --promote");
    console.log(
      `  Or copy manually: cp "${candidatePath}" "public/assets/realism/candidates/hunyuan-${dateStamp}/home-shell-${size}.glb"`
    );
  }

  console.log("\nDone.");
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`);
  process.exit(1);
});
