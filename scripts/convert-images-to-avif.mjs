import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';
import sharp from 'sharp';

const root = resolve('.');
const supported = new Set(['.png', '.jpg', '.jpeg', '.webp', '.tif', '.tiff']);
const ignoredDirectories = new Set(['.git', '.github', 'node_modules', 'scripts']);
const responsiveWidths = [160, 240, 336, 480, 600, 720, 960];
const forceRebuild = process.env.FORCE_AVIF_REBUILD === '1';
const encodeEffort = 4;
const socialThumbnailPattern = /(?:^|[-_])(?:thumbnail|thumb)(?:[-_.]|$)/i;

const manifest = [];
let converted = 0;
let skipped = 0;

async function loadPreviousManifest() {
  const map = new Map();
  try {
    const raw = await readFile(join(root, 'asset-manifest.json'), 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.assets)) {
      for (const item of parsed.assets) {
        if (item?.source) map.set(item.source, item);
      }
    }
  } catch {
    // No existing manifest yet or unreadable; rebuild entries cleanly.
  }
  return map;
}

async function fileExistsNonEmpty(filePath) {
  try {
    const info = await stat(filePath);
    return info.isFile() && info.size > 0;
  } catch {
    return false;
  }
}

function toWebPath(absolutePath) {
  return `/${relative(root, absolutePath).split(sep).join('/')}`;
}

function avifOptions(extension) {
  return {
    quality: extension === '.png' ? 74 : 62,
    effort: encodeEffort,
    chromaSubsampling: '4:4:4',
  };
}

async function convertFile(source, previousBySource) {
  const extension = extname(source).toLowerCase();
  const sourceBytes = await readFile(source);
  const sourceHash = createHash('sha256').update(sourceBytes).digest('hex');
  const metadata = await sharp(sourceBytes, { failOn: 'none' }).metadata();
  if (!metadata.width || !metadata.height) return;

  const sourceWebPath = toWebPath(source);
  const prev = previousBySource.get(sourceWebPath);
  const sourceChanged =
    forceRebuild ||
    !prev ||
    prev.width !== metadata.width ||
    prev.height !== metadata.height ||
    (typeof prev.sourceHash === 'string' && prev.sourceHash !== sourceHash);

  const stem = source.slice(0, -extension.length);
  const originalOutput = `${stem}.avif`;
  const options = avifOptions(extension);

  if (!sourceChanged && (await fileExistsNonEmpty(originalOutput))) {
    skipped += 1;
  } else {
    await sharp(sourceBytes, { failOn: 'none' }).avif(options).toFile(originalOutput);
    converted += 1;
  }

  // AVIF remains the format used by the website. Share previews need a broadly
  // supported JPEG, so generate a 1200x630 sidecar for editorial thumbnails only.
  const socialOutput = socialThumbnailPattern.test(source.slice(source.lastIndexOf(sep) + 1))
    ? `${stem}-social.jpg`
    : null;
  if (socialOutput) {
    if (!sourceChanged && (await fileExistsNonEmpty(socialOutput))) {
      skipped += 1;
    } else {
      await sharp(sourceBytes, { failOn: 'none' })
        .rotate()
        .resize(1200, 630, { fit: 'cover', position: 'attention' })
        .toColourspace('srgb')
        .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
        .toFile(socialOutput);
      converted += 1;
    }
  }

  const variants = [];
  for (const width of responsiveWidths) {
    if (width >= metadata.width) continue;
    const output = `${stem}-${width}w.avif`;
    if (!sourceChanged && (await fileExistsNonEmpty(output))) {
      skipped += 1;
    } else {
      await sharp(sourceBytes, { failOn: 'none' })
        .resize({ width, withoutEnlargement: true })
        .avif(options)
        .toFile(output);
      converted += 1;
    }
    variants.push({ width, path: toWebPath(output) });
  }

  manifest.push({
    source: sourceWebPath,
    sourceHash,
    avif: toWebPath(originalOutput),
    ...(socialOutput ? { socialPreview: toWebPath(socialOutput) } : {}),
    width: metadata.width,
    height: metadata.height,
    variants,
  });
}

async function walk(directory, previousBySource) {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.nojekyll') continue;
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const source = join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(source, previousBySource);
    } else if (entry.isFile() && supported.has(extname(entry.name).toLowerCase())) {
      await convertFile(source, previousBySource);
    }
  }
}

await mkdir(join(root, 'scripts'), { recursive: true });
const previousBySource = await loadPreviousManifest();
await walk(root, previousBySource);
manifest.sort((a, b) => a.source.localeCompare(b.source, 'en'));
await writeFile(
  join(root, 'asset-manifest.json'),
  `${JSON.stringify({ site: 'UnrealMind', baseUrl: 'https://cdn.unrealmind.dev', assets: manifest }, null, 2)}\n`
);
console.log(
  `Generated ${converted} AVIF file(s), skipped ${skipped} up-to-date file(s) across ${manifest.length} source image(s).`
);

