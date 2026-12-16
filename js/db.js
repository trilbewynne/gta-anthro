/**
 * GRAND THEFT ANTHRO — Supabase Database Layer
 *
 * All game state lives in Supabase (free tier) so every player shares
 * a live leaderboard and robbery log.
 *
 * ── SETUP (one-time, done by organizer) ──────────────────────────────────────
 * 1. Create a free account at https://supabase.com
 * 2. Create a new project (name it "grand-theft-anthro" or anything you like)
 * 3. In the SQL Editor, run the schema below (copy/paste the whole block)
 * 4. Go to Project Settings → API and copy:
 *      - Project URL  → paste as SUPABASE_URL below
 *      - anon/public key → paste as SUPABASE_ANON_KEY below
 * 5. Save and re-upload this file to GitHub
 *
 * ── SQL SCHEMA (run once in Supabase SQL Editor) ─────────────────────────────
 *
 *   -- Tracks each player's total loot
 *   CREATE TABLE players (
 *     id TEXT PRIMARY KEY,
 *     name TEXT NOT NULL,
 *     emoji TEXT DEFAULT '🎭',
 *     total_loot INTEGER DEFAULT 0,
 *     last_active TIMESTAMPTZ DEFAULT NOW()
 *   );
 *
 *   -- Tracks every heist (who robbed whose room, how much)
 *   CREATE TABLE heists (
 *     id SERIAL PRIMARY KEY,
 *     robber_id TEXT NOT NULL,
 *     victim_id TEXT NOT NULL,
 *     room_id TEXT NOT NULL,
 *     loot INTEGER NOT NULL,
 *     flavor TEXT,
 *     created_at TIMESTAMPTZ DEFAULT NOW()
 *   );
 *
 *   -- Enable Realtime on the players table (for live leaderboard)
 *   ALTER TABLE players REPLICA IDENTITY FULL;
 *
 *   -- Row-level security: allow anon read/write (fine for a party game)
 *   ALTER TABLE players ENABLE ROW LEVEL SECURITY;
 *   ALTER TABLE heists ENABLE ROW LEVEL SECURITY;
 *   CREATE POLICY "allow all" ON players FOR ALL USING (true) WITH CHECK (true);
 *   CREATE POLICY "allow all" ON heists FOR ALL USING (true) WITH CHECK (true);
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ── ⚠️ FILL THESE IN AFTER CREATING YOUR SUPABASE PROJECT ───────────────────
const SUPABASE_URL      = "https://azysqctsqwkxbtnuaqky.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF6eXNxY3RzcXdreGJ0bnVhcWt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNzcxMDcsImV4cCI6MjExMjk1MzEwN30.JHftR-gN9JDBR_LW05_EwzjF5-_2qECKVb1Ja8gemNI";
// ─────────────────────────────────────────────────────────────────────────────

// Supabase JS client (loaded via CDN in each HTML file)
let _supabase = null;

function getClient() {
  if (!_supabase) {
    const { createClient } = supabase;
    _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false }
    });
  }
  return _supabase;
}

// ── Player management ─────────────────────────────────────────────────────────

async function ensurePlayer(playerId) {
  const player = getPlayerById(playerId);
  if (!player) return null;

  const db = getClient();
  // Use .maybeSingle() instead of .single() to avoid 406 when row doesn't exist
  const { data } = await db.from("players").select("*").eq("id", playerId).maybeSingle();

  if (!data) {
    await db.from("players").insert({
      id: playerId,
      name: player.name,
      emoji: player.emoji,
      total_loot: 0
    });
  }
  return data || { id: playerId, name: player.name, emoji: player.emoji, total_loot: 0 };
}

async function getPlayerState(playerId) {
  const db = getClient();
  const { data } = await db.from("players").select("*").eq("id", playerId).maybeSingle();
  return data;
}

// ── Heist logic ───────────────────────────────────────────────────────────────

/**
 * Attempt to rob a room.
 * Returns { success, loot, flavor, error, alreadyRobbed }
 *
 * Rules:
 *   - A robber can only rob a given victim once (checked via heists table)
 *   - Multiple robbers can hit the same victim
 */
async function attemptHeist(robberId, victimId, roomId) {
  const db = getClient();

  // Check if this robber already robbed this victim
  const { data: prior, error: priorError } = await db
    .from("heists")
    .select("id")
    .eq("robber_id", robberId)
    .eq("victim_id", victimId)
    .limit(1);
  console.log("prior check:", prior, "error:", priorError);

  if (prior && prior.length > 0) {
    return { success: false, alreadyRobbed: true, error: "You already robbed this mark." };
  }

  const loot = rollLoot(roomId);
  const flavor = randomFlavor();

  // Record the heist in Supabase
  const { error: insertError } = await db.from("heists").insert({
    robber_id: robberId,
    victim_id: victimId,
    room_id: roomId,
    loot,
    flavor
  });
  console.log("heist insert error:", insertError);

  // Also save locally as fallback for the heist log display
  saveLocalHeist(robberId, {
    robber_id: robberId,
    victim_id: victimId,
    room_id: roomId,
    loot,
    flavor,
    created_at: new Date().toISOString()
  });

  // Add loot to robber's total
  const current = await getPlayerState(robberId);
  const newTotal = (current?.total_loot || 0) + loot;

  await db.from("players").update({
    total_loot: newTotal,
    last_active: new Date().toISOString()
  }).eq("id", robberId);

  return { success: true, loot, flavor, newTotal };
}

// ── Leaderboard ───────────────────────────────────────────────────────────────

async function getLeaderboard() {
  const db = getClient();
  const { data } = await db
    .from("players")
    .select("*")
    .order("total_loot", { ascending: false });
  return data || [];
}

async function getHeistLog(limit = 20) {
  const db = getClient();
  const { data } = await db
    .from("heists")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data || [];
}

async function getRobberHistory(robberId) {
  const db = getClient();
  const { data, error } = await db
    .from("heists")
    .select("*")
    .eq("robber_id", robberId)
    .order("created_at", { ascending: false });
  console.log("getRobberHistory:", robberId, "data:", data, "error:", error);

  // If Supabase read fails, fall back to locally cached heists
  if (error || !data) {
    const cached = getLocalHeists(robberId);
    console.log("Using local heist cache:", cached);
    return cached;
  }
  return data;
}

// ── Local heist cache (fallback when Supabase reads are blocked) ──────────────

function getLocalHeists(robberId) {
  try {
    const key = "gta_heists_" + robberId;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
  } catch (e) { return []; }
}

function saveLocalHeist(robberId, heistData) {
  try {
    const key = "gta_heists_" + robberId;
    const existing = getLocalHeists(robberId);
    existing.unshift(heistData); // add to front (newest first)
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 50))); // keep last 50
  } catch (e) {}
}

// ── Admin ─────────────────────────────────────────────────────────────────────

async function resetGame() {
  const db = getClient();
  await db.from("heists").delete().neq("id", 0); // delete all rows
  await db.from("players").delete().neq("id", ""); // delete all rows
}

async function resetPlayer(playerId) {
  const db = getClient();
  await db.from("heists").delete().eq("robber_id", playerId);
  await db.from("players").update({ total_loot: 0 }).eq("id", playerId);
}

// ── Realtime subscription ─────────────────────────────────────────────────────

function subscribeLeaderboard(callback) {
  const db = getClient();
  return db
    .channel("leaderboard")
    .on("postgres_changes", { event: "*", schema: "public", table: "players" }, callback)
    .subscribe();
}
