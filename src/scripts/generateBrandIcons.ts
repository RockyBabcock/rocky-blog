import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { rbOutline } from '../lib/brand';

function icon(radius: number) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="192" height="192">
  <rect width="48" height="48" rx="${radius}" fill="#123c37"/>
  <path transform="translate(4 9)" fill="#fff8e6" fill-rule="evenodd" d="${rbOutline}"/>
  <circle cx="38" cy="39" r="2.6" fill="#ffb471"/>
</svg>\n`);
}

// ICO directory with embedded PNGs for normal and high-density browser tabs.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => sharp(icon(10)).resize(size).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * images.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = header.length;
images.forEach((image, i) => {
  const pos = 6 + 16 * i;
  header[pos] = header[pos + 1] = sizes[i];
  header.writeUInt16LE(1, pos + 4);
  header.writeUInt16LE(32, pos + 6);
  header.writeUInt32LE(image.length, pos + 8);
  header.writeUInt32LE(offset, pos + 12);
  offset += image.length;
});
await writeFile('public/favicon.ico', Buffer.concat([header, ...images]));
await writeFile('public/favicon.svg', icon(10));
await sharp(icon(0)).resize(180).png().toFile('public/apple-touch-icon.png');
