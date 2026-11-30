import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve('raksmey-pheakdey-clone');

async function main() {
  // Load original i18n module by stripping the modulepreload polyfill (which touches document)
  const rawI18n = await fs.readFile(path.join(root, 'public/assets/i18n-BP4kNe6N.js'), 'utf8');
  const startVar = rawI18n.indexOf('var e=');
  const pureModule = rawI18n.slice(startVar);
  const tmpFile = path.join(root, 'scripts/_tmp_i18n.mjs');
  await fs.writeFile(tmpFile, pureModule, 'utf8');
  const mod = await import(pathToFileURL(tmpFile).href);
  await fs.unlink(tmpFile);

  const gallery = JSON.parse(
    await fs.readFile(path.join(root, 'public/img/gallery/gallery.json'), 'utf8')
  );

  const defaultConfig = {
    site: mod.i,
    i18n: mod.r,
    images: {
      heroDesktop: '/img/hero-2000.webp',
      heroMobile: '/img/hero-m-1280.webp',
      words: '/img/words-1280.webp',
      couple: '/img/cozy-1280.webp',
      pondPortrait: '/img/pond-1280.webp',
      pondLandscape: '/img/pond-w-2000.webp',
      venueMapCustom: ''
    },
    story: [
      { k: 's2', src: '/img/s2-1280.webp', ar: '3/2', km: 'ប្រាសាទអង្គរវត្ត', en: 'Angkor Wat', v: 'up' },
      { k: 's3', src: '/img/s3-1280.webp', ar: '2/3', km: 'វាលស្មៅលានជល់ដំរី', en: 'The Elephant Terrace lawn', v: 'down' },
      { k: 's4', src: '/img/s4-1280.webp', ar: '3/2', km: 'ស្នាមញញឹម', en: 'Shared laughter', v: '' },
      { k: 's1', src: '/img/s1-1280.webp', ar: '3/2', km: 'ដើមឈើចំណាស់', en: 'Beneath the old rain tree', v: 'up' },
      { k: 's5', src: '/img/s5-1280.webp', ar: '3/2', km: 'ស្ពានឈើបុរាណ', en: 'The old wooden bridge', v: 'down' },
      { k: 's6', src: '/img/s6-1280.webp', ar: '2/3', km: 'ជណ្ដើរឈើបុរាណ', en: 'The old wooden stairs', v: 'up' },
      { k: 's7', src: '/img/s7-1280.webp', ar: '3/2', km: 'ផ្ទះឈើបុរាណ', en: 'The traditional wooden house', v: '' },
      { k: 's8', src: '/img/s8-1280.webp', ar: '3/2', km: 'សួនផ្កា', en: 'In the garden', v: 'down' },
      { k: 's9', src: '/img/s9-1280.webp', ar: '3/2', km: 'ប្រទីបផ្កាឈូក', en: 'Lotus lanterns', v: 'up' },
      { k: 's10', src: '/img/s10-1280.webp', ar: '3/2', km: 'នាពេលសាយ័ណ្ហ', en: 'At dusk', v: '' },
      { k: 's12', src: '/img/s12-1280.webp', ar: '2/3', km: 'ពន្លឺភ្លើងទៀន', en: 'By candlelight', v: 'down' }
    ],
    gallery: gallery.map((item) => ({
      id: item.id,
      w: item.w,
      h: item.h,
      thumb: `/img/gallery/${item.id}-640.webp`,
      src: `/img/gallery/${item.id}-1600.webp`
    }))
  };

  await fs.mkdir(path.join(root, 'data'), { recursive: true });
  await fs.writeFile(
    path.join(root, 'data/default-config.json'),
    JSON.stringify(defaultConfig, null, 2),
    'utf8'
  );
  await fs.writeFile(
    path.join(root, 'data/config.json'),
    JSON.stringify(defaultConfig, null, 2),
    'utf8'
  );
  console.log('Generated data/default-config.json and data/config.json successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
