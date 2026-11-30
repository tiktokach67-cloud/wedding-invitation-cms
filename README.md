# Wedding Invitation & Admin CMS

Responsive, bilingual (Khmer & English) wedding invitation website with a 12-folder Admin Dashboard and Live Review pane, designed for desktop, tablet, and mobile/cellular networks.

## Features
- **Bilingual Invitation (`/`)**: Khmer (`ខ្មែរ`) & English (`EN`), burgundy & gold theme, 3-fold opening card, countdown, programme, story scroll, interactive lotus pond, photo gallery lightbox, venue map, KHQR/ABA gift QR, and background music.
- **Admin Dashboard (`/admin`)**: Protected by username/password login (`/admin/login`, default `admin` / `admin123`), 12 dedicated per-section folders, Live Review pane (Mobile & Desktop modes), image/audio uploads, and Show/Hide section toggles.

## Quick Local Run
```bash
npm install
npm start
```

## Public Hosting from GitHub (for Cellular / Mobile Access)
Deploy directly from this GitHub repository to Render (free tier) or Railway:
- Start command: `node server.mjs`
- Optional environment variables: `ADMIN_USER`, `ADMIN_PASS`, `PORT`
