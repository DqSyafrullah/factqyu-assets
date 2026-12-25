import sharp from 'sharp';
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';

const root = resolve('.');
const supported = new Set(['.png', '.jpg', '.jpeg', '.webp', '.tif', '.tiff']);
const ignoredDirectories = new Set(['.git', '.github', 'node_modules', 'scripts']);
const responsiveWidths = [160, 240, 336, 480, 600, 720, 960];
const manifest = [];
let converted = 0;

function encoderFor(source, extension) {
  return sharp(source, { failOn: 'none' }).avif({
    quality: extension === '.png' ? 74 : 62,
    effort: 6,
    chromaSubsampling: '4:4:4',
  });
}

async function convertFile(source) {
  const extension = extname(source).toLowerCase();
  const metadata = await sharp(source, { failOn: 'none' }).metadata();
  if (!metadata.width || !metadata.height) return;

  const stem = source.slice(0, -extension.length);
  const originalOutput = `${stem}.avif`;
  await encoderFor(source, extension).toFile(originalOutput);
  converted += 1;

  const variants = [];
  for (const width of responsiveWidths) {
    if (width >= metadata.width) continue;
    const output = `${stem}-${width}w.avif`;
    await sharp(source, { failOn: 'none' })
      .resize({ width, withoutEnlargement: true })
      .avif({ quality: extension === '.png' ? 74 : 62, effort: 6, chromaSubsampling: '4:4:4' })
      .toFile(output);
    variants.push({ width, path: `/${relative(root, output).split(sep).join('/')}` });
    converted += 1;
  }

  manifest.push({
    source: `/${relative(root, source).split(sep).join('/')}`,
    avif: `/${relative(root, originalOutput).split(sep).join('/')}`,
    width: metadata.width,
    height: metadata.height,
    variants,
  });
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.nojekyll') continue;
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const source = join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(source);
    } else if (entry.isFile() && supported.has(extname(entry.name).toLowerCase())) {
      await convertFile(source);
    }
  }
}

await mkdir(join(root, 'scripts'), { recursive: true });
await walk(root);
await writeFile(join(root, 'asset-manifest.json'), `${JSON.stringify({ site: 'UnrealMind', baseUrl: 'https://cdn.unrealmind.dev', assets: manifest }, null, 2)}\n`);
console.log(`Generated ${converted} AVIF file(s) from ${manifest.length} source image(s).`);
