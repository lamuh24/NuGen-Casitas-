import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appRoot = path.resolve(__dirname, '..');
const projectRoot = path.resolve(appRoot, '..');

const videos = [
  {
    id: 'v1_94226',
    label: 'WhatsApp Video 2026-05-07 at 9.42.26 AM',
    input: 'C:\\Users\\qchee\\Downloads\\WhatsApp Video 2026-05-07 at 9.42.26 AM.mp4'
  },
  {
    id: 'v2_94228',
    label: 'WhatsApp Video 2026-05-07 at 9.42.28 AM',
    input: 'C:\\Users\\qchee\\Downloads\\WhatsApp Video 2026-05-07 at 9.42.28 AM.mp4'
  },
  {
    id: 'v3_94612',
    label: 'WhatsApp Video 2026-05-07 at 9.46.12 AM',
    input: 'C:\\Users\\qchee\\Downloads\\WhatsApp Video 2026-05-07 at 9.46.12 AM.mp4'
  },
  {
    id: 'v4_94610',
    label: 'WhatsApp Video 2026-05-07 at 9.46.10 AM',
    input: 'C:\\Users\\qchee\\Downloads\\WhatsApp Video 2026-05-07 at 9.46.10 AM.mp4'
  }
];

const args = new Set(process.argv.slice(2));
const force = args.has('--force');
const outRoot = path.resolve(projectRoot, 'reference-audit', 'video-frames');
const fps = process.env.REF_FPS || '1/2';

function run(command, commandArgs, label) {
  const result = spawnSync(command, commandArgs, {
    stdio: 'pipe',
    encoding: 'utf8'
  });

  if (result.status !== 0) {
    const stderr = result.stderr?.trim();
    throw new Error(`${label} failed${stderr ? `: ${stderr}` : ''}`);
  }
}

function ensureCleanDir(dir) {
  if (force && existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
  }
  mkdirSync(dir, { recursive: true });
}

function countFrames(dir) {
  if (!existsSync(dir)) {
    return 0;
  }
  return readdirSync(dir).filter((name) => /^frame_\d+\.jpg$/i.test(name)).length;
}

mkdirSync(outRoot, { recursive: true });

console.log('NuGen reference extraction');
console.log(`Output: ${outRoot}`);
console.log(`Sampling: ${fps} fps`);

for (const video of videos) {
  const frameDir = path.join(outRoot, video.id);
  const contactSheet = path.join(outRoot, `${video.id}_contact.jpg`);

  if (!existsSync(video.input)) {
    console.warn(`[missing] ${video.label}: ${video.input}`);
    continue;
  }

  ensureCleanDir(frameDir);

  const existingFrames = countFrames(frameDir);
  if (existingFrames > 0 && !force) {
    console.log(`[skip] ${video.id}: ${existingFrames} frames already exist. Use --force to refresh.`);
  } else {
    run(
      'ffmpeg',
      [
        '-y',
        '-i',
        video.input,
        '-vf',
        `fps=${fps},scale=960:-1`,
        '-q:v',
        '2',
        path.join(frameDir, 'frame_%03d.jpg')
      ],
      `extracting ${video.id}`
    );
  }

  const frameCount = countFrames(frameDir);
  if (frameCount === 0) {
    console.warn(`[empty] ${video.id}: no frames extracted.`);
    continue;
  }

  run(
    'ffmpeg',
    [
      '-y',
      '-framerate',
      '1',
      '-i',
      path.join(frameDir, 'frame_%03d.jpg'),
      '-vf',
      'scale=320:-1,tile=4x7:padding=8:margin=8:color=white',
      '-frames:v',
      '1',
      contactSheet
    ],
    `creating contact sheet ${video.id}`
  );

  console.log(`[ok] ${video.id}: ${frameCount} frames, contact sheet ${contactSheet}`);
}
