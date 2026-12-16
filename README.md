# Grand Theft Anthro 🏦
### Live AR Heist Game — UChicago Anthropology, Haskell Hall

A mobile web heist game for the departmental holiday party. Players wear victim QR stickers and roam Haskell Hall. Scan a victim's sticker to get their office location, then walk there and scan the door to rob them. Loot is randomized. Everyone competes on a live leaderboard.

**No app download.** Players open a link on their phone.

---

## How the game works

```
1. Each player wears a printed QR sticker on their shirt
2. Player A scans Player B's sticker  →  learns B's office location
3. Player A walks to that office and scans the door QR code
4. Random loot drops into Player A's wallet ($500–$20,000 depending on the room)
5. Player A cannot rob Player B again (but Player C still can)
6. The leaderboard updates in real time for everyone
7. Most money at the end wins the prize
```

---

## Setup checklist

### Step 1 — Create your Supabase database (free, ~10 minutes)

You need this for the live leaderboard and shared game state.

1. Go to **[supabase.com](https://supabase.com)** → Sign up for free
2. Click **"New project"**, name it `grand-theft-anthro`, choose a region, set a password
3. Wait ~2 minutes for it to provision
4. Go to the **SQL Editor** (left sidebar) and run this SQL:

```sql
-- Player scores
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  emoji TEXT DEFAULT '🎭',
  total_loot INTEGER DEFAULT 0,
  last_active TIMESTAMPTZ DEFAULT NOW()
);

-- Heist log
CREATE TABLE heists (
  id SERIAL PRIMARY KEY,
  robber_id TEXT NOT NULL,
  victim_id TEXT NOT NULL,
  room_id TEXT NOT NULL,
  loot INTEGER NOT NULL,
  flavor TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable live leaderboard updates
ALTER TABLE players REPLICA IDENTITY FULL;

-- Open access for party game (fine for temporary use)
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE heists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow all" ON players FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow all" ON heists FOR ALL USING (true) WITH CHECK (true);
```

5. Go to **Project Settings → API** and copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public key** (long string starting with `eyJ…`)

6. Open `js/db.js` in this project and paste them here:
```javascript
const SUPABASE_URL      = "https://YOUR_PROJECT.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_ANON_KEY_HERE";
```

---

### Step 2 — Deploy to GitHub Pages (free, ~5 minutes)

1. Create a free account at **[github.com](https://github.com)**
2. Click **+** → **New repository** → name it `gta-anthro` → Public → Create
3. Upload all files from this folder (drag them into the GitHub web interface)
   - Make sure `logo.png`, `index.html`, `play.html`, `leaderboard.html`, `admin.html`, `room.html` are at the root
   - `css/style.css`, `js/data.js`, `js/db.js` in their folders
4. Go to **Settings → Pages → Source: Deploy from branch → main / (root) → Save**
5. After 1–2 minutes your site is live at:
   `https://YOUR-USERNAME.github.io/gta-anthro/`

---

### Step 3 — Generate and print QR codes

1. Open `https://YOUR-USERNAME.github.io/gta-anthro/admin.html`
2. Enter your GitHub Pages URL in the box
3. Click **Generate QR Codes**
4. Click **Print victim stickers only** — these go on players' shirts
5. Click **Print door codes only** — these get taped to room doors in Haskell

**Victim stickers** (pink label): Print on sticker paper if possible, or regular paper + name badge holders.
**Door codes** (blue label): Print on cardstock, tape to the actual door/doorframe of each room.

---

### Step 4 — Day of the party

**Before guests arrive:**
- [ ] Tape door QR codes to their corresponding rooms in Haskell Hall
- [ ] Set up the leaderboard on a TV or laptop: open `leaderboard.html` on a browser
- [ ] Have victim stickers ready to hand out at the door
- [ ] Post the game entry QR code (linking to `index.html`) at the entrance

**When guests arrive:**
- Each person scans the entry QR → selects their name → gets their game screen
- Hand them their victim sticker to wear

**During the party:**
- Encourage people to roam the building (the whole point!)
- The leaderboard auto-updates as heists happen
- You can monitor everything from `admin.html`

---

## Customizing players and rooms

### Adding new players

Open `js/data.js`. Find the `PLAYERS` array and add a new entry:

```javascript
{ id: "player_UNIQUE_ID",   // must be unique, no spaces
  name: "Full Name",
  roomId: "H201",           // must match a ROOMS id
  emoji: "🎓",
  floor: "Second Floor"
},
```

Then re-upload `js/data.js` to GitHub. Re-generate QR codes from the admin page.

### Changing loot amounts

In `js/data.js`, find the room you want to adjust in the `ROOMS` array and change `min` and `max`.

Note: **Trilbe's office (H 112)** currently has the highest loot range ($5,000–$20,000) as a fun easter egg. Feel free to adjust!

### Removing players

Delete their entry from the `PLAYERS` array in `js/data.js`. Re-upload. If they already have a score in Supabase, use the Admin panel to reset them.

---

## Files explained

```
gta-anthro/
├── index.html          Player entry screen (pick your identity)
├── play.html           Main game: scan QRs, track wallet, see heist log
├── leaderboard.html    Live leaderboard — show on a TV
├── admin.html          Organizer panel: generate QR codes, reset game
├── room.html           Fallback page when a door QR is scanned outside the app
├── logo.png            The Grand Theft Anthro logo
├── css/
│   └── style.css       All styling (GTA Vice City night aesthetic)
└── js/
    ├── data.js         ← EDIT THIS: all players and rooms
    ├── db.js           ← EDIT THIS: paste your Supabase credentials
    └── (no other files needed)
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Leaderboard not updating | Make sure Supabase credentials are in `db.js` and re-uploaded |
| Camera won't open | Site must be on HTTPS (GitHub Pages is). Allow camera in browser prompt |
| QR code not recognized | Try better lighting. Hold phone steadier. QR should fill the reticle |
| Player can't find their name | Check spelling in `data.js` or add them manually |
| Wrong room error | Player scanned the right victim but went to the wrong room — the door QR must match |
| Supabase SQL error on schema | Make sure you ran the entire SQL block, not just part of it |

---

## Technical stack

- **[Supabase](https://supabase.com)** (free tier) — Postgres database + real-time subscriptions
- **[jsQR](https://github.com/cozmo/jsQR)** — QR code reading from camera feed
- **[QRCode.js](https://github.com/soldair/node-qrcode)** — QR code generation in the admin panel
- **Google Fonts** — Rajdhani (UI), Pricedown (GTA display)
- **GitHub Pages** — free hosting

No server required beyond Supabase. All game logic runs in the browser.

---

*Grand Theft Anthro — UChicago Department of Anthropology Holiday Party*
*Stay criminal, stay curious.*
