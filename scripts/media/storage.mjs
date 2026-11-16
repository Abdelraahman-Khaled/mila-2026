import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

const CACHE = 'public, max-age=31536000, immutable';

const CONTENT_TYPES = {
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};
export const contentType = (file) => CONTENT_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';

/**
 * STORAGE_DRIVER=s3    -> any S3-compatible bucket (Cloudflare R2, Bunny, AWS, MinIO)
 * STORAGE_DRIVER=local -> a folder (dev, or a cPanel/VPS box where nginx serves it as the CDN)
 */
export async function createStorage() {
  const driver = process.env.STORAGE_DRIVER || 's3';
  if (driver === 'local') return localStorage();
  if (driver === 's3') return s3Storage();
  throw new Error(`Unknown STORAGE_DRIVER "${driver}"`);
}

function localStorage() {
  const root = path.resolve(process.env.LOCAL_STORAGE_DIR || '.media-out');
  return {
    name: `local (${root})`,
    async put(key, file) {
      const dest = path.join(root, key);
      await mkdir(path.dirname(dest), { recursive: true });
      await copyFile(file, dest);
    },
    async download(key, dest) {
      await copyFile(path.join(root, key), dest);
    },
  };
}

async function s3Storage() {
  const { S3Client, PutObjectCommand, GetObjectCommand } = await import('@aws-sdk/client-s3');
  for (const k of ['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY']) {
    if (!process.env[k]) throw new Error(`${k} is not set (required for STORAGE_DRIVER=s3)`);
  }
  const bucket = process.env.S3_BUCKET;
  const client = new S3Client({
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
  });

  return {
    name: `s3 (${bucket})`,
    async put(key, file) {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: createReadStream(file),
          ContentLength: (await stat(file)).size,
          ContentType: contentType(file),
          CacheControl: CACHE,
        }),
      );
    },
    async download(key, dest) {
      const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      await pipeline(res.Body, createWriteStream(dest));
    },
  };
}
