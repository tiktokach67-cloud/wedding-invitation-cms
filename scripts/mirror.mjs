import fs from 'node:fs/promises';
import path from 'node:path';

const BASE = 'https://raksmey-pheakdey.vercel.app';
const PUBLIC = path.resolve('raksmey-pheakdey-clone/public');

async function download(relPath) {
  const cleanRel = relPath.startsWith('/') ? relPath.slice(1) : relPath;
  const dest = path.join(PUBLIC, cleanRel);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  const url = `${BASE}/${cleanRel}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn(`[SKIP ${res.status}] ${url}`);
    return null;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(dest, buf);
  return buf;
}

async function main() {
  console.log('Downloading core files...');
  const indexBuf = await download('index.html');
  const indexHtml = indexBuf.toString('utf8');

  const cssBuf = await download('assets/i18n-DctJJAsA.css');
  const cssText = cssBuf.toString('utf8');

  await download('assets/i18n-BP4kNe6N.js');
  await download('assets/main-DM3xDQch.js');
  await download('favicon.svg');
  await download('og.jpg');
  await download('orn/pattern.svg');
  await download('tex/paper-olive.webp');
  await download('tex/paper-cream.webp');
  await download('tex/paper-lining.webp');
  await download('gift/khqr.webp');
  await download('gift/aba.webp');

  // Extract all /assets/... font or asset URLs from CSS
  const assetUrls = new Set();
  for (const m of cssText.matchAll(/url\((['"]?)(\/[^)'"]+)\1\)/g)) {
    assetUrls.add(m[2]);
  }
  for (const m of indexHtml.matchAll(/(?:src|href|srcset|imagesrcset)="([^"]+)"/g)) {
    const val = m[1];
    for (const part of val.split(',')) {
      const u = part.trim().split(/\s+/)[0];
      if (u.startsWith('/') && !u.startsWith('//')) {
        assetUrls.add(u);
      }
    }
  }

  // Story images & core images
  const storyKeys = ['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10','s12'];
  for (const k of storyKeys) {
    assetUrls.add(`/img/${k}-640.webp`);
    assetUrls.add(`/img/${k}-1280.webp`);
  }
  for (const extra of [
    '/img/hero-1280.webp', '/img/hero-2000.webp',
    '/img/hero-m-640.webp', '/img/hero-m-1280.webp', '/img/hero-m-2000.webp',
    '/img/words-640.webp', '/img/words-1280.webp',
    '/img/cozy-640.webp', '/img/cozy-1280.webp', '/img/cozy-2000.webp',
    '/img/pond-640.webp', '/img/pond-1280.webp', '/img/pond-2000.webp',
    '/img/pond-w-1280.webp', '/img/pond-w-2000.webp',
  ]) {
    assetUrls.add(extra);
  }

  // Gallery manifest + images
  const galBuf = await download('img/gallery/gallery.json');
  if (galBuf) {
    const gal = JSON.parse(galBuf.toString('utf8'));
    const items = Array.isArray(gal) ? gal : (gal.items || gal.photos || []);
    for (const item of items) {
      const id = typeof item === 'string' ? item : (item.id || item.name || item.file);
      if (id) {
        assetUrls.add(`/img/gallery/${id}-640.webp`);
        assetUrls.add(`/img/gallery/${id}-1600.webp`);
      }
    }
  }

  const list = [...assetUrls];
  console.log(`Downloading ${list.length} assets in parallel batches...`);
  const BATCH = 12;
  let ok = 0;
  for (let i = 0; i < list.length; i += BATCH) {
    const chunk = list.slice(i, i + BATCH);
    await Promise.all(chunk.map(async (u) => {
      const r = await download(u);
      if (r) ok++;
    }));
  }
  console.log(`Done! Downloaded ${ok}/${list.length} assets into ${PUBLIC}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
