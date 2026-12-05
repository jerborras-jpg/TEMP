// Runs server/cloudflare-worker.js in Node: a D1 database imitated with node:sqlite (in memory)
// and a server clock the tests control. Usage: const S = await load('2026-12-05T10:00:00+01:00', { adminKey });
const fs = require('fs'), path = require('path');
const { DatabaseSync } = require('node:sqlite');

function d1(sqlite) {
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    async first() { const r = sqlite.prepare(sql).get(...args); return r === undefined ? null : Object.assign({}, r); },
    async all() { return { results: sqlite.prepare(sql).all(...args).map(r => Object.assign({}, r)), success: true }; },
    async run() { const r = sqlite.prepare(sql).run(...args); return { success: true, meta: { changes: Number(r.changes) } }; },
  });
  return { prepare: sql => stmt(sql), async batch(list) { const out = []; for (const s of list) out.push(await s.run()); return out; } };
}

async function load(startIso = '2026-12-05T10:00:00+01:00', opts = {}) {
  let now = new Date(startIso).getTime();
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(now); }
    static now() { return now; }
  }
  const clock = { set(iso) { now = new RealDate(iso).getTime(); }, advance(sec) { now += sec * 1000; }, get now() { return new RealDate(now); } };
  globalThis.Date = FakeDate;   // the worker reads the time through the global Date
  const src = fs.readFileSync(path.join(__dirname, '..', 'server', 'cloudflare-worker.js'), 'utf8');
  const mod = await import('data:text/javascript;base64,' + Buffer.from(src + '\n//' + Math.random()).toString('base64'));
  const sqlite = new DatabaseSync(':memory:');
  const env = { DB: d1(sqlite), ADMIN_KEY: opts.adminKey === undefined ? 'cle-admin-de-test-1234567890' : opts.adminKey };
  const call = async req => (await mod.default.fetch(req, env)).json();
  return {
    clock, sqlite, env,
    get: params => call(new Request('https://hds.test/?' + new URLSearchParams(params || {}), { method: 'GET' })),
    post: body => call(new Request('https://hds.test/', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: typeof body === 'string' ? body : JSON.stringify(body) })),
    raw: req => mod.default.fetch(req, env),
    runs: () => sqlite.prepare('SELECT * FROM runs').all(),
  };
}
module.exports = { load };
