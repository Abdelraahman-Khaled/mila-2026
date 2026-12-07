import { copyFile, mkdir, rm, rmdir } from 'node:fs/promises';
import path from 'node:path';

const CONTENT_TYPES = {
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};
export const contentType = (file) => CONTENT_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';

/** Where processed media lives (a Docker volume in production). The site serves it at /media. */
// turbopackIgnore: runtime folders, not source files (keeps the standalone build from copying the whole project).
export const mediaRoot = () => path.resolve(/* turbopackIgnore: true */ process.env.LOCAL_STORAGE_DIR || '.media-out');

/** Where dashboard uploads (originals) are kept, shared by the site and the worker. */
export const originalsRoot = () => path.resolve(/* turbopackIgnore: true */ process.env.ORIGINALS_DIR || '.originals');

/**
 * Resolves a stored key to a path inside `root`, or null if the key tries to
 * escape it (.., absolute paths, drive letters, backslashes, NUL).
 */
export function safeJoin(root, key) {
  if (typeof key !== 'string' || !key || /[\\\0]|^\/|^[a-zA-Z]:/.test(key)) return null;
  const parts = key.split('/');
  if (parts.some((p) => !p || p === '.' || p === '..')) return null;
  const full = path.resolve(/* turbopackIgnore: true */ root, ...parts);
  return full.startsWith(path.resolve(root) + path.sep) ? full : null;
}

/** Processed media on the local disk (keys are content-addressed: work/<slug>/<hash16>/<file>). */
export async function createStorage() {
  const root = mediaRoot();
  return {
    name: `local (${root})`,
    async put(key, file) {
      const dest = safeJoin(root, key);
      if (!dest) throw new Error(`Bad storage key "${key}"`);
      await mkdir(path.dirname(dest), { recursive: true });
      await copyFile(file, dest);
    },
    /** Deletes a key, or a whole "folder" when given a prefix. Missing files are fine. */
    async remove(key) {
      const target = safeJoin(root, key);
      if (target) await rm(target, { recursive: true, force: true });
    },
    /** Removes a folder only if it's empty (e.g. work/<slug> after its last file is deleted). */
    async removeIfEmpty(key) {
      const target = safeJoin(root, key);
      if (target) await rmdir(target).catch(() => {});
    },
  };
}
