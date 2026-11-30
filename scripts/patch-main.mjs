import fs from 'node:fs/promises';
import path from 'node:path';

const mainPath = path.resolve('raksmey-pheakdey-clone/public/assets/main-DM3xDQch.js');
const backupPath = path.resolve('raksmey-pheakdey-clone/scripts/main-DM3xDQch.orig.js');

async function main() {
  let code;
  try {
    code = await fs.readFile(backupPath, 'utf8');
  } catch {
    code = await fs.readFile(mainPath, 'utf8');
    await fs.writeFile(backupPath, code, 'utf8');
  }

  // 1. Patch story renderer cm() to use e.story if provided and support custom n.src
  const oldStory = `function cm(){let e=Z(\`#story-track\`);Q(\`.shot, .story__end\`,e).forEach(e=>e.remove()),sm.forEach((n,r)=>{let i=n.ar===\`2/3\`;e.insertAdjacentHTML(\`beforeend\`,\`
      <figure class="shot \${n.v?\`shot--\`+n.v:\`\`}" style="--ar:\${n.ar};--h:\${i?\`66svh\`:\`54svh\`}">
        <div class="shot__img"><img src="/img/\${n.k}-640.webp" srcset="/img/\${n.k}-640.webp 640w, /img/\${n.k}-1280.webp 1280w" sizes="\${i?\`45vh\`:\`80vh\`}" alt="\${n.en}" loading="lazy" decoding="async"/></div>
        <figcaption><span class="caps">\${$===\`km\`?t(String(r+1).padStart(2,\`0\`)):String(r+1).padStart(2,\`0\`)}</span><span>\${$===\`km\`?n.km:n.en}</span></figcaption>
      </figure>\`)})`;

  const newStory = `function cm(){let s=Z(\`#story-track\`),list=(e.story&&e.story.length)?e.story:sm;Q(\`.shot, .story__end\`,s).forEach(x=>x.remove()),list.forEach((n,r)=>{let i=n.ar===\`2/3\`,imgHtml=n.src?\`<img src="\${n.src}" alt="\${n.en||\'\'}" loading="lazy" decoding="async"/>\`:\`<img src="/img/\${n.k}-640.webp" srcset="/img/\${n.k}-640.webp 640w, /img/\${n.k}-1280.webp 1280w" sizes="\${i?\`45vh\`:\`80vh\`}" alt="\${n.en||\'\'}" loading="lazy" decoding="async"/>\`;s.insertAdjacentHTML(\`beforeend\`,\`
      <figure class="shot \${n.v?\`shot--\`+n.v:\`\`}" style="--ar:\${n.ar};--h:\${i?\`66svh\`:\`54svh\`}">
        <div class="shot__img">\${imgHtml}</div>
        <figcaption><span class="caps">\${$===\`km\`?t(String(r+1).padStart(2,\`0\`)):String(r+1).padStart(2,\`0\`)}</span><span>\${$===\`km\`?n.km:n.en}</span></figcaption>
      </figure>\`)})`;

  if (!code.includes(oldStory)) {
    throw new Error('Could not find oldStory target in main-DM3xDQch.js');
  }
  code = code.replace(oldStory, newStory);

  // Also fix the second `e.insertAdjacentHTML` in cm() since we renamed local `e` to `s`
  const oldStoryEnd = `e.insertAdjacentHTML(\`beforeend\`,\`
    <div class="story__end">`;
  const newStoryEnd = `s.insertAdjacentHTML(\`beforeend\`,\`
    <div class="story__end">`;
  if (!code.includes(oldStoryEnd)) {
    throw new Error('Could not find oldStoryEnd target in main-DM3xDQch.js');
  }
  code = code.replace(oldStoryEnd, newStoryEnd);

  // 2. Patch gallery thumbnail & lightbox to support custom thumb/src URLs
  const oldGalThumb = `a.innerHTML=\`<img src="/img/gallery/\${e.id}-640.webp" alt="" loading="lazy" decoding="async"/>\``;
  const newGalThumb = `a.innerHTML=\`<img src="\${e.thumb||(\`/img/gallery/\${e.id}-640.webp\`)}" alt="" loading="lazy" decoding="async"/>\``;
  if (!code.includes(oldGalThumb)) {
    throw new Error('Could not find oldGalThumb target');
  }
  code = code.replace(oldGalThumb, newGalThumb);

  const oldGalLb = `i.src=\`/img/gallery/\${r.id}-1600.webp\``;
  const newGalLb = `i.src=r.src||\`/img/gallery/\${r.id}-1600.webp\``;
  if (!code.includes(oldGalLb)) {
    throw new Error('Could not find oldGalLb target');
  }
  code = code.replace(oldGalLb, newGalLb);

  // 3. Patch illustrated map in om() to support optional custom venue map image
  const oldLineMap = `Z(\`#line-map\`).innerHTML=fd({houseLabel:rm(\`houseLabel\`),lang:$})`;
  const newLineMap = `Z(\`#line-map\`).innerHTML=e.venueMapCustom?\`<img src="\${e.venueMapCustom}" alt="Map" style="width:100%;height:auto;border-radius:12px;display:block"/>\`:fd({houseLabel:rm(\`houseLabel\`),lang:$})`;
  if (!code.includes(oldLineMap)) {
    throw new Error('Could not find oldLineMap target');
  }
  code = code.replace(oldLineMap, newLineMap);

  // 4. Fix trailing-space bug when extracting last name for lockups & short names
  code = code.replace(/\.split\(` `\)\.pop\(\)/g, '.trim().split(/\\s+/).pop()');

  // 5. Support optional heroCover display names on #hero lockup & English subtitle
  const oldCoverLockup = `if(r===\`cover\`){let r=e.dataset.lockup===\`cover\`?n.km.trim().split(/\\s+/).pop():n.initialKm,a=e.dataset.lockup===\`cover\`?i.km.trim().split(/\\s+/).pop():i.initialKm`;
  const newCoverLockup = `if(r===\`cover\`){let hc=e.dataset.lockup===\`cover\`&&window.__HERO_COVER__;let r=e.dataset.lockup===\`cover\`?(hc?.groomKm||n.km.trim().split(/\\s+/).pop()):n.initialKm,a=e.dataset.lockup===\`cover\`?(hc?.brideKm||i.km.trim().split(/\\s+/).pop()):i.initialKm`;
  if (code.includes(oldCoverLockup)) {
    code = code.replace(oldCoverLockup, newCoverLockup);
  }

  // 6. Clamp audio fade progress so volume never goes < 0 on first rAF frame
  code = code.replace(
    `let s=Math.min(1,(o-i)/1200);`,
    `let s=Math.max(0,Math.min(1,(o-i)/1200));`
  );

  // 7. Support custom venue map image on 3-fold card right wing (triRight)
  const oldTriRight = `c=\`<div class="tri__map">\${fd({houseLabel:rm(\`houseLabel\`),lang:$})}</div>`;
  const newTriRight = `c=\`<div class="tri__map">\${e.venueMapCustom?\`<img src="\${e.venueMapCustom}" alt="Map" style="width:100%;height:auto;border-radius:8px;display:block"/>\`:fd({houseLabel:rm(\`houseLabel\`),lang:$})}</div>`;
  if (code.includes(oldTriRight)) {
    code = code.replace(oldTriRight, newTriRight);
  }

  // 8. Enable smooth scroll (Lenis syncTouch) on mobile & ignoreMobileResize on ScrollTrigger
  const oldLenis = `Yp&&em!==\`low\`&&(hm=new Fu({lerp:.085,wheelMultiplier:.9}),hm.on(\`scroll\`,Y.update),W.ticker.add(e=>hm.raf(e*1e3)),W.ticker.lagSmoothing(0))`;
  const newLenis = `!Jp&&(Y.config({ignoreMobileResize:!0}),hm=new Fu({lerp:Yp?.085:.11,wheelMultiplier:.9,syncTouch:!0,touchMultiplier:1.15}),hm.on(\`scroll\`,Y.update),W.ticker.add(e=>hm.raf(e*1e3)),W.ticker.lagSmoothing(0))`;
  if (code.includes(oldLenis)) {
    code = code.replace(oldLenis, newLenis);
  }

  await fs.writeFile(mainPath, code, 'utf8');
  console.log('Successfully patched main-DM3xDQch.js (story, gallery, venue map).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
