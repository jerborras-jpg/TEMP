/**
 * HELPDESK STRIKE — online scoreboard (Google Apps Script + Google Sheets)
 *
 * Setup (5 minutes, on a computer):
 *  1. Create a Google Sheets spreadsheet (e.g. "HELPDESK STRIKE - Scores").
 *  2. Menu Extensions > Apps Script. Delete the contents of Code.gs and paste this file in.
 *  3. Save, then Deploy > New deployment > type "Web app":
 *       - Execute as: Me
 *       - Who has access: Anyone
 *     Deploy, authorize access (Advanced > Go to project), then copy the "Web app" URL
 *     (it ends in /exec).
 *  4. Put that URL in SCORE_API in src/engine.html, then rebuild the game.
 *
 * The spreadsheet then lists every game (tab "Scores"). The game shows the top 10.
 */
const SHEET_NAME = 'Scores';
const HEADERS = ['id', 'Nom', 'Score', 'Niveaux terminés', 'Semaine terminée', 'Date (jeu)', 'Reçu le'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange('A:B').setNumberFormat('@');   // text: id and name
    sh.getRange('F:F').setNumberFormat('@');   // text: date dd/mm/yyyy
  }
  return sh;
}

function top_(n) {
  const sh = sheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 6).getValues()
    .filter(r => r[0] !== '' && Number(r[2]) > 0)
    .map(r => ({ id: String(r[0]), name: String(r[1]), score: Number(r[2]), lv: Number(r[3]) || 0,
                 win: r[4] === 'oui' || r[4] === true, date: String(r[5]) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

function clean_(r) {
  if (!r || typeof r !== 'object') return null;
  const id = String(r.id || '').replace(/[^\w.-]/g, '').slice(0, 40);
  const name = String(r.name || '').replace(/[\u0000-\u001f<>]/g, '').replace(/^[=+\-@\s]+/, '').trim().slice(0, 24);
  const score = Math.round(Number(r.score));
  const lv = Math.round(Number(r.lv));
  const date = String(r.date || '').replace(/[^\d/]/g, '').slice(0, 10);
  if (!id || !name || !(score > 0 && score <= 2000000) || !(lv >= 0 && lv <= 20)) return null;
  return { id: id, name: name, score: score, lv: lv, win: r.win === true, date: date };
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// GET ?n=10 -> { ok, top: [...] }
function doGet(e) {
  const n = Math.min(50, Math.max(1, Number(e && e.parameter && e.parameter.n) || 10));
  return json_({ ok: true, top: top_(n) });
}

// POST {"action":"submit","runs":[{id,name,score,lv,win,date}],"n":10} -> { ok, top }
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const runs = Array.isArray(data.runs) ? data.runs.slice(0, 20) : [];
    const sh = sheet_();
    const last = sh.getLastRow();
    const ids = last >= 2 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
    runs.forEach(r => {
      const c = clean_(r);
      if (!c) return;
      const i = ids.indexOf(c.id);
      if (i >= 0) {
        const row = i + 2, old = sh.getRange(row, 1, 1, 5).getValues()[0];
        const lv = Math.max(c.lv, Number(old[3]) || 0), win = c.win || old[4] === 'oui';
        if (c.score >= Number(old[2])) sh.getRange(row, 2, 1, 6).setValues([[c.name, c.score, lv, win ? 'oui' : 'non', c.date, new Date()]]);
        else sh.getRange(row, 4, 1, 2).setValues([[lv, win ? 'oui' : 'non']]);
      } else {
        sh.appendRow([c.id, c.name, c.score, c.lv, c.win ? 'oui' : 'non', c.date, new Date()]);
        ids.push(c.id);
      }
    });
    return json_({ ok: true, top: top_(Math.min(50, Number(data.n) || 10)) });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
