/**
 * GRAND THEFT ANTHRO — Haskell Hall Data
 *
 * ROOMS: spaces in Haskell Hall that can be robbed.
 * Each room has a unique `id` (used in QR codes), a display name,
 * a floor, and a loot range (min/max dollars, rolled randomly on each scan).
 *
 * PLAYERS: people who wear victim stickers.
 * Each player links to their real Haskell office room.
 *
 * ── HOW TO EDIT ──────────────────────────────────────────────────────────────
 * To add a player: copy any PLAYERS entry, give it a new unique id,
 *   fill in name, roomId (must match a ROOMS id), and emoji.
 * To remove a player: delete their entry from PLAYERS.
 * To change loot ranges: edit min/max in the relevant ROOMS entry.
 * After editing, re-upload to GitHub and re-generate QR codes (admin page).
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── ROOMS ────────────────────────────────────────────────────────────────────
// Each room QR code is printed and taped to the actual door in Haskell Hall.

const ROOMS = [
  // BASEMENT
  { id: "H001",  name: "H 001 — Grad Student Lab",         floor: "Basement",    type: "Lab",       min: 500,   max: 2500  },
  { id: "H001A", name: "H 001A — Grad Student Lab Annex",  floor: "Basement",    type: "Lab",       min: 200,   max: 1200  },
  { id: "H002",  name: "H 002 — Dietler Lab",              floor: "Basement",    type: "Lab",       min: 1000,  max: 5000  },
  { id: "H006",  name: "H 006 — Newman Lab",               floor: "Basement",    type: "Lab",       min: 800,   max: 3500  },
  { id: "H006A", name: "H 006A — Newman Lab Annex",        floor: "Basement",    type: "Lab",       min: 300,   max: 1500  },
  { id: "H016",  name: "H 016 — Dietler Lab 2",            floor: "Basement",    type: "Lab",       min: 900,   max: 4000  },
  { id: "H027",  name: "H 027 — Physical Anthro Lab",      floor: "Basement",    type: "Lab",       min: 9000,  max: 15000  },

  // FIRST FLOOR
  { id: "H101",  name: "H 101 — Registrar Classroom",      floor: "First Floor", type: "Classroom", min: 500,   max: 3000  },
  { id: "H102",  name: "H 102 — Department Storage",       floor: "First Floor", type: "Storage",   min: 100,   max: 600   },
  { id: "H105",  name: "H 105 — Fernandez Office",         floor: "First Floor", type: "Office",    min: 1500,  max: 6000  },
  { id: "H109",  name: "H 109 — Admin Office",             floor: "First Floor", type: "Office",    min: 400,   max: 2000  },
  { id: "H112",  name: "H 112 — Faculty Affairs (Trilbe!)",floor: "First Floor", type: "Office",    min: 10000,  max: 20000 },
  { id: "H115",  name: "H 115 — Copy Room",                floor: "First Floor", type: "Office",    min: 50,    max: 400   },
  { id: "H116",  name: "H 116 — Department Chair",         floor: "First Floor", type: "Office",    min: 9000,  max: 15000 },
  { id: "H119",  name: "H 119 — Student Affairs",          floor: "First Floor", type: "Office",    min: 400,   max: 2000  },
  { id: "H125",  name: "H 125 — Carr Office",              floor: "First Floor", type: "Office",    min: 1500,  max: 7000  },
  { id: "H131",  name: "H 131 — Dietler Office",           floor: "First Floor", type: "Office",    min: 1500,  max: 7000  },
  { id: "H134",  name: "H 134 — Faculty Office (vacant)",  floor: "First Floor", type: "Office",    min: 200,   max: 1500  },
  { id: "H135",  name: "H 135 — Kolata Office",            floor: "First Floor", type: "Office",    min: 1500,  max: 7000  },
  { id: "H138",  name: "H 138 — Kolata Lab",               floor: "First Floor", type: "Lab",       min: 1000,  max: 5000  },

  // MEZZANINE
  { id: "M101",  name: "M 101 — Grad Computer Lab",        floor: "Mezzanine",   type: "Lab",       min: 9000,  max: 15000  },
  { id: "M102",  name: "M 102 — Registrar Classroom",      floor: "Mezzanine",   type: "Classroom", min: 500,   max: 2500  },
  { id: "M115",  name: "M 115 — Mittal Office",            floor: "Mezzanine",   type: "Office",    min: 1000,  max: 5000  },
  { id: "M116",  name: "M 116 — Mulvaney Office",          floor: "Mezzanine",   type: "Office",    min: 1000,  max: 5000  },
  { id: "M131",  name: "M 131 — Yao Lab",                  floor: "Mezzanine",   type: "Lab",       min: 800,   max: 4000  },
  { id: "M132",  name: "M 132 — Paracha/Grigg Office",     floor: "Mezzanine",   type: "Office",    min: 800,   max: 3500  },
  { id: "M134",  name: "M 134 — Newman Office",            floor: "Mezzanine",   type: "Office",    min: 1500,  max: 6000  },
  { id: "M135",  name: "M 135 — Montoya Office",           floor: "Mezzanine",   type: "Office",    min: 1500,  max: 6000  },
  { id: "M136",  name: "M 136 — Fisch Office",             floor: "Mezzanine",   type: "Office",    min: 1500,  max: 6000  },
  { id: "MLOUNGE", name: "Mezzanine Lounge",               floor: "Mezzanine",   type: "Lounge",    min: 500,   max: 3000  },

  // SECOND FLOOR
  { id: "H201",  name: "H 201 — Masco Office",             floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H202",  name: "H 202 — Nsabimana Office",         floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H205",  name: "H 205 — Takabvirwa Office",        floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H206",  name: "H 206 — Kelly Office",             floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H207",  name: "H 207 — Chu Office",               floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H211",  name: "H 211 — Richard Office",           floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H212",  name: "H 212 — Palmie Office",            floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H213",  name: "H 213 — Mazzarella Office",        floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H216",  name: "H 216 — Jobson Office",            floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H223",  name: "H 223 — Visiting Office",          floor: "Second Floor", type: "Office",   min: 500,   max: 3000  },
  { id: "H224",  name: "H 224 — Visiting Office",          floor: "Second Floor", type: "Office",   min: 500,   max: 3000  },
  { id: "H227",  name: "H 227 — Li Office",                floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H236",  name: "H 236 — Quiet Space",              floor: "Second Floor", type: "Office",   min: 9000,   max: 15000   },
  { id: "H237",  name: "H 237 — Gal Office",               floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },
  { id: "H238",  name: "H 238 — Agrama Office",            floor: "Second Floor", type: "Office",   min: 2000,  max: 9000  },

  // THIRD FLOOR
  { id: "H301",  name: "H 301 — Linguistic Anthro Lab",    floor: "Third Floor",  type: "Lab",      min: 9000,  max: 15000  },
  { id: "H302",  name: "H 302 — Linguistic Anthro Lab 2",  floor: "Third Floor",  type: "Lab",      min: 1500,  max: 6000  },
  { id: "H306",  name: "H 306 — Media Lab",                floor: "Third Floor",  type: "Lab",      min: 2000,  max: 8000  },
  { id: "H312",  name: "H 312 — Media Lab / Classroom",    floor: "Third Floor",  type: "Lab",      min: 2000,  max: 8000  },
  { id: "H313",  name: "H 313 — PhD Student Office",       floor: "Third Floor",  type: "Office",   min: 300,   max: 2000  },
  { id: "H314",  name: "H 314 — Sunder Rajan Office",      floor: "Third Floor",  type: "Office",   min: 2000,  max: 9000  },
  { id: "H315",  name: "H 315 — Registrar Classroom",      floor: "Third Floor",  type: "Classroom",min: 1000,  max: 5000  },
  { id: "H318",  name: "H 318 — Yao Office",               floor: "Third Floor",  type: "Office",   min: 2000,  max: 9000  },
  { id: "H324",  name: "H 324 — Nakassis Office",          floor: "Third Floor",  type: "Office",   min: 2000,  max: 9000  },
  { id: "H327",  name: "H 327 — Russell Office",           floor: "Third Floor",  type: "Office",   min: 2000,  max: 9000  },
  { id: "H331",  name: "H 331 — Solomon Office",           floor: "Third Floor",  type: "Office",   min: 2000,  max: 9000  },
  { id: "H338",  name: "H 338 — Faculty Office (vacant)",  floor: "Third Floor",  type: "Office",   min: 200,   max: 1500  },
];

// ── PLAYERS ───────────────────────────────────────────────────────────────────
// Each player wears a sticker QR code. Their id is embedded in that QR.
// roomId must match a ROOMS id above — this is the office they "own."
// Players WITHOUT a private office share a group room (e.g. grad students → H001).

const PLAYERS = [
  // FACULTY — First Floor
  { id: "player_fernandez",    name: "James Fernandez",        roomId: "H105",  emoji: "1️⃣", floor: "First Floor" },
  { id: "player_carr",         name: "E. Summerson Carr",      roomId: "H125",  emoji: "1️⃣", floor: "First Floor" },
  { id: "player_dietler_1f",   name: "Michael Dietler",        roomId: "H131",  emoji: "1️⃣", floor: "First Floor" },
  { id: "player_kolata",       name: "Alan Kolata",            roomId: "H135",  emoji: "1️⃣", floor: "First Floor" },

  // MEZZANINE
  { id: "player_mittal",       name: "Ashima Mittal",          roomId: "M115",  emoji: "Ⓜ️", floor: "Mezzanine"   },
  { id: "player_mulvaney",     name: "Kelly Mulvaney",         roomId: "M116",  emoji: "Ⓜ️", floor: "Mezzanine"   },
  { id: "player_yao_mez",      name: "Alice Yao",              roomId: "M134",  emoji: "Ⓜ️", floor: "Mezzanine"   },
  { id: "player_montoya",      name: "Teresa Montoya",         roomId: "M135",  emoji: "Ⓜ️", floor: "Mezzanine"   },
  { id: "player_fisch",        name: "Michael Fisch",          roomId: "M136",  emoji: "Ⓜ️", floor: "Mezzanine"   },
  { id: "player_newman_mez",   name: "Sarah Newman",           roomId: "M134",  emoji: "Ⓜ️", floor: "Mezzanine"   },

  // FACULTY — Second Floor
  { id: "player_masco",        name: "Joseph Masco",           roomId: "H201",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_nsabimana",    name: "Natacha Nsabimana",      roomId: "H202",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_takabvirwa",   name: "Kathryn Takabvirwa",     roomId: "H205",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_kelly",        name: "John Kelly",             roomId: "H206",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_chu",          name: "Julie Chu",              roomId: "H207",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_richard",      name: "François Richard",       roomId: "H211",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_palmie",       name: "Stephan Palmie",         roomId: "H212",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_mazzarella",   name: "William Mazzarella",     roomId: "H213",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_jobson",       name: "Ryan Jobson",            roomId: "H216",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_li",           name: "Darryl Li",              roomId: "H227",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_gal",          name: "Susan Gal",              roomId: "H237",  emoji: "2️⃣", floor: "Second Floor"},
  { id: "player_agrama",       name: "Hussein Agrama",         roomId: "H238",  emoji: "2️⃣", floor: "Second Floor"},

  // FACULTY — Third Floor
  { id: "player_sunderrajan",  name: "Kaushik Sunder Rajan",   roomId: "H314",  emoji: "3️⃣", floor: "Third Floor" },
  { id: "player_nakassis",     name: "Constantine Nakassis",   roomId: "H324",  emoji: "3️⃣", floor: "Third Floor" },
  { id: "player_russell",      name: "Kamala Russell",         roomId: "H327",  emoji: "3️⃣", floor: "Third Floor" },
  { id: "player_solomon",      name: "Harris Solomon",         roomId: "H331",  emoji: "3️⃣", floor: "Third Floor" },

  // GRAD STUDENTS (shared spaces — add names here as needed)
  { id: "player_grad_1",       name: "PhD Student 1",          roomId: "H001",  emoji: "📚", floor: "Basement"    },
  { id: "player_grad_2",       name: "PhD Student 2",          roomId: "H001",  emoji: "📚", floor: "Basement"    },
  { id: "player_grad_3",       name: "PhD Student 3",          roomId: "H313",  emoji: "📚", floor: "Third Floor" },
  { id: "player_grad_4",       name: "PhD Student 4",          roomId: "H313",  emoji: "📚", floor: "Third Floor" },

  // Add more players below using the same format:
  // { id: "player_UNIQUE_ID", name: "Full Name", roomId: "ROOM_ID", emoji: "🎓", floor: "Floor Name" },
];

// ── LOOT FLAVOR TEXT ─────────────────────────────────────────────────────────
// Random heist descriptions shown when a room is robbed.
const LOOT_FLAVORS = [
  "Cracked the filing cabinet. Jackpot.",
  "The safe was behind a Malinowski poster. Cliche.",
  "Grabbed the petty cash and a half-eaten granola bar.",
  "Fieldwork grant money. Still warm.",
  "Seized the departmental credit card. No PIN needed.",
  "Faculty discretionary fund. Surprised we have one.",
  "Stole the Nespresso. And the pods.",
  "Liberated a box of unused course readers. Sold them on eBay.",
  "Found tenure paperwork. Shredded it. Priceless.",
  "Took the ergonomic chair. Worth every dollar.",
  "Skimmed the travel reimbursement funds.",
  "Raided the desk drawer. Goldmine of Amazon receipts.",
  "Hacked the thermostat. Sold the temperature data.",
  "Extracted the entire tea stash. No witnesses.",
  "Walked out with a rare first-edition monograph.",
  "Found the IRB approval stamp. Used it on everything.",
  "Cleaned out the mezz fridge. Left a strongly worded note.",
  "Absconded with three years of unread faculty meeting minutes.",
  "Took the coffee syrups. The good, refrigerated ones.",
  "Found a lost dissertation chapter. Sold it back.",
  "Seized the HDMI dongle. No questions asked.",
];

// Helper: get a room by id
function getRoomById(id) {
  return ROOMS.find(r => r.id === id) || null;
}

// Helper: get a player by id
function getPlayerById(id) {
  return PLAYERS.find(p => p.id === id) || null;
}

// Helper: random loot amount for a room
function rollLoot(roomId) {
  const room = getRoomById(roomId);
  if (!room) return 0;
  return Math.floor(Math.random() * (room.max - room.min + 1)) + room.min;
}

// Helper: random flavor text
function randomFlavor() {
  return LOOT_FLAVORS[Math.floor(Math.random() * LOOT_FLAVORS.length)];
}
