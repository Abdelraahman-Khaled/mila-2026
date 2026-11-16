import { spawn } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';

// Output ladders. Only sizes smaller than the original are produced, plus the
// original size itself (capped), so nothing is ever upscaled.
export const IMAGE_WIDTHS = [480, 960, 1600, 2400];
export const VIDEO_LONG_SIDES = [1920, 960];
const POSTER_WIDTHS = [640, 1280];

function run(bin, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(bin, args, { windowsHide: true });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err = (err + d).slice(-4000)));
    p.on('error', reject);
    p.on('close', (code) =>
      code === 0 ? resolve(out) : reject(new Error(`${path.basename(bin)} exited ${code}: ${err.trim()}`)),
    );
  });
}

const even = (n) => Math.max(2, Math.round(n / 2) * 2);

export async function probe(file) {
  const json = JSON.parse(
    await run(FFPROBE, ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file]),
  );
  const v = json.streams.find((s) => s.codec_type === 'video');
  if (!v) throw new Error('No video/image stream found');
  // Phones store portrait video as landscape + a rotation flag.
  const rotation = Math.abs(
    Number(v.side_data_list?.find((d) => d.rotation != null)?.rotation ?? v.tags?.rotate ?? 0),
  );
  const swap = rotation === 90 || rotation === 270;
  return {
    width: swap ? v.height : v.width,
    height: swap ? v.width : v.height,
    pixFmt: v.pix_fmt || '',
    duration: Number(json.format?.duration) || null,
    hasAudio: json.streams.some((s) => s.codec_type === 'audio'),
  };
}

export const hasAlpha = (pixFmt) => /^(rgba|bgra|argb|abgr|ya|yuva|gbrap|pal8|rgba64|bgra64)/.test(pixFmt);

function ladder(original, sizes) {
  const out = sizes.filter((s) => s < original * 0.8);
  out.push(Math.min(original, Math.max(...sizes)));
  return [...new Set(out)].sort((a, b) => a - b);
}

async function blur(input, outDir) {
  const file = path.join(outDir, 'blur.webp');
  await run(FFMPEG, ['-v', 'error', '-y', '-i', input, '-vf', 'scale=24:-2', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '30', file]);
  return `data:image/webp;base64,${(await readFile(file)).toString('base64')}`;
}

async function withSize(file, extra) {
  return { file, bytes: (await stat(file)).size, ...extra };
}

/** Image -> AVIF + WebP at several widths, plus a blur placeholder. */
export async function processImage(input, outDir) {
  const info = await probe(input);
  const alpha = hasAlpha(info.pixFmt);
  const outputs = [];

  for (const w of ladder(info.width, IMAGE_WIDTHS)) {
    const h = even((info.height * w) / info.width);
    const scale = `scale=${w}:${h}:flags=lanczos`;

    const webp = path.join(outDir, `${w}.webp`);
    await run(FFMPEG, [
      '-v', 'error', '-y', '-i', input, '-frames:v', '1', '-vf', scale,
      '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6',
      '-pix_fmt', alpha ? 'yuva420p' : 'yuv420p', webp,
    ]);
    outputs.push(await withSize(webp, { role: 'image', format: 'webp', width: w, height: h }));

    // AVIF is ~40-50% smaller than WebP. Skipped for transparent images:
    // ffmpeg's AVIF alpha support is unreliable across builds.
    if (!alpha) {
      const avif = path.join(outDir, `${w}.avif`);
      await run(FFMPEG, [
        '-v', 'error', '-y', '-i', input, '-frames:v', '1', '-vf', scale,
        '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '32', '-cpu-used', '6',
        '-pix_fmt', 'yuv420p', avif,
      ]);
      outputs.push(await withSize(avif, { role: 'image', format: 'avif', width: w, height: h }));
    }
  }

  return { width: info.width, height: info.height, blur: await blur(input, outDir), outputs };
}

/** Video -> H.264 MP4 (faststart) at up to two sizes, plus WebP posters. */
export async function processVideo(input, outDir) {
  const info = await probe(input);
  const long = Math.max(info.width, info.height);
  const outputs = [];

  for (const side of ladder(long, VIDEO_LONG_SIDES).reverse()) {
    const f = side / long;
    const w = even(info.width * f);
    const h = even(info.height * f);
    const file = path.join(outDir, `${Math.max(w, h)}.mp4`);
    await run(FFMPEG, [
      '-v', 'error', '-y', '-i', input,
      '-map', '0:v:0', '-map', '0:a:0?',
      '-vf', `scale=${w}:${h}:flags=lanczos,fps='min(source_fps,30)'`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', side > 1000 ? '23' : '26',
      '-profile:v', 'high', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k', '-ac', '2',
      '-movflags', '+faststart', '-map_metadata', '-1',
      file,
    ]);
    outputs.push(await withSize(file, { role: 'video', format: 'mp4', width: w, height: h }));
  }

  // Poster from ~10% in (skips black first frames), capped at 3s.
  const at = Math.min(3, (info.duration || 0) * 0.1).toFixed(2);
  const frame = path.join(outDir, 'frame.png');
  await run(FFMPEG, ['-v', 'error', '-y', '-ss', at, '-i', input, '-frames:v', '1', frame]);

  for (const pw of ladder(info.width, POSTER_WIDTHS)) {
    const ph = even((info.height * pw) / info.width);
    const file = path.join(outDir, `poster-${pw}.webp`);
    await run(FFMPEG, ['-v', 'error', '-y', '-i', frame, '-vf', `scale=${pw}:${ph}`, '-c:v', 'libwebp', '-quality', '75', file]);
    outputs.push(await withSize(file, { role: 'poster', format: 'webp', width: pw, height: ph }));
  }

  return {
    width: info.width,
    height: info.height,
    duration: info.duration,
    blur: await blur(frame, outDir),
    outputs,
  };
}
