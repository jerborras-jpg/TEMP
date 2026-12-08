// Runs server/scores.gs in Node with an in-memory imitation of Google Apps Script
// (Sheets, Utilities, ContentService, LockService) and a server clock the tests control.
const vm = require('vm'), fs = require('fs'), path = require('path'), crypto = require('crypto');

function load(startIso = '2026-12-05T10:00:00+01:00') {
  let now = new Date(startIso).getTime();
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(now); }
    static now() { return now; }
  }
  const clock = { set(iso) { now = new RealDate(iso).getTime(); }, advance(sec) { now += sec * 1000; }, get now() { return new RealDate(now); } };

  const fmtParts = (d, tz) => {
    const o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' })
      .formatToParts(d).forEach(p => { o[p.type] = p.value; });
    return o;
  };
  const Utilities = {
    formatDate(d, tz, pat) {
      const p = fmtParts(d, tz), wd = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
      const map = { 'yyyy-MM': `${p.year}-${p.month}`, u: String(wd), H: String(+p.hour % 24), m: String(+p.minute), 'dd/MM/yyyy': `${p.day}/${p.month}/${p.year}` };
      if (!(pat in map)) throw new Error('pattern ' + pat);
      return map[pat];
    },
    computeDigest(_alg, s) { return [...crypto.createHash('sha256').update(s, 'utf8').digest()].map(b => (b > 127 ? b - 256 : b)); },
    getUuid: () => crypto.randomUUID(),
    DigestAlgorithm: { SHA_256: 'sha256' },
  };
  const sheets = {};
  // like Google Sheets: a text that looks like a date ("2026-12", "2026-12-05") becomes a Date, unless it starts with '
  const cell = x => (typeof x === 'string' && /^\d{4}-\d{1,2}(-\d{1,2})?$/.test(x) ? new Date(x.length <= 7 ? x + '-01T00:00:00' : x + 'T00:00:00')
    : typeof x === 'string' && x[0] === "'" ? x.slice(1) : x);
  const makeSheet = name => {
    const data = [];
    const range = (r, c, nr = 1, nc = 1) => ({
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => { const v = (data[r - 1 + i] || [])[c - 1 + j]; return v === undefined ? '' : v; })),
      setValues(v) { v.forEach((row, i) => row.forEach((x, j) => { (data[r - 1 + i] = data[r - 1 + i] || [])[c - 1 + j] = cell(x); })); },
      setNumberFormat() {}, setFontWeight() {},
    });
    return {
      name, data,
      appendRow(row) { data.push(row.map(cell)); },
      getLastRow: () => data.length,
      getRange: (a, ...rest) => (typeof a === 'string' ? range(1, 1) : range(a, ...rest)),
      setFrozenRows() {}, clear() { data.length = 0; }, autoResizeColumns() {},
    };
  };
  const ss = {
    getSheetByName: n => sheets[n] || null,
    insertSheet: n => (sheets[n] = makeSheet(n)),
    setActiveSheet() {},
  };
  const ctx = {
    Date: FakeDate, JSON, Math, Number, String, Array, Object, RegExp, Error, Intl,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    Utilities,
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ text: t, setMimeType() { return this; }, getContent() { return t; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'server', 'scores.gs'), 'utf8') +
    '\n;this.__api = { doGet, doPost, gagnants_, monthKey_ };', ctx);
  const api = ctx.__api;
  return {
    clock, sheets,
    get: params => JSON.parse(api.doGet({ parameter: params || {} }).getContent()),
    post: body => JSON.parse(api.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).getContent()),
    winners: month => { api.gagnants_(month); return sheets.Gagnants.data; },
  };
}
module.exports = { load };
