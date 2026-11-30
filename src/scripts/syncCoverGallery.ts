import { access, mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { type CoverGalleryEntry, validateCoverGalleryEntry } from '../lib/media/cover-gallery-core';

const root = process.cwd();
const manifestPath = path.join(root, 'src/lib/media/cover-gallery.json');
const outputDirectory = path.join(root, 'public/img/gallery');
const maxDownloadBytes = 18 * 1024 * 1024;
const forceSync = process.argv.includes('--force');

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function fetchWithRetry(entry: CoverGalleryEntry): Promise<Response> {
  const headers = {
    'User-Agent': 'RockyBlog-CoverGallery/1.0 (https://github.com/RockyBabcock/rocky-blog)',
  };

  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const response = await fetch(entry.downloadUrl, {
      headers,
      signal: AbortSignal.timeout(30_000),
    });

    if (response.status === 429 || response.status === 503) {
      const retryAfterSec = Number(response.headers.get('retry-after') ?? 0);
      const waitMs = Math.max(retryAfterSec * 1000, attempt * 2500);
      if (attempt < 4) {
        process.stdout.write(`… rate-limited (${response.status}) on ${entry.id}, retrying in ${waitMs}ms\n`);
        await sleep(waitMs);
        continue;
      }
    }

    if (!response.ok) throw new Error(`Image download failed (${response.status}): ${entry.id}`);
    return response;
  }

  throw new Error(`Image download failed after retries: ${entry.id}`);
}

interface Manifest {
  version: number;
  entries: unknown[];
}

async function main() {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as Manifest;
  if (manifest.version !== 1 || !Array.isArray(manifest.entries)) {
    throw new Error('Unsupported cover-gallery manifest. Expected version 1 with an entries array.');
  }

  await mkdir(outputDirectory, { recursive: true });
  if (manifest.entries.length === 0) {
    process.stdout.write('Cover gallery is empty. Add reviewed, licensed manifest entries before syncing images.\n');
    return;
  }

  const entries = manifest.entries.map((rawEntry): CoverGalleryEntry => {
    const entry = validateCoverGalleryEntry(rawEntry);
    if (!entry) {
      throw new Error(
        'A gallery entry failed provenance validation. Check provider, source URL, download URL, license, and metadata.',
      );
    }
    return entry;
  });

  const seenIds = new Set<string>();
  const seenFiles = new Set<string>();
  for (const entry of entries) {
    if (seenIds.has(entry.id)) throw new Error(`Duplicate cover-gallery id: ${entry.id}`);
    if (seenFiles.has(entry.file)) throw new Error(`Duplicate cover-gallery output file: ${entry.file}`);
    seenIds.add(entry.id);
    seenFiles.add(entry.file);
  }

  let synced = 0;
  let skipped = 0;
  for (const entry of entries) {
    const outputPath = path.join(outputDirectory, path.basename(entry.file));
    if (!forceSync && (await fileExists(outputPath))) {
      skipped += 1;
      continue;
    }

    if (entry.provider === 'wikimedia' && synced > 0) {
      await sleep(1200);
    }

    const response = await fetchWithRetry(entry);
    const finalHost = new URL(response.url).hostname;
    const expectedHost =
      entry.provider === 'unsplash'
        ? 'images.unsplash.com'
        : entry.provider === 'pexels'
          ? 'images.pexels.com'
          : 'upload.wikimedia.org';
    if (finalHost !== expectedHost) throw new Error(`Image redirected to an unapproved host: ${entry.id}`);

    const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    if (!contentType || !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(contentType)) {
      throw new Error(`Unsupported photo format for ${entry.id}: ${contentType ?? 'unknown'}`);
    }

    const declaredLength = Number(response.headers.get('content-length') ?? 0);
    if (declaredLength > maxDownloadBytes) throw new Error(`Image exceeds 18 MB limit: ${entry.id}`);
    const input = Buffer.from(await response.arrayBuffer());
    if (input.byteLength === 0 || input.byteLength > maxDownloadBytes) {
      throw new Error(`Downloaded image is empty or exceeds 18 MB: ${entry.id}`);
    }

    const metadata = await sharp(input).metadata();
    if (!metadata.width || !metadata.height || metadata.width < 1200 || metadata.height < 650) {
      throw new Error(`Image resolution is too small for a landscape cover: ${entry.id}`);
    }

    await sharp(input)
      .rotate()
      .resize({ width: 2200, height: 1400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(outputPath);

    synced += 1;
    process.stdout.write(`✓ ${entry.id} → ${path.relative(root, outputPath)}\n`);
  }

  process.stdout.write(
    `Synced ${synced} licensed cover image(s) (${skipped} already present). Run pnpm generate:lqips before building.\n`,
  );
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
