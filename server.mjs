import express from 'express';
import compression from 'compression';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
const DATA_DIR = path.join(__dirname, 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const DEFAULT_CONFIG_PATH = path.join(DATA_DIR, 'default-config.json');
const AUTH_PATH = path.join(DATA_DIR, 'auth.json');

await fs.mkdir(UPLOADS_DIR, { recursive: true });
await fs.mkdir(DATA_DIR, { recursive: true });

// --- Cloud Persistence (GitHub cms-data branch, so Render free-tier restarts/deploys keep admin edits) ---
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_REPO = process.env.GITHUB_REPO || 'tiktokach67-cloud/wedding-invitation-cms';
const GITHUB_DATA_BRANCH = process.env.GITHUB_DATA_BRANCH || 'cms-data';
const ghWriteQueue = new Map();

async function ghApi(apiPath, opts = {}) {
  const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}${apiPath}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'wedding-invitation-cms',
      ...(opts.headers || {})
    }
  });
  return res;
}

async function ensureDataBranch() {
  if (!GITHUB_TOKEN) return false;
  const check = await ghApi(`/git/ref/heads/${GITHUB_DATA_BRANCH}`);
  if (check.ok) return true;
  if (check.status !== 404) return false;
  const mainRef = await ghApi('/git/ref/heads/main');
  if (!mainRef.ok) return false;
  const mainData = await mainRef.json();
  const created = await ghApi('/git/refs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref: `refs/heads/${GITHUB_DATA_BRANCH}`, sha: mainData.object.sha })
  });
  return created.ok || created.status === 422;
}

async function ghGetFile(repoPath) {
  if (!GITHUB_TOKEN) return null;
  const res = await ghApi(`/contents/${repoPath}?ref=${encodeURIComponent(GITHUB_DATA_BRANCH)}`);
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || !data.content) return null;
  return { sha: data.sha, buffer: Buffer.from(data.content, 'base64') };
}

function ghPutFile(repoPath, buffer, message) {
  if (!GITHUB_TOKEN) return Promise.resolve(false);
  const prev = ghWriteQueue.get(repoPath) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    try {
      await ensureDataBranch();
      let sha;
      const existing = await ghApi(`/contents/${repoPath}?ref=${encodeURIComponent(GITHUB_DATA_BRANCH)}`);
      if (existing.ok) {
        const meta = await existing.json();
        sha = meta.sha;
      }
      const res = await ghApi(`/contents/${repoPath}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          content: buffer.toString('base64'),
          branch: GITHUB_DATA_BRANCH,
          ...(sha ? { sha } : {})
        })
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        console.error(`[cloud-sync] Failed to save ${repoPath}: ${res.status} ${txt}`);
        return false;
      }
      return true;
    } catch (err) {
      console.error(`[cloud-sync] Error saving ${repoPath}:`, err.message);
      return false;
    }
  });
  ghWriteQueue.set(repoPath, next);
  return next;
}

async function initCloudPersistence() {
  if (!GITHUB_TOKEN) return;
  try {
    const ok = await ensureDataBranch();
    if (!ok) {
      console.warn('[cloud-sync] Could not access or create cms-data branch; using local disk.');
      return;
    }
    const remoteCfg = await ghGetFile('data/config.json');
    if (remoteCfg) {
      await fs.writeFile(CONFIG_PATH, remoteCfg.buffer);
      console.log('[cloud-sync] Loaded data/config.json from cms-data branch');
    } else {
      const localCfg = await fs.readFile(CONFIG_PATH).catch(() => null);
      if (localCfg) await ghPutFile('data/config.json', localCfg, 'CMS: seed initial config');
    }
    const remoteAuth = await ghGetFile('data/auth.json');
    if (remoteAuth) {
      await fs.writeFile(AUTH_PATH, remoteAuth.buffer);
      console.log('[cloud-sync] Loaded data/auth.json from cms-data branch');
    }
  } catch (err) {
    console.error('[cloud-sync] Startup sync error:', err.message);
  }
}

await initCloudPersistence();

// --- Password & Session Helpers ---
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = String(stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

async function readAuth() {
  try {
    const raw = await fs.readFile(AUTH_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    const defaultUser = process.env.ADMIN_USER || 'admin';
    const defaultPass = process.env.ADMIN_PASS || 'admin123';
    const authData = {
      username: defaultUser,
      passwordHash: hashPassword(defaultPass),
      sessionSecret: crypto.randomBytes(32).toString('hex'),
      updatedAt: new Date().toISOString()
    };
    await fs.writeFile(AUTH_PATH, JSON.stringify(authData, null, 2), 'utf8');
    return authData;
  }
}

async function writeAuth(authData) {
  const json = JSON.stringify(authData, null, 2);
  await fs.writeFile(AUTH_PATH, json, 'utf8');
  await ghPutFile('data/auth.json', Buffer.from(json, 'utf8'), 'CMS: update admin credentials');
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

function signToken(payloadObj, secret) {
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token, secret) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

async function getSession(req) {
  const auth = await readAuth();
  const cookies = parseCookies(req);
  const token = cookies.admin_session;
  const data = verifyToken(token, auth.sessionSecret);
  if (!data || data.u !== auth.username) return null;
  return { username: auth.username, auth };
}

function setSessionCookie(req, res, username, secret) {
  const token = signToken(
    { u: username, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
    secret
  );
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const secureFlag = isHttps ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `admin_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${secureFlag}; Max-Age=${7 * 24 * 60 * 60}`
  );
}

function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    'admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
  );
}

async function requireAdminApi(req, res, next) {
  try {
    const session = await getSession(req);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized. Please log in.' });
    }
    req.adminSession = session;
    next();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Initialize auth.json on startup
await readAuth();

const app = express();
app.set('trust proxy', 1);
app.use(compression());
app.use(express.json({ limit: '15mb' }));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.webp';
    const base = path
      .basename(file.originalname || 'image', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

const uploadAudio = multer({
  storage,
  limits: { fileSize: 30 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const okExt = ['.mp3', '.wav', '.m4a', '.ogg', '.aac', '.webm', '.flac'].includes(ext);
    if ((file.mimetype && file.mimetype.startsWith('audio/')) || okExt) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files (.mp3, .m4a, .wav, .ogg, .aac) are allowed'));
    }
  }
});

function normalizeConfig(cfg) {
  if (cfg?.site?.couple?.groom) {
    cfg.site.couple.groom.km = String(cfg.site.couple.groom.km || '').trim();
    cfg.site.couple.groom.en = String(cfg.site.couple.groom.en || '').trim();
  }
  if (cfg?.site?.couple?.bride) {
    cfg.site.couple.bride.km = String(cfg.site.couple.bride.km || '').trim();
    cfg.site.couple.bride.en = String(cfg.site.couple.bride.en || '').trim();
  }
  return cfg;
}

async function readConfig() {
  try {
    const raw = await fs.readFile(CONFIG_PATH, 'utf8');
    return normalizeConfig(JSON.parse(raw));
  } catch {
    const raw = await fs.readFile(DEFAULT_CONFIG_PATH, 'utf8');
    await fs.writeFile(CONFIG_PATH, raw, 'utf8');
    return normalizeConfig(JSON.parse(raw));
  }
}

async function writeConfig(cfg) {
  normalizeConfig(cfg);
  const json = JSON.stringify(cfg, null, 2);
  await fs.writeFile(CONFIG_PATH, json, 'utf8');
  return ghPutFile('data/config.json', Buffer.from(json, 'utf8'), 'CMS: update site config');
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildI18nModule(cfg) {
  const siteWithExtras = {
    ...cfg.site,
    story: cfg.story || [],
    venueMapCustom: cfg.images?.venueMapCustom || ''
  };
  const i18nData = cfg.i18n || {};

  return `var e=${JSON.stringify(siteWithExtras)},t=${JSON.stringify(i18nData)},n=["០","១","២","៣","៤","៥","៦","៧","៨","៩"],r=e=>String(e).replace(/[0-9]/g,e=>n[e]),i=["មករា","កុម្ភៈ","មីនា","មេសា","ឧសភា","មិថុនា","កក្កដា","សីហា","កញ្ញា","តុលា","វិច្ឆិកា","ធ្នូ"],a=["អាទិត្យ","ច័ន្ទ","អង្គារ","ពុធ","ព្រហស្បតិ៍","សុក្រ","សៅរ៍"];function o(e){let t=new Date(e),n=new Date(t.getTime()+(420+t.getTimezoneOffset())*6e4);return{y:n.getFullYear(),m:n.getMonth(),day:n.getDate(),wd:n.getDay(),h:n.getHours(),min:n.getMinutes()}}function s(e,t){let n=o(e);if(t==="km")return{weekday:"ថ្ងៃ"+a[n.wd],date:"ទី"+r(n.day)+" ខែ"+i[n.m]+" ឆ្នាំ"+r(n.y),time:"ម៉ោង "+r((n.h+11)%12+1)+":"+r(String(n.min).padStart(2,"0"))+" "+(n.h<12?"ព្រឹក":n.h===12?"ថ្ងៃត្រង់":n.h<16?"រសៀល":n.h<19?"ល្ងាច":"យប់"),short:r(String(n.day).padStart(2,"0"))+" · "+r(String(n.m+1).padStart(2,"0"))+" · "+r(n.y),weekdayShort:a[n.wd],day:r(String(n.day).padStart(2,"0")),month:i[n.m],year:r(n.y)};let s=new Date(Date.UTC(n.y,n.m,n.day));return{weekday:s.toLocaleDateString("en-GB",{weekday:"long",timeZone:"UTC"}),date:s.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}),time:((n.h+11)%12+1)+":"+String(n.min).padStart(2,"0")+" "+(n.h<12?"AM":"PM"),short:String(n.day).padStart(2,"0")+" · "+String(n.m+1).padStart(2,"0")+" · "+n.y,weekdayShort:s.toLocaleDateString("en-GB",{weekday:"short",timeZone:"UTC"}),day:String(n.day).padStart(2,"0"),month:s.toLocaleDateString("en-GB",{month:"short",timeZone:"UTC"}),year:String(n.y)}}export{e as i,r as n,t as r,s as t};`;
}

// --- Auth API Routes ---
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const auth = await readAuth();
    if (
      String(username || '').trim() !== auth.username ||
      !verifyPassword(String(password || ''), auth.passwordHash)
    ) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    setSessionCookie(req, res, auth.username, auth.sessionSecret);
    res.json({ ok: true, username: auth.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAdminApi, (req, res) => {
  res.json({ ok: true, username: req.adminSession.username, persistent: Boolean(GITHUB_TOKEN) });
});

app.post('/api/auth/update', requireAdminApi, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body || {};
    const auth = req.adminSession.auth;

    if (!verifyPassword(String(currentPassword || ''), auth.passwordHash)) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const cleanUser = String(newUsername || '').trim();
    if (cleanUser && cleanUser.length < 2) {
      return res.status(400).json({ error: 'Username must be at least 2 characters' });
    }
    if (newPassword && String(newPassword).length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters' });
    }

    if (cleanUser) auth.username = cleanUser;
    if (newPassword) auth.passwordHash = hashPassword(String(newPassword));
    auth.updatedAt = new Date().toISOString();

    await writeAuth(auth);
    setSessionCookie(req, res, auth.username, auth.sessionSecret);
    res.json({ ok: true, username: auth.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Protected Admin Config & Upload API Routes ---
app.get('/api/config', requireAdminApi, async (_req, res) => {
  try {
    const cfg = await readConfig();
    res.set('Cache-Control', 'no-store');
    res.json(cfg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/config', requireAdminApi, async (req, res) => {
  try {
    const incoming = req.body;
    if (!incoming || !incoming.site || !incoming.i18n || !incoming.images) {
      return res.status(400).json({ error: 'Invalid config payload' });
    }
    const synced = await writeConfig(incoming);
    res.json({ ok: true, config: incoming, persistent: synced });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reset', requireAdminApi, async (_req, res) => {
  try {
    const raw = await fs.readFile(DEFAULT_CONFIG_PATH, 'utf8');
    const cfg = JSON.parse(raw);
    await writeConfig(cfg);
    res.json({ ok: true, config: cfg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/upload', requireAdminApi, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded' });
  }
  if (GITHUB_TOKEN) {
    const buf = await fs.readFile(req.file.path);
    await ghPutFile(`public/uploads/${req.file.filename}`, buf, `CMS: upload ${req.file.filename}`);
  }
  res.json({
    ok: true,
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename
  });
});

app.post('/api/upload-audio', requireAdminApi, uploadAudio.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file uploaded' });
  }
  if (GITHUB_TOKEN) {
    const buf = await fs.readFile(req.file.path);
    await ghPutFile(`public/uploads/${req.file.filename}`, buf, `CMS: upload audio ${req.file.filename}`);
  }
  res.json({
    ok: true,
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename
  });
});

// Dynamic ES module for invitation data & translations
app.get('/assets/i18n-BP4kNe6N.js', async (_req, res) => {
  try {
    const cfg = await readConfig();
    res.set('Content-Type', 'application/javascript; charset=utf-8');
    res.set('Cache-Control', 'no-store');
    res.send(buildI18nModule(cfg));
  } catch (err) {
    res.status(500).send(`console.error(${JSON.stringify(err.message)});`);
  }
});

// Dynamic Gallery JSON
app.get('/img/gallery/gallery.json', async (_req, res) => {
  try {
    const cfg = await readConfig();
    res.set('Cache-Control', 'no-store');
    res.json(cfg.gallery || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Dynamic Invitation Index HTML (injects updated images & title/meta/OG tags)
app.get(['/', '/index.html'], async (req, res) => {
  try {
    const [cfg, rawHtml] = await Promise.all([
      readConfig(),
      fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8')
    ]);
    const imgs = cfg.images || {};
    const groomKm = cfg.site?.couple?.groom?.km || '';
    const brideKm = cfg.site?.couple?.bride?.km || '';
    const groomEn = cfg.site?.couple?.groom?.en || '';
    const brideEn = cfg.site?.couple?.bride?.en || '';
    const kickerKm = cfg.i18n?.km?.kicker || 'សិរីសួស្តីអាពាហ៍ពិពាហ៍';
    const inviteKm = cfg.i18n?.km?.inviteTo || 'សូមគោរពអញ្ជើញ';
    const origin = `${req.protocol}://${req.get('host')}`;
    const ogTitle = cfg.og?.title || `${kickerKm} · ${groomKm} & ${brideKm}`;
    const ogDesc = cfg.og?.description || `${inviteKm} · You are warmly invited to the wedding of ${groomEn} & ${brideEn}`;
    const rawOgImg = imgs.ogImage || imgs.heroDesktop || '/og.jpg';
    const ogImageUrl = /^https?:\/\//i.test(rawOgImg) ? rawOgImg : `${origin}${rawOgImg.startsWith('/') ? '' : '/'}${rawOgImg}`;

    const heroCover = cfg.heroCover || {};
    const sections = cfg.sections || {};
    const hiddenCss = ['words', 'couple', 'countdown', 'programme', 'story', 'pond', 'gallery', 'venue', 'gift']
      .filter((id) => sections[id] === false)
      .map((id) => `#${id}{display:none!important;}`)
      .join('');

    let html = rawHtml;
    const headInject = [
      hiddenCss ? `<style>${hiddenCss}</style>` : '',
      `<script>window.__HERO_COVER__=${JSON.stringify({
        groomKm: String(heroCover.groomKm || '').trim(),
        brideKm: String(heroCover.brideKm || '').trim()
      })};</script>`
    ].filter(Boolean).join('\n  ');
    html = html.replace('</head>', `  ${headInject}\n</head>`);
    html = html.replace(
      /<title>[\s\S]*?<\/title>/,
      `<title>${escapeHtml(kickerKm)} · ${escapeHtml(groomKm)} &amp; ${escapeHtml(brideKm)}</title>`
    );
    html = html.replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${escapeHtml(ogDesc)}" />`
    );
    html = html.replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`
    );
    html = html.replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${escapeHtml(ogDesc)}" />`
    );
    html = html.replace(
      /<meta property="og:image" content="[^"]*" \/>/,
      `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`
    );
    html = html.replace(
      /<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${escapeHtml(origin)}/" />`
    );

    const replaceImg = (pattern, newUrl) => {
      if (!newUrl) return;
      html = html.replace(pattern, newUrl);
    };

    if (imgs.heroMobile) {
      replaceImg(/\/img\/hero-m-640\.webp 640w, \/img\/hero-m-1280\.webp 1280w, \/img\/hero-m-2000\.webp 2000w/g, escapeHtml(imgs.heroMobile));
    }
    if (imgs.heroDesktop) {
      replaceImg(/\/img\/hero-1280\.webp 1280w, \/img\/hero-2000\.webp 2000w/g, escapeHtml(imgs.heroDesktop));
      replaceImg(/\/img\/hero-2000\.webp/g, escapeHtml(imgs.heroDesktop));
    }
    if (imgs.words) {
      replaceImg(/\/img\/words-640\.webp 640w, \/img\/words-1280\.webp 1280w/g, escapeHtml(imgs.words));
      replaceImg(/\/img\/words-1280\.webp/g, escapeHtml(imgs.words));
    }
    if (imgs.couple) {
      replaceImg(/\/img\/cozy-640\.webp 640w, \/img\/cozy-1280\.webp 1280w, \/img\/cozy-2000\.webp 2000w/g, escapeHtml(imgs.couple));
      replaceImg(/\/img\/cozy-1280\.webp 1280w, \/img\/cozy-2000\.webp 2000w/g, escapeHtml(imgs.couple));
      replaceImg(/\/img\/cozy-1280\.webp/g, escapeHtml(imgs.couple));
    }
    if (imgs.pondLandscape) {
      replaceImg(/\/img\/pond-w-1280\.webp 1280w, \/img\/pond-w-2000\.webp 2000w/g, escapeHtml(imgs.pondLandscape));
    }
    if (imgs.pondPortrait) {
      replaceImg(/\/img\/pond-640\.webp 640w, \/img\/pond-1280\.webp 1280w, \/img\/pond-2000\.webp 2000w/g, escapeHtml(imgs.pondPortrait));
      replaceImg(/\/img\/pond-1280\.webp/g, escapeHtml(imgs.pondPortrait));
    }

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('Cache-Control', 'no-store');
    res.send(html);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Admin Login & Dashboard Routes
app.get(['/admin/login', '/admin/login/'], async (req, res) => {
  const session = await getSession(req);
  if (session) return res.redirect('/admin');
  res.set('Cache-Control', 'no-store');
  res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
});

app.get(['/admin', '/admin/', '/admin.html'], async (req, res) => {
  const session = await getSession(req);
  if (!session) return res.redirect('/admin/login');
  res.set('Cache-Control', 'no-store');
  res.sendFile(path.join(PUBLIC_DIR, 'admin.html'));
});

// Restore uploaded media from cms-data branch on-demand after Render restarts
app.get('/uploads/:filename', async (req, res, next) => {
  const safeName = path.basename(req.params.filename || '');
  if (!safeName) return next();
  const localPath = path.join(UPLOADS_DIR, safeName);
  try {
    await fs.access(localPath);
    return next();
  } catch {
    if (!GITHUB_TOKEN) return next();
    const remote = await ghGetFile(`public/uploads/${safeName}`);
    if (!remote) return next();
    await fs.writeFile(localPath, remote.buffer);
    return res.sendFile(localPath);
  }
});

// Static assets (cached 7 days for fast mobile repeat loads; dynamic routes above use no-store)
app.use(express.static(PUBLIC_DIR, {
  setHeaders(res, filePath) {
    // Hashed build files never change -> long cache; everything else revalidates via ETag
    if (/[\\/]assets[\\/]/.test(filePath)) res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    else res.setHeader('Cache-Control', 'no-cache');
  }
}));

// Multer / error handler
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || 'Server error' });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Wedding Invitation Clone running at http://localhost:${PORT}`);
  console.log(`Admin Dashboard running at         http://localhost:${PORT}/admin`);
});
