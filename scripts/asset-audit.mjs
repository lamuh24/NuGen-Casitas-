import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, '..');

const rawArgs = process.argv.slice(2);
const strict = rawArgs.includes('--strict');
const manifestArg = rawArgs.find((arg) => arg.startsWith('--manifest='));
const manifestPath = manifestArg
  ? path.resolve(appRoot, manifestArg.slice('--manifest='.length))
  : path.resolve(appRoot, 'public', 'assets', 'realism', 'asset-manifest.json');

const acceptedTextureExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.ktx2']);
const bannedPathWords = [/placeholder/i, /\btemp\b/i, /\bdraft\b/i, /\bcube\b/i, /\bbox\b/i, /stick/i, /line[-_ ]?tree/i];

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function mb(bytes) {
  return bytes / 1024 / 1024;
}

function formatMB(bytes) {
  return `${mb(bytes).toFixed(2)} MB`;
}

function resolvePublicAsset(publicRoot, assetPath) {
  if (!assetPath) {
    return null;
  }
  return path.resolve(publicRoot, assetPath.replace(/^\/+/, ''));
}

function getPngDimensions(buffer) {
  if (buffer.length < 24 || buffer.toString('ascii', 1, 4) !== 'PNG') {
    return null;
  }
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20)
  };
}

function getJpegDimensions(buffer) {
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) {
      return null;
    }
    const marker = buffer[offset + 1];
    const length = buffer.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return {
        width: buffer.readUInt16BE(offset + 7),
        height: buffer.readUInt16BE(offset + 5)
      };
    }
    offset += 2 + length;
  }
  return null;
}

function inspectTexture(filePath) {
  const buffer = readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  let dimensions = null;

  if (ext === '.png') {
    dimensions = getPngDimensions(buffer);
  } else if (ext === '.jpg' || ext === '.jpeg') {
    dimensions = getJpegDimensions(buffer);
  }

  return {
    ext,
    sizeBytes: buffer.length,
    dimensions
  };
}

function parseGlbJson(filePath) {
  const buffer = readFileSync(filePath);
  if (buffer.length < 20) {
    throw new Error('file is too small to be a GLB');
  }

  const magic = buffer.readUInt32LE(0);
  const version = buffer.readUInt32LE(4);
  const declaredLength = buffer.readUInt32LE(8);
  if (magic !== 0x46546c67) {
    throw new Error('invalid GLB magic header');
  }
  if (version !== 2) {
    throw new Error(`unsupported GLB version ${version}`);
  }
  if (declaredLength !== buffer.length) {
    throw new Error(`GLB declared length ${declaredLength} does not match file length ${buffer.length}`);
  }

  const jsonChunkLength = buffer.readUInt32LE(12);
  const jsonChunkType = buffer.readUInt32LE(16);
  if (jsonChunkType !== 0x4e4f534a) {
    throw new Error('first GLB chunk is not JSON');
  }

  const jsonText = buffer
    .subarray(20, 20 + jsonChunkLength)
    .toString('utf8')
    .replace(/\0+$/g, '')
    .trim();
  return JSON.parse(jsonText);
}

function inspectModel(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const stat = statSync(filePath);
  let gltf;

  if (ext === '.glb') {
    gltf = parseGlbJson(filePath);
  } else if (ext === '.gltf') {
    gltf = readJson(filePath);
  } else {
    throw new Error(`model must be .glb or .gltf, got ${ext || 'no extension'}`);
  }

  return {
    ext,
    sizeBytes: stat.size,
    meshes: gltf.meshes?.length || 0,
    materials: gltf.materials?.length || 0,
    nodes: gltf.nodes?.length || 0,
    images: gltf.images?.length || 0,
    extensionsUsed: gltf.extensionsUsed || []
  };
}

function statusLabel(asset) {
  if (!asset.path) {
    return asset.status === 'needed' ? 'needed' : 'missing-path';
  }
  return asset.status || 'unknown';
}

if (!existsSync(manifestPath)) {
  console.error(`Manifest not found: ${manifestPath}`);
  process.exit(1);
}

const manifest = readJson(manifestPath);
const publicRoot = path.resolve(appRoot, manifest.publicRoot || 'public');
const assets = Array.isArray(manifest.assets) ? manifest.assets : [];
const errors = [];
const warnings = [];
const passes = [];

for (const sheet of manifest.referenceContactSheets || []) {
  const sheetPath = path.resolve(appRoot, sheet.path);
  if (!existsSync(sheetPath)) {
    warnings.push(`reference contact sheet missing: ${sheet.path}`);
  }
}

for (const asset of assets) {
  const label = `${asset.id} (${asset.group || 'ungrouped'})`;
  const publicPath = resolvePublicAsset(publicRoot, asset.path);
  const status = statusLabel(asset);

  if (strict && asset.required && asset.status !== 'approved') {
    errors.push(`${label}: required asset is ${status}, not approved`);
  } else if (asset.required && asset.status !== 'approved') {
    warnings.push(`${label}: required asset is ${status}`);
  }

  if (!asset.path) {
    continue;
  }

  if (bannedPathWords.some((pattern) => pattern.test(`${asset.id} ${asset.path}`))) {
    errors.push(`${label}: path/id contains placeholder-style wording: ${asset.path}`);
  }

  if (!existsSync(publicPath)) {
    errors.push(`${label}: file not found at ${asset.path}`);
    continue;
  }

  try {
    if (asset.kind === 'model') {
      const info = inspectModel(publicPath);
      const maxSizeMB = asset.maxSizeMB || manifest.budgets?.maxGlbMB;
      if (maxSizeMB && mb(info.sizeBytes) > maxSizeMB) {
        errors.push(`${label}: ${formatMB(info.sizeBytes)} exceeds ${maxSizeMB} MB`);
      }
      if (asset.minMeshes && info.meshes < asset.minMeshes) {
        errors.push(`${label}: ${info.meshes} meshes is below minMeshes ${asset.minMeshes}`);
      }
      if (asset.minMaterials && info.materials < asset.minMaterials) {
        errors.push(`${label}: ${info.materials} materials is below minMaterials ${asset.minMaterials}`);
      }
      if (info.meshes === 0) {
        errors.push(`${label}: model has no meshes`);
      }
      passes.push(`${label}: ${info.ext.toUpperCase()} ${formatMB(info.sizeBytes)}, meshes=${info.meshes}, materials=${info.materials}, images=${info.images}`);
    } else if (asset.kind === 'texture') {
      const ext = path.extname(publicPath).toLowerCase();
      if (!acceptedTextureExts.has(ext)) {
        errors.push(`${label}: texture extension ${ext || 'none'} is not accepted`);
      }
      const info = inspectTexture(publicPath);
      const maxSizeMB = asset.maxSizeMB || manifest.budgets?.maxTextureMB;
      if (maxSizeMB && mb(info.sizeBytes) > maxSizeMB) {
        errors.push(`${label}: ${formatMB(info.sizeBytes)} exceeds ${maxSizeMB} MB`);
      }
      const maxDimension = manifest.budgets?.maxTextureDimension;
      if (maxDimension && info.dimensions) {
        if (info.dimensions.width > maxDimension || info.dimensions.height > maxDimension) {
          errors.push(`${label}: ${info.dimensions.width}x${info.dimensions.height} exceeds ${maxDimension}px budget`);
        }
      }
      const dimensions = info.dimensions ? `, ${info.dimensions.width}x${info.dimensions.height}` : '';
      passes.push(`${label}: ${info.ext.toUpperCase()} ${formatMB(info.sizeBytes)}${dimensions}`);
    } else {
      warnings.push(`${label}: unknown kind ${asset.kind}`);
    }
  } catch (error) {
    errors.push(`${label}: ${error.message}`);
  }
}

const approved = assets.filter((asset) => asset.status === 'approved').length;
const candidate = assets.filter((asset) => asset.status === 'candidate').length;
const needed = assets.filter((asset) => asset.status === 'needed').length;

console.log('NuGen realism asset audit');
console.log(`Manifest: ${manifestPath}`);
console.log(`Mode: ${strict ? 'strict production gate' : 'report'}`);
console.log(`Assets: ${assets.length} total, ${approved} approved, ${candidate} candidate, ${needed} needed`);

if (passes.length > 0) {
  console.log('\nValidated files:');
  for (const line of passes) {
    console.log(`  [ok] ${line}`);
  }
}

if (warnings.length > 0) {
  console.log('\nWarnings:');
  for (const warning of warnings) {
    console.log(`  [warn] ${warning}`);
  }
}

if (errors.length > 0) {
  console.log('\nErrors:');
  for (const error of errors) {
    console.log(`  [fail] ${error}`);
  }
}

if (strict) {
  if (errors.length > 0) {
    console.log('\nStrict gate: FAIL');
    process.exit(1);
  }
  console.log('\nStrict gate: PASS');
} else {
  console.log(`\nReport complete: ${errors.length} errors, ${warnings.length} warnings.`);
  if (errors.length > 0) {
    process.exit(1);
  }
}
