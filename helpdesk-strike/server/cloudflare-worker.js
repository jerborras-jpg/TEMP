/**
 * HELPDESK STRIKE — classement en ligne mensuel, contrôlé par le serveur
 * Version Cloudflare Workers + base de données D1 (sans Google, rien n'est stocké sur les appareils).
 * Même logique anti-triche et mêmes réponses que server/scores.gs : le jeu n'a besoin que de l'URL.
 *
 * INSTALLATION (10 minutes, sur un ordinateur, compte Cloudflare gratuit) : voir server/CLOUDFLARE.md
 *  1. dash.cloudflare.com > Storage & Databases > D1 > Create database : « hds-scores ».
 *  2. Workers & Pages > Create > Worker « hds-scores » > Deploy, puis « Edit code » :
 *     remplacer tout le code par ce fichier > Deploy.
 *  3. Worker > Settings > Bindings > Add > D1 database : nom de variable DB, base « hds-scores ».
 *  4. Worker > Settings > Variables and Secrets > Add > type Secret : ADMIN_KEY = un long mot de passe
 *     (au moins 16 caractères) pour la page d'administration (server/admin.html).
 *  5. Copier l'URL du worker (https://hds-scores.<compte>.workers.dev) dans SCORE_API (src/engine.html).
 *
 * ANTI-TRICHE (le score n'est jamais pris tel quel) :
 *  - Le serveur ouvre chaque partie (heure officielle de Paris : refus pendant les heures de bureau)
 *    et chronomètre lui-même la partie.
 *  - Chaque niveau terminé est envoyé séparément et vérifié : ordre des niveaux, une seule fois,
 *    score du niveau plafonné, durée minimale du niveau, temps réel écoulé côté serveur
 *    cohérent avec le temps de jeu (impossible d'accélérer le jeu).
 *  - Score officiel = somme des niveaux terminés et validés.
 *  - Chaque nom de joueur est réservé à l'appareil qui l'a utilisé en premier (clé secrète, stockée hachée).
 *  - Les scores inhabituellement hauts sont marqués « à vérifier ».
 *  - Seul le propriétaire (mot de passe ADMIN_KEY) voit le détail des parties, exclut une partie
 *    et obtient la liste des gagnants du mois (page server/admin.html).
 */
const TZ = 'Europe/Paris';
// Paramètres des 21 niveaux (identiques à server/scores.gs ; mesurés avec tools/measure_caps.js).
const LEVEL_COUNT = 21;
const BOSS_AT = [92, 92, 90, 90, 90, 90, 90, 90, 92, 90, 98,
  94, 98, 94, 96, 96, 99, 96, 100, 97, 99];
const CAP =  [70000, 70000, 80000, 75000, 75000, 75000, 70000, 70000, 76000, 60000, 110000,
  101000, 157000, 104000, 126000, 114000, 136000, 114000, 122000, 131000, 203000];
const FLAG = [42000, 44000, 50000, 47000, 46000, 47000, 44000, 45000, 48000, 36000, 68000,
  63000, 98000, 65000, 79000, 71000, 85000, 71000, 76000, 82000, 127000];
const WORK_SLOTS = [[8 * 60, 12 * 60], [13 * 60 + 30, 17 * 60 + 30]];
const RUN_MAX_HOURS = 6;
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (nn TEXT PRIMARY KEY, name TEXT NOT NULL, key_hash TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS runs (id TEXT PRIMARY KEY, name TEXT NOT NULL, nn TEXT NOT NULL, month TEXT NOT NULL,
     start INTEGER NOT NULL, start_level INTEGER NOT NULL, cleared INTEGER NOT NULL DEFAULT 0, score INTEGER NOT NULL DEFAULT 0,
     detail TEXT NOT NULL DEFAULT '[]', flags TEXT NOT NULL DEFAULT '', last INTEGER NOT NULL, decision TEXT NOT NULL DEFAULT '')`,
  `CREATE INDEX IF NOT EXISTS runs_month ON runs (month)`,
];
let schemaReady = false;

/* ---------- utilities ---------- */
function fail(code, error) { return { ok: false, code, error }; }
function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
async function hash(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hds:' + s));
  return [...new Uint8Array(buf)].map(b => ('0' + b.toString(16)).slice(-2)).join('');
}
function parts(d) {
  const o = {};
  new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' })
    .formatToParts(d).forEach(p => { o[p.type] = p.value; });
  return o;
}
function monthKey(d) { const p = parts(d); return p.year + '-' + p.month; }
function dateFr(ms) { const p = parts(new Date(ms)); return p.day + '/' + p.month + '/' + p.year; }
function monthLabel(key) { const p = key.split('-'); return MONTHS[Number(p[1]) - 1] + ' ' + p[0]; }
function prevMonthKey(key) {
  const p = key.split('-').map(Number), y = p[1] === 1 ? p[0] - 1 : p[0], m = p[1] === 1 ? 12 : p[1] - 1;
  return y + '-' + ('0' + m).slice(-2);
}
function officeHours(d) {
  const p = parts(d), day = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
  if (day >= 6) return null;
  const m = (Number(p.hour) % 24) * 60 + Number(p.minute);
  for (const s of WORK_SLOTS) if (m >= s[0] && m < s[1]) return Math.floor(s[1] / 60) + 'h' + ('0' + s[1] % 60).slice(-2);
  return null;
}
function cleanName(s) {
  return String(s || '').replace(/[\u0000-\u001f<>"]/g, '').replace(/^[=+\-@\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 24);
}
const excluded = r => /exclu/i.test(String(r.decision || ''));

/* ---------- monthly ranking ---------- */
// Best official score per player for the month (excluded games and zero scores ignored).
async function ranking(db, month, n) {
  const { results } = await db.prepare('SELECT * FROM runs WHERE month = ? AND score > 0').bind(month).all();
  const best = {};
  for (const r of results) {
    if (excluded(r)) continue;
    if (!best[r.nn] || r.score > best[r.nn].score) {
      best[r.nn] = { name: r.name, score: r.score, lv: r.cleared, win: r.start_level === 0 && r.cleared >= LEVEL_COUNT,
        date: dateFr(r.start), run: r.id, flags: r.flags || '' };
    }
  }
  return Object.values(best).sort((a, b) => b.score - a.score).slice(0, n);
}
async function board(db, n, playerName) {
  const month = monthKey(new Date()), prev = prevMonthKey(month);
  const all = await ranking(db, month, 1000);
  const pub = x => ({ name: x.name, score: x.score, lv: x.lv, win: x.win, date: x.date });
  const out = { ok: true, month, monthLabel: monthLabel(month), top: all.slice(0, n).map(pub),
    prevLabel: monthLabel(prev), prevTop: (await ranking(db, prev, 3)).map(pub) };
  if (playerName) {
    const i = all.findIndex(x => norm(x.name) === norm(playerName));
    out.rank = i >= 0 ? i + 1 : 0;
    out.best = i >= 0 ? all[i].score : 0;
  }
  return out;
}

/* ---------- players ---------- */
async function player(db, name, key) {
  const nn = norm(name);
  if (!nn) return fail('bad_name', 'Nom invalide.');
  const row = await db.prepare('SELECT * FROM players WHERE nn = ?').bind(nn).first();
  if (row) {
    if (key && row.key_hash === await hash(key)) return { ok: true, key, name: row.name };
    return fail('name_taken', 'Ce nom est déjà utilisé par un autre joueur. Choisissez-en un autre (ou ajoutez l\'initiale de votre nom).');
  }
  const k = key && /^[\w-]{20,64}$/.test(key) ? key : crypto.randomUUID() + '-' + crypto.randomUUID().slice(0, 8);
  const r = await db.prepare('INSERT OR IGNORE INTO players (nn, name, key_hash, created) VALUES (?, ?, ?, ?)')
    .bind(nn, name, await hash(k), Date.now()).run();
  if (!r.meta || !r.meta.changes) return fail('name_taken', 'Ce nom vient d\'être pris par un autre joueur. Choisissez-en un autre.');
  return { ok: true, key: k, name, created: true };
}
async function keyOk(db, nn, key) {
  if (!key) return false;
  const row = await db.prepare('SELECT key_hash FROM players WHERE nn = ?').bind(nn).first();
  return !!row && row.key_hash === await hash(key);
}

/* ---------- actions ---------- */
async function start(db, d) {
  const now = new Date();
  const name = cleanName(d.name);
  if (!name) return fail('bad_name', 'Nom invalide.');
  const closed = officeHours(now);
  if (closed) return fail('office_hours', 'Heures de bureau (heure officielle) : le jeu rouvre à ' + closed + '.');
  const from = Math.round(Number(d.startLevel) || 0);
  if (!(from >= 0 && from < LEVEL_COUNT)) return fail('bad_level', 'Niveau de départ invalide.');
  const p = await player(db, name, String(d.key || ''));
  if (!p.ok) return p;
  const run = crypto.randomUUID();
  await db.prepare('INSERT INTO runs (id, name, nn, month, start, start_level, last) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(run, p.name, norm(p.name), monthKey(now), now.getTime(), from, now.getTime()).run();
  const out = await board(db, 10, p.name);
  out.run = run; out.key = p.key; out.name = p.name;
  return out;
}

async function level(db, d) {
  const now = new Date();
  const r = await db.prepare('SELECT * FROM runs WHERE id = ?').bind(String(d.run || '')).first();
  if (!r) return fail('bad_run', 'Partie inconnue.');
  if (!await keyOk(db, r.nn, String(d.key || ''))) return fail('bad_run', 'Clé du joueur invalide.');
  const elapsed = (now.getTime() - r.start) / 1000;
  if (elapsed > RUN_MAX_HOURS * 3600) return fail('rejected', 'Partie trop ancienne.');
  if (excluded(r)) return fail('rejected', 'Partie exclue.');
  const detail = JSON.parse(r.detail || '[]');
  const lv = Math.round(Number(d.level));
  if (lv !== r.start_level + r.cleared || lv >= LEVEL_COUNT) return fail('rejected', 'Niveau inattendu (ordre des niveaux non respecté).');
  const s = Math.round(Number(d.levelScore)), gt = Number(d.gameTime);
  if (!(s > 0 && s <= CAP[lv])) return fail('rejected', 'Score de niveau impossible.');
  if (!(gt >= BOSS_AT[lv] - 1 && gt < 3600)) return fail('rejected', 'Niveau terminé trop vite.');
  const gameTotal = detail.reduce((a, x) => a + x.t, 0) + gt;
  if (elapsed < gameTotal * 0.97 - 6) return fail('rejected', 'Le temps réel ne correspond pas au temps de jeu (jeu accéléré ?).');
  // alerts for the owner (the game still counts)
  const flags = String(r.flags || '').split(' | ').filter(Boolean);
  if (s > FLAG[lv]) flags.push('niv. ' + (lv + 1) + ' : score très élevé, à vérifier');
  if (officeHours(now)) flags.push('niv. ' + (lv + 1) + ' terminé pendant les heures de bureau');
  const kills = Math.round(Number(d.kills) || 0);
  if (kills < 5 && s > 26000) flags.push('niv. ' + (lv + 1) + ' : beaucoup de points pour peu d\'ennemis');
  detail.push({ n: lv + 1, s, t: Math.round(gt), k: kills, h: Math.round(Number(d.hits) || 0),
    b: Math.round(Number(d.bombs) || 0), at: Math.round(elapsed),
    p: String(d.plane || '').replace(/[^\w-]/g, '').slice(0, 20) });   // plane used (for the owner's checks)
  const total = detail.reduce((a, x) => a + x.s, 0);
  // "AND cleared = ?": the same level sent twice at the same time is only counted once
  const u = await db.prepare('UPDATE runs SET cleared = ?, score = ?, detail = ?, flags = ?, last = ? WHERE id = ? AND cleared = ?')
    .bind(detail.length, total, JSON.stringify(detail), flags.join(' | '), now.getTime(), r.id, r.cleared).run();
  if (!u.meta || !u.meta.changes) return fail('rejected', 'Niveau déjà enregistré.');
  const out = await board(db, 10, r.name);
  out.official = total; out.cleared = detail.length;
  return out;
}

/* ---------- owner (page server/admin.html, password ADMIN_KEY) ---------- */
async function admin(db, env, d) {
  const k = String(env.ADMIN_KEY || '');
  if (k.length < 16 || String(d.admin || '') !== k) return fail('forbidden', 'Mot de passe administrateur incorrect.');
  const month = /^\d{4}-\d{2}$/.test(String(d.month || '')) ? String(d.month) : monthKey(new Date());
  if (d.op === 'winners') {
    return { ok: true, month, monthLabel: monthLabel(month), winners: await ranking(db, month, 20) };
  }
  if (d.op === 'runs') {
    const { results } = await db.prepare('SELECT * FROM runs WHERE month = ? ORDER BY score DESC, start DESC LIMIT 500').bind(month).all();
    return { ok: true, month, monthLabel: monthLabel(month), runs: results.map(r => ({ run: r.id, name: r.name, start: r.start, date: dateFr(r.start),
      from: r.start_level + 1, cleared: r.cleared, score: r.score, detail: JSON.parse(r.detail || '[]'), flags: r.flags, decision: r.decision })) };
  }
  if (d.op === 'exclude' || d.op === 'include') {
    const u = await db.prepare('UPDATE runs SET decision = ? WHERE id = ?').bind(d.op === 'exclude' ? 'exclu' : '', String(d.run || '')).run();
    return u.meta && u.meta.changes ? { ok: true } : fail('bad_run', 'Partie inconnue.');
  }
  if (d.op === 'freeName') {   // lets a player who lost their device take their name back
    const u = await db.prepare('DELETE FROM players WHERE nn = ?').bind(norm(d.name)).run();
    return u.meta && u.meta.changes ? { ok: true } : fail('bad_name', 'Nom inconnu.');
  }
  return fail('bad_action', 'Action inconnue.');
}

/* ---------- web entry points ---------- */
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
const json = o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS } });

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      const db = env.DB;
      if (!db) return json(fail('error', 'Base D1 non reliée au worker (variable DB).'));
      if (!schemaReady) { await db.batch(SCHEMA.map(s => db.prepare(s))); schemaReady = true; }
      if (request.method === 'GET') {   // ?n=10 (&name=…) -> monthly ranking
        const q = new URL(request.url).searchParams;
        const n = Math.min(50, Math.max(1, Number(q.get('n')) || 10));
        return json(await board(db, n, q.get('name') ? cleanName(q.get('name')) : ''));
      }
      if (request.method !== 'POST') return json(fail('bad_action', 'Méthode non prise en charge.'));
      const text = await request.text();
      if (text.length > 20000) return json(fail('bad_action', 'Requête trop grande.'));
      let d;
      try { d = JSON.parse(text || '{}'); } catch (_) { return json(fail('error', 'Requête invalide.')); }
      if (d.action === 'start') return json(await start(db, d));
      if (d.action === 'level') return json(await level(db, d));
      if (d.action === 'admin') return json(await admin(db, env, d));
      return json(fail('bad_action', 'Action inconnue.'));
    } catch (err) {
      return json(fail('error', String(err && err.message || err)));
    }
  },
};
