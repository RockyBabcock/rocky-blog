import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { validateCoverGalleryEntry } from '../lib/media/cover-gallery-core';

const root = process.cwd();
const manifestPath = path.join(root, 'src/lib/media/cover-gallery.json');
const galleryDirectory = path.join(root, 'public/img/gallery');
const photoExtensions = new Set(['.avif', '.jpg', '.jpeg', '.png', '.webp']);

async function main() {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as { version: number; entries: unknown[] };
  if (manifest.version !== 1 || !Array.isArray(manifest.entries)) {
    throw new Error('Invalid cover gallery manifest: expected version 1 and an entries array.');
  }
  if (manifest.entries.length === 0) throw new Error('The cover gallery manifest is empty.');

  const ids = new Set<string>();
  const files = new Set<string>();
  const expectedFiles = new Set<string>();
  const errors: string[] = [];

  for (const [index, raw] of manifest.entries.entries()) {
    const entry = validateCoverGalleryEntry(raw);
    if (!entry) {
      errors.push(\`Entry \${index + 1} failed provider, source-page, license, author, tag, or date validation.\`);
      continue;
    }
    if (ids.has(entry.id)) errors.push(\`Duplicate gallery id: \${entry.id}\`);
    if (files.has(entry.file)) errors.push(\`Duplicate gallery file: \${entry.file}\`);
    ids.add(entry.id);
    files.add(entry.file);
    expectedFiles.add(path.basename(entry.file));
    try {
      await access(path.join(galleryDirectory, path.basename(entry.file)));
    } catch {
      errors.push(\`Missing local image: \${entry.file} — run pnpm gallery:sync in a network-enabled environment.\`);
    }
  }

  const actualFiles = (await readdir(galleryDirectory)).filter((file) => photoExtensions.has(path.extname(file).toLowerCase()));
  for (const file of actualFiles) {
    if (!expectedFiles.has(file)) errors.push(\`Unregistered image file: /img/gallery/\${file}\`);
  }

  if (errors.length > 0) {
    process.stderr.write(\`Cover gallery verification failed:\\n- \${errors.join('\\n- ')}\\n\`);
    process.exitCode = 1;
    return;
  }

  process.stdout.write(\`Cover gallery verified: \${expectedFiles.size} local photos have valid provenance records.\\n\`);
}

main().catch((error: unknown) => {
  process.stderr.write(\`\${error instanceof Error ? error.message : String(error)}\\n\`);
  process.exitCode = 1;
});
