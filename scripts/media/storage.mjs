import { createReadStream, createWriteStream } from 'node:fs';
import { copyFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

// Keys are content-addressed, so every file can be cached forever.
// s-maxage lets a CDN/proxy in front (e.g. Vercel's /media rewrite) cache it too.
const CACHE = 'public, max-age=31536000, s-maxage=31536000, immutable';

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

// S3_* wins; otherwise fall back to the AWS-standard vars that `neon env pull`
// writes for Neon Object Storage (AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, ...).
export function s3Config() {
  const e = process.env;
  return {
    endpoint: e.S3_ENDPOINT || e.AWS_ENDPOINT_URL_S3,
    region: e.S3_REGION || e.AWS_REGION || 'auto',
    bucket: e.S3_BUCKET,
    accessKeyId: e.S3_ACCESS_KEY_ID || e.AWS_ACCESS_KEY_ID,
    secretAccessKey: e.S3_SECRET_ACCESS_KEY || e.AWS_SECRET_ACCESS_KEY,
  };
}

async function s3Storage() {
  const { S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand } = await import('@aws-sdk/client-s3');
  const cfg = s3Config();
  for (const [k, v] of Object.entries(cfg)) {
    if (!v) throw new Error(`S3 ${k} is not set (S3_* or AWS_* env vars, required for STORAGE_DRIVER=s3)`);
  }
  const bucket = cfg.bucket;
  const client = new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    forcePathStyle: true, // required by Neon; also fine for R2/MinIO
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });

  return {
    name: `s3 (${bucket} @ ${new URL(cfg.endpoint).host})`,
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
    /** Size in bytes of an existing object, or null if it isn't there. */
    async size(key) {
      try {
        return (await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))).ContentLength ?? null;
      } catch (err) {
        if (err?.$metadata?.httpStatusCode === 404 || err?.name === 'NotFound') return null;
        throw err;
      }
    },
  };
}
