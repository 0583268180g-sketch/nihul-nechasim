/* ניהול נכסים — מסכים, טפסים ושמירה */
{
const C = window.Calc;
const COLS = ['properties', 'tenants', 'contracts', 'payments', 'adjustments', 'rents', 'maintenance', 'meters', 'plans', 'settings', 'log'];
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = v => `<span class="num">${esc(C.fmt(v))}</span>`;
const heD = d => esc(C.heD(d));
const heM = m => esc(C.heM(m));
const shortM = m => C.isYM(m) ? C.HM[+m.slice(5) - 1].slice(0, 3) + '׳ ' + m.slice(2, 4) : '';
const initials = n => { const w = String(n || '?').trim().split(/\s+/); return w.length > 1 ? w[0][0] + '.' + w[1][0] : w[0].slice(0, 2); };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const nowISO = () => new Date().toISOString();
const n0 = v => (Number.isFinite(+v) ? +v : 0);

/* ---------- icons ---------- */
const P = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  building: '<path d="M4 21V8l6-4v17"/><path d="M10 21V3l10 4v14"/><path d="M3 21h18"/><path d="M13 8h4M13 12h4M13 16h4M6.5 11h1M6.5 15h1"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.4.3 4 2 4.5 5"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><path d="M7 15h3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M4 20l1.5-4A8 8 0 1 1 8 19z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>',
  out: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  down: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  back: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  drop: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  wave: '<path d="M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h-2"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>',
  wrench: '<path d="M14.5 5.5a4 4 0 0 0 5 5L12 18l-3 3-3-3 3-3 7.5-7.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  split: '<path d="M4 6h16M4 12h10M4 18h6"/><circle cx="18" cy="16" r="3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', dn: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  send: '<path d="M20 12H5"/><path d="m11 6-6 6 6 6"/>',
  spark: '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/><path d="M19 3v4M17 5h4"/>',
};
const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const SEAL = (() => { const n = 18, R = 64, r = 57, c = 66; let d = ''; for (let i = 0; i <= n * 2; i++) { const a = Math.PI * i / n, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (c + rr * Math.cos(a)).toFixed(1) + ' ' + (c + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; })();
const seal = (big, small, red) => `<div class="seal ${red ? 'red' : ''}"><svg viewBox="0 0 132 132" aria-hidden="true"><path d="${SEAL}" fill="${red ? 'rgba(178,59,44,.08)' : '#F1E4C2'}" stroke="${red ? '#B23B2C' : '#C9A24A'}" stroke-width="2.5"/><circle cx="66" cy="66" r="46" fill="#FBF8F1" stroke="${red ? 'rgba(178,59,44,.45)' : '#1E3A2F'}" stroke-width="1.5"/></svg><div><b class="num ${String(big).length > 3 ? 'l4' : ''}">${esc(big)}</b><small>${esc(small)}</small></div></div>`;

/* ---------- store ---------- */
const S = { data: Object.fromEntries(COLS.map(c => [c, {}])), loaded: new Set(), mode: 'wait', db: null, assets: null, canWrite: true, ver: 0, pending: 0, X: null, xVer: -1 };
const X = () => { if (S.xVer !== S.ver) { S.X = C.make(S.data); S.xVer = S.ver; } return S.X; };
const setSync = t => { S.syncText = t; const el = $('#sync'); if (el) el.textContent = t; };

async function connect() {
  AI.sample = null; AI.dict = window.makeSpeech ? window.makeSpeech() : null; if (AI.dict) wireDict(AI.dict);
  S.mode = 'db'; S.assets = true; setSync('טוען…');
  const timer = setTimeout(() => { if (S.loaded.size < COLS.length) setSync('אין חיבור כרגע'); }, 15000);
  const all = []; let from = 0;
  try {
    for (;;) { const { data, error } = await SB.from('docs').select('col,id,data').range(from, from + 999); if (error) throw error; all.push(...data); if (data.length < 1000) break; from += 1000; }
  } catch (e) { clearTimeout(timer); setSync('בעיה בחיבור'); console.warn(e); return; }
  const o = Object.fromEntries(COLS.map(c => [c, {}])); for (const r of all) if (o[r.col]) o[r.col][r.id] = r.data;
  S.data = o; COLS.forEach(c => S.loaded.add(c)); clearTimeout(timer); setSync('הכול שמור'); S.ver++; schedule();
  SB.channel('docs').on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, ev => {
    const r = ev.new && ev.new.col ? ev.new : ev.old; if (!r || !S.data[r.col] && !(ev.old && ev.old.col)) return;
    if (ev.eventType === 'DELETE') { const k = ev.old.col, id = ev.old.id; if (k && S.data[k] && S.data[k][id]) { const z = { ...S.data[k] }; delete z[id]; S.data[k] = z; } else if (!k) { for (const c of COLS) if (S.data[c][ev.old.id]) { const z = { ...S.data[c] }; delete z[ev.old.id]; S.data[c] = z; } } }
    else S.data[r.col] = { ...S.data[r.col], [r.id]: r.data };
    S.ver++; schedule();
  }).subscribe();
  loadRequests();
  SB.channel('reqs').on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, ev => { if (ev.eventType === 'INSERT') toast('בקשה חדשה מדייר'); loadRequests(); }).subscribe();
}
const sbSet = async (col, id, data) => { const { error } = await SB.from('docs').upsert({ col, id, data, updated_at: nowISO() }); if (error) throw error; };
const sbDel = async (col, id) => { const { error } = await SB.from('docs').delete().eq('col', col).eq('id', id); if (error) throw error; };
const ready = () => S.loaded.size === COLS.length;

async function put(col, id, obj, summary, kind) {
  const clean = {}; for (const [k, v] of Object.entries(obj)) if (v !== undefined && v !== '' && v !== null && k !== 'id') clean[k] = v;
  clean.updatedAt = nowISO();
  const before = S.data[col][id];
  S.data[col] = { ...S.data[col], [id]: clean }; S.ver++; schedule();
  if (S.mode !== 'db') return true;
  S.pending++; setSync('שומר…');
  try { await sbSet(col, id, clean); if (summary) await addLog(summary, kind || col, before ? 'עדכון' : 'הוספה'); return true; }
  catch (e) { const o = { ...S.data[col] }; if (before) o[id] = before; else delete o[id]; S.data[col] = o; S.ver++; schedule(); toast(writeErr(e)); return false; }
  finally { S.pending--; if (!S.pending) setSync('הכול שמור'); }
}
async function del(col, id, summary, quiet) {
  const before = S.data[col][id]; if (!before) return;
  const o = { ...S.data[col] }; delete o[id]; S.data[col] = o; S.ver++; schedule();
  if (S.mode === 'db') { try { await sbDel(col, id); if (summary) await addLog(summary, col, 'מחיקה'); } catch (e) { toast(writeErr(e)); } }
  if (!quiet) toast(summary || 'נמחק', async () => { await put(col, id, before, 'שחזור: ' + (summary || ''), col); });
}
function writeErr(e) { console.warn(e); const c = e && e.code; if (c === '42501') return 'אין הרשאה לשמור'; return c === 'invalid_argument' ? 'אין הרשאה לשמור כאן' : c === 'quota_exceeded' ? 'המקום במסד הנתונים מלא' : 'השמירה נכשלה. נסה שוב'; }
async function addLog(summary, kind, action) {
  if (S.mode !== 'db') return;
  try {
    await sbSet('log', uid('l'), { at: nowISO(), summary, kind, action });
    const logs = Object.entries(S.data.log).sort((a, b) => (a[1].at > b[1].at ? 1 : -1));
    if (logs.length > 450) for (const [id] of logs.slice(0, logs.length - 400)) await sbDel('log', id);
  } catch (e) {}
}

/* ---------- routing ---------- */
const NAV = [['home', 'ראשי', 'spark'], ['properties', 'נכסים', 'building'], ['tenants', 'דיירים', 'users'], ['contracts', 'חוזים', 'file'], ['payments', 'תשלומים', 'wallet'], ['alerts', 'התראות', 'bell'], ['reports', 'דוחות', 'chart'], ['settings', 'הגדרות', 'gear']];
const EXTRA = [['requests', 'בקשות מדיירים', 'chat'], ['access', 'כניסת דיירים', 'lock'], ['repairs', 'תקלות', 'wrench'], ['checks', 'כדאי לבדוק', 'check'], ['log', 'יומן שינויים', 'clock']];
const BOTTOM = [['tenants', 'דיירים', 'users'], ['payments', 'תשלומים', 'wallet'], ['home', 'העוזר', 'spark'], ['alerts', 'התראות', 'bell'], ['menu', 'תפריט', 'menu']];
const route = () => { const h = decodeURIComponent(location.hash.slice(1)); const m = h.match(/^(tenant|property)-(.+)$/); if (m) return { v: m[1], id: m[2] }; if (h === 'debts') { UI.pf = 'late'; return { v: 'payments' }; } return { v: h || 'home' }; };
const go = h => { if (location.hash.slice(1) === h) render(); else location.hash = h; };
let raf = 0; function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); setTimeout(() => { if (raf) { cancelAnimationFrame(raf); raf = 0; render(); } }, 120); }
const UI = { ledAll: false, tf: 'active', tq: '', pf: 'all', pm: '', pq: '', tab: 'ledger', mf: 'open', cf: 'active', ry: '' };

function render() {
  const r = route();
  const parent = { tenant: 'tenants', property: 'properties', bank: 'payments' }[r.v] || r.v;
  const x = ready() ? X() : null;
  const al = x ? alerts(x) : [];
  const urgent = al.filter(a => a.lvl === 'red' || a.lvl === 'yel').length;
  const st = S.data.settings.main || {};
  const navBtn = ([k, l, i]) => `<button class="nav" data-go="${k}" ${parent === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${k === 'alerts' && urgent ? `<span class="cnt">${urgent}</span>` : ''}</button>`;
  const now = new Date(), issue = `גיליון ${C.HM[now.getMonth()]} ${now.getFullYear()}`;
  $('#top').innerHTML = `<div class="mast"><button class="brand" data-go="home"><b>${esc(st.businessName || 'ניהול נכסים')}</b><small>${esc(issue)}${x ? ' · ' + x.props.length + ' נכסים · ' + x.tenants.filter(t => !t.archived && x.active(t)).length + ' דיירים' : ''}</small></button><span class="sp"></span><span class="sync" id="sync" role="status">${esc(S.syncText || 'טוען…')}</span>
    <button class="icbtn" id="searchBtn" aria-label="חיפוש">${ic('search', 20)}</button><button class="icbtn" data-go="alerts" aria-label="התראות">${ic('bell', 20)}${urgent ? '<span class="dot"></span>' : ''}</button></div>
    <nav class="navrow" aria-label="תפריט">${NAV.map(navBtn).join('')}<button class="nav" data-go="menu">${ic('menu', 20)}<span>עוד</span></button></nav>`;
  $('#bottom').innerHTML = BOTTOM.map(([k, l, i]) => `<button data-go="${k}" ${parent === k || (k === 'menu' && !BOTTOM.some(b => b[0] === parent)) ? 'aria-current="page"' : ''}${k === 'home' ? ' data-focus="ask"' : ''}>${k === 'home' ? `<span class="orb">${ic(i, 28)}</span>` : ic(i)}<span>${l}</span>${k === 'alerts' && urgent ? `<span class="cnt">${urgent}</span>` : ''}</button>`).join('');
  if (!x) return;
  const views = { bank: vBank, home: vHome, properties: vProperties, property: vProperty, tenants: vTenants, tenant: vTenant, contracts: vContracts, payments: vPayments, alerts: vAlerts, reports: vReports, settings: vSettings, repairs: vRepairs, checks: vChecks, log: vLog, requests: vRequests, access: vAccess };
  const fn = views[r.v] || vHome;
  const same = S.lastView === location.hash, y = scrollY; S.lastView = location.hash;
  const ae = document.activeElement, keepF = AI.el && ae && AI.el.contains(ae) ? ae.id : '', selS = keepF === 'askI' ? ae.selectionStart : null;
  const logTop = AI.el ? AI.el.querySelector('#chatlog').scrollTop : 0;
  $('#main').innerHTML = fn(x, r.id);
  const slot = $('#askSlot');
  if (slot) { slot.replaceWith(askEl()); AI.el.querySelector('#chatlog').scrollTop = logTop; if (keepF) { const f = AI.el.querySelector('#' + keepF); if (f) { f.focus({ preventScroll: true }); if (selS != null) f.setSelectionRange(selS, selS); } } }
  scrollTo(0, same ? y : 0);
  if (UI.focusAsk && slot) { UI.focusAsk = false; const i = AI.el.querySelector('#askI'); i.focus({ preventScroll: true }); AI.el.scrollIntoView({ block: 'center' }); }
  const fab = { properties: ['נכס חדש', 'newProp'], tenants: ['דייר חדש', 'newTenant'], contracts: ['חוזה חדש', 'newContract'], repairs: ['תקלה חדשה', 'newRepair'] }[r.v];
  $('#fabBox').innerHTML = fab && S.canWrite ? `<button class="btn gold fab" data-act="${fab[1]}">${ic('plus', 20)} ${fab[0]}</button>` : '';
}
addEventListener('hashchange', render);

/* ---------- shared ---------- */
/* ---------- bank statement (Excel) ---------- */
const normHe = v => String(v || '').replace(/[״"׳'`\-–,.()\/\\:]/g, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set(['העברה', 'מאת', 'זיכוי', 'מיידי', 'בנק', 'הפועלים', 'לאומי', 'דיסקונט', 'מזרחי', 'טפחות', 'מרכנתיל', 'אגוד', 'יהב', 'ירושלים', 'הבינלאומי', 'שכר', 'דירה', 'שכירות', 'שכ', 'עבור', 'הערת', 'לקוח', 'הפקדת', 'שיק', 'צק', 'צ׳ק', 'העב', 'לאומית', 'מפועלי', 'אגוי', 'י', 'בע', 'מ', 'ב', 'ל', 'ו', 'דרך', 'אתר', 'מסלקה', 'זהב', 'BIT', 'ביט', 'פייבוקס', 'paybox', 'חודש']);
const tokens = v => normHe(v).split(' ').filter(w => w.length >= 2 && !/^\d+$/.test(w) && !STOP.has(w));
const payerName = desc => tokens(desc).slice(0, 4).join(' ');
function bankAliases(x) {
  const map = new Map();
  const add = (tid, txt) => { if (!txt) return; const k = tokens(txt).join(' '); if (!k) return; if (!map.has(tid)) map.set(tid, new Set()); map.get(tid).add(k); };
  for (const t of x.tenants) { if (t.archived) continue; add(t.id, t.name); for (const b of t.bankNames || []) add(t.id, b); }
  for (const p of x.payments) { const t = x.tById[p.tenantId]; if (!t || t.archived) continue; add(t.id, p.accountHolder); if (p.source === 'bank') add(t.id, payerName(p.sourcePayer)); }
  return map;
}
function matchTenant(x, aliases, desc, amount) {
  const dt = new Set(tokens(desc)); if (!dt.size) return null;
  const scores = [];
  for (const [tid, set] of aliases) {
    let best = 0;
    for (const a of set) { const at = a.split(' '); const hit = at.filter(w => dt.has(w)).length; if (!hit) continue; const sc = hit / at.length + hit * 0.25; if (sc > best) best = sc; }
    if (best) { const t = x.tById[tid]; if (t && x.active(t)) best += 0.2; if (t && Math.abs(x.rentFor(t, x.curM) - amount) < 1) best += 0.5; scores.push([tid, best]); }
  }
  scores.sort((a, b) => b[1] - a[1]);
  if (!scores.length || scores[0][1] < 0.6) return null;
  if (scores[1] && scores[1][1] >= scores[0][1] - 0.05) return null;
  return scores[0][0];
}
const toNum = v => { if (typeof v === 'number') return v; const s2 = String(v || '').replace(/[₪,\s]/g, '').replace(/^\((.*)\)$/, '-$1'); const n = parseFloat(s2); return Number.isFinite(n) ? n : 0; };
function toISO(v) {
  if (v instanceof Date && !isNaN(v)) { const d = new Date(v.getTime() + 12 * 3600e3); return d.toISOString().slice(0, 10); }
  if (typeof v === 'number' && v > 20000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 864e5) + 12 * 3600e3); return d.toISOString().slice(0, 10); }
  const m = String(v || '').trim().match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  const m2 = String(v || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/); return m2 ? m2[0] : '';
}
function parseBank(XL, buf) {
  const wb = XL.read(buf, { type: 'array', cellDates: true });
  for (const name of wb.SheetNames) {
    const rows = XL.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: '' });
    for (let h = 0; h < Math.min(rows.length, 40); h++) {
      const hd = rows[h].map(c => normHe(c));
      const iDate = hd.findIndex(c => /^תאריך$/.test(c)) >= 0 ? hd.findIndex(c => /^תאריך$/.test(c)) : hd.findIndex(c => /תאריך/.test(c) && !/ערך/.test(c));
      const iCred = hd.findIndex(c => /זכות/.test(c) && !/חובה/.test(c));
      const iSigned = hd.findIndex(c => /זכות/.test(c) && /חובה/.test(c));
      if (iDate < 0 || (iCred < 0 && iSigned < 0)) continue;
      const iDesc = hd.map((c, i) => /תיאור|פעולה|פרטים|הערה|הערות|תנועה|שם|אסמכתא נוספת/.test(c) && !/סוג/.test(c) ? i : -1).filter(i => i >= 0);
      const iType = hd.findIndex(c => /סוג/.test(c));
      const iRef = hd.findIndex(c => /אסמכת/.test(c));
      const out = [];
      for (const r of rows.slice(h + 1)) {
        const date = toISO(r[iDate]); if (!date) continue;
        const amount = iCred >= 0 ? toNum(r[iCred]) : toNum(r[iSigned]);
        if (!(amount > 0)) continue;
        const desc = [iType >= 0 ? r[iType] : '', ...iDesc.map(i => r[i])].map(v => String(v || '').trim()).filter(Boolean).join(' · ');
        out.push({ date, amount: Math.round(amount * 100) / 100, desc, ref: iRef >= 0 ? String(r[iRef] || '').trim() : '' });
      }
      return { sheet: name, rows: out };
    }
  }
  return null;
}
async function bankFile(file) {
  const box = $('#bankMsg'); const say = t => { if (box) box.innerHTML = t; };
  say('<p class="muted">קורא את הקובץ…</p>');
  let XL; try { XL = await loadXLSX(); } catch (e) { say('<p class="note red">לא הצלחתי לטעון את כלי האקסל. בדוק את החיבור לאינטרנט.</p>'); return; }
  let res; try { res = parseBank(XL, new Uint8Array(await file.arrayBuffer())); } catch (e) { res = null; }
  if (!res) { say('<p class="note red">לא מצאתי בקובץ טבלה עם עמודות "תאריך" ו"זכות". ודא שזה קובץ האקסל שהורדת מאתר הבנק (תנועות בחשבון).</p>'); return; }
  if (!res.rows.length) { say('<p class="note">לא נמצאו בקובץ כניסות כסף (עמודת "זכות").</p>'); return; }
  const x = X(), al = bankAliases(x);
  const queue = {};
  const nextMonth = (tid, date) => { const t = x.tById[tid]; if (!queue[tid]) queue[tid] = x.ledger(t).openMonths.map(r => r.month); const q = queue[tid], dm = date.slice(0, 7); for (const m of [dm, C.addM(dm, -1)]) { const k = q.indexOf(m); if (k >= 0) return q.splice(k, 1)[0]; } return q.shift() || dm; };
  UI.bank = { file: file.name, rows: res.rows.sort((a, b) => (a.date < b.date ? -1 : 1)).map((r, i) => {
    const dup = x.payments.find(p => p.paidAt === r.date && Math.abs(n0(p.amount) - r.amount) < 0.01);
    const tid = dup ? dup.tenantId : matchTenant(x, al, r.desc, r.amount);
    return { ...r, i, tid: tid || '', month: tid && !dup ? nextMonth(tid, r.date) : r.date.slice(0, 7), dup: !!dup, on: !!tid && !dup, auto: !!tid };
  }) };
  render();
}
function vBank(x) {
  const B = UI.bank;
  if (!B) return `<div class="stack">${back('payments', 'חזרה לתשלומים')}<h1>קריאת דף בנק</h1>
   <section class="card stack" style="max-width:720px"><p style="margin:0">מורידים מאתר הבנק את קובץ האקסל של התנועות בחשבון, ומעלים אותו כאן. המערכת מוצאת את הכסף שנכנס, מזהה מאיזה דייר הוא הגיע לפי שם המעביר, ומציגה לך הכול לאישור לפני ששומרים.</p>
   <ol style="margin:0;padding-inline-start:20px;display:grid;gap:6px"><li>באתר הבנק: עובר ושב ← תנועות בחשבון ← בוחרים תקופה.</li><li>לוחצים "ייצוא לאקסל" או על אייקון האקסל.</li><li>מעלים את הקובץ כאן.</li></ol>
   ${S.canWrite ? `<div><button class="btn act big" data-act="bankPick">${ic('down')} בחירת קובץ אקסל</button></div>` : ''}<div id="bankMsg"></div>
   <p class="muted" style="margin:0;font-size:14px">הקובץ נקרא רק כאן בדפדפן ולא נשמר. רק התשלומים שתאשר נרשמים.</p></section></div>`;
  const opts = tenantOpts(x);
  const sel = B.rows.filter(r => r.on && r.tid);
  const row = r => `<div class="item bankrow ${r.on ? 'on' : ''}" style="display:grid;gap:10px">
   <div class="row between" style="flex-wrap:nowrap;align-items:flex-start"><label class="row" style="flex-wrap:nowrap;gap:10px;cursor:pointer;flex:1"><input type="checkbox" class="bk-on" data-i="${r.i}" ${r.on ? 'checked' : ''} style="width:22px;height:22px;accent-color:#1E3A2F;flex:none"><span class="main"><b><span class="num">${esc(C.fmt(r.amount))}</span> · ${heD(r.date)}</b><small>${esc(r.desc || 'ללא תיאור')}</small></span></label>
    ${r.dup ? '<span class="pill p-gry">כבר רשום</span>' : r.auto ? '<span class="pill p-grn">זוהה</span>' : r.tid ? '' : '<span class="pill p-yel">לבחור דייר</span>'}</div>
   <div class="bk-f"><select class="inp bk-t" data-i="${r.i}" aria-label="דייר"><option value="">לא שכירות / לדלג</option>${opts.map(([k, l]) => `<option value="${esc(k)}" ${k === r.tid ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><input class="inp bk-m" data-i="${r.i}" type="month" value="${esc(r.month)}" aria-label="על איזה חודש"></div></div>`;
  return `<div class="stack">${back('payments', 'חזרה לתשלומים')}<div class="row between"><h1>אישור תשלומים מהבנק</h1><button class="btn sm" data-act="bankReset">קובץ אחר</button></div>
   <section class="card"><div class="row between"><span>${esc(B.file)} · נמצאו <b>${B.rows.length}</b> כניסות כסף</span><span class="row" style="gap:6px"><span class="pill p-grn">${B.rows.filter(r => r.auto && !r.dup).length} זוהו</span><span class="pill p-yel">${B.rows.filter(r => !r.tid).length} לבחור</span>${B.rows.some(r => r.dup) ? `<span class="pill p-gry">${B.rows.filter(r => r.dup).length} כבר רשומים</span>` : ''}</span></div>
   <p class="muted" style="margin:8px 0 0">מה שמסומן ✓ יירשם כתשלום. אפשר לשנות דייר או חודש בכל שורה. כשבוחרים דייר בעצמך, המערכת זוכרת את שם המעביר לפעם הבאה.</p></section>
   <div class="list">${B.rows.map(row).join('')}</div>
   ${S.canWrite && !sel.length ? '<p class="muted" style="text-align:center;margin:0">אין תשלומים מסומנים לרישום.</p>' : ''}${S.canWrite && sel.length ? `<div class="cta" style="position:sticky;bottom:calc(84px + env(safe-area-inset-bottom));z-index:5"><button class="btn act big" data-act="bankSave">${ic('check')} לרשום ${sel.length} תשלומים · ${esc(C.fmt(sel.reduce((q, r) => q + r.amount, 0)))}</button></div>` : ''}</div>`;
}
async function bankSave() {
  const B = UI.bank; if (!B) return; const x = X();
  const sel = B.rows.filter(r => r.on && r.tid && C.isYM(r.month));
  let ok = 0; const learn = {};
  for (const r of sel) {
    const t = x.tById[r.tid]; if (!t) continue;
    const done = await put('payments', uid('pay'), { tenantId: t.id, propertyId: t.propertyId || '', amount: r.amount, month: r.month, paidAt: r.date, method: 'העברה', reference: r.ref, sourcePayer: r.desc, source: 'bank', notes: 'מדף בנק' }, '', 'payments');
    if (done) { ok++; if (!r.auto) { const nm = payerName(r.desc); if (nm) (learn[t.id] = learn[t.id] || new Set()).add(nm); } }
  }
  for (const [tid, set] of Object.entries(learn)) { const t = S.data.tenants[tid]; if (!t) continue; const names = [...new Set([...(t.bankNames || []), ...set])].slice(-12); await put('tenants', tid, { ...t, bankNames: names }, '', 'tenants'); }
  await addLog(`ייבוא מדף בנק: ${ok} תשלומים (${B.file})`, 'payments', 'הוספה');
  UI.bank = null; go('payments'); toast(`נרשמו ${ok} תשלומים מדף הבנק`);
}
const tName = (x, id) => (x.tById[id] && x.tById[id].name) || 'דייר לא ידוע';
const pAddr = (x, id) => (x.pById[id] && x.pById[id].address) || 'ללא נכס';
const statusPill = s => `<span class="pill ${{ 'שולם': 'p-grn', 'שולם מראש': 'p-grn', 'שולם חלקית': 'p-yel', 'לא שולם': 'p-red', 'ממתין למועד': 'p-gry', 'ללא חיוב': 'p-gry', 'זיכוי': 'p-grn' }[s] || 'p-gry'}">${esc(s === 'לא שולם' ? 'באיחור' : s)}</span>`;
const payState = (x, t) => { const L = x.ledger(t); return L.balance > 0.5 ? '<span class="pill p-red">באיחור</span>' : '<span class="pill p-grn">שולם</span>'; };
const tenantState = (x, t) => t.archived ? '<span class="pill p-gry">נמחק</span>' : t.moveOut && t.moveOut < x.T ? `<span class="pill p-gry">עזב ב-${heD(t.moveOut)}</span>` : t.moveOut ? `<span class="pill p-yel">עוזב ב-${heD(t.moveOut)}</span>` : x.moveIn(t) > x.T ? `<span class="pill p-gold">נכנס ב-${heD(x.moveIn(t))}</span>` : '<span class="pill p-teal">גר בנכס</span>';
const phoneIntl = p => { const d = String(p || '').replace(/\D/g, ''); return !d ? '' : d.startsWith('972') ? d : d.startsWith('0') ? '972' + d.slice(1) : d; };
const back = (to, label) => `<button class="btn sm" data-go="${to}" style="justify-self:start">${ic('back', 18)} ${label}</button>`;
const sec = (title, icon, body, link, cls) => `<section class="card ${cls || ''}"><div class="sec-h"><h2>${icon ? ic(icon) : ''}${title}</h2>${link || ''}</div>${body}</section>`;
const empty = (text, btn) => `<div class="empty"><span>${text}</span>${btn || ''}</div>`;
const tenantRow = (x, t) => { const L = x.ledger(t); return `<button class="item" data-go="tenant-${esc(t.id)}"><span class="av">${esc(initials(t.name))}</span><span class="main"><b>${esc(t.name)}</b><small>${esc(pAddr(x, t.propertyId))}</small></span><span class="end">${L.balance > 0.5 ? `<b class="debt">${money(L.balance)}</b>` : '<span class="pill p-grn">שולם</span>'}${L.balance > 0.5 ? `<small>${L.openMonths.length} חודשים</small>` : ''}</span></button>`; };
const payRow = (x, p) => `<button class="item" data-act="editPay" data-id="${esc(p.id)}"><span class="av ic">${ic('wallet', 20)}</span><span class="main"><b>${esc(tName(x, p.tenantId))}</b><small>על ${heM(p.month)}${p.method ? ' · ' + esc(p.method) : ''}${p.reference ? ' · ' + esc(p.reference) : ''}</small></span><span class="end"><b>${money(p.amount)}</b><small class="credit" style="font-weight:500">${heD(p.paidAt)}</small></span></button>`;
const repRow = (x, m) => `<button class="item" data-act="editRepair" data-id="${esc(m.id)}"><span class="av ic">${ic('wrench', 20)}</span><span class="main"><b>${esc(m.description || 'תקלה')}</b><small>${esc(pAddr(x, m.propertyId))}${m.technician ? ' · ' + esc(m.technician) : ''}${m.openedAt ? ' · ' + heD(m.openedAt) : ''}</small></span><span class="pill ${m.status === 'טופלה' ? 'p-grn' : m.status === 'בטיפול' ? 'p-yel' : 'p-red'}">${esc(m.status || 'ממתינה')}</span></button>`;
const monthsTxt = n => { const y = Math.floor(n / 12), m = n % 12; const ys = y === 1 ? 'שנה' : y === 2 ? 'שנתיים' : y ? y + ' שנים' : ''; const ms = m === 1 ? 'חודש' : m === 2 ? 'חודשיים' : m ? m + ' חודשים' : ''; return ys && ms ? ys + ' ו' + (/^\d/.test(ms) ? '-' : '') + ms : ys || ms || 'פחות מחודש'; };
const blob = id => { id = String(id || ''); if (id.startsWith('sb:photos/')) return SB_CFG.url + '/storage/v1/object/public/photos/' + id.slice(10).split('/').map(encodeURIComponent).join('/'); if (id.startsWith('sb:files/')) return '#sbfile=' + encodeURIComponent(id.slice(9)); return '/_blob/' + encodeURIComponent(id); };
const waLink = (t, text) => { const ph = phoneIntl(t.phone); return ph ? `https://wa.me/${ph}?text=${encodeURIComponent(text)}` : ''; };
const reminderText = (x, t) => { const L = x.ledger(t), st = S.data.settings.main || {}; return L.balance > 0.5 ? `שלום ${t.name}, תזכורת ידידותית: יתרת שכר הדירה לתשלום היא ${C.fmt(L.balance)} (${L.openMonths.map(r => C.heM(r.month)).join(', ')}). תודה${st.managerName ? ', ' + st.managerName : ''}` : `שלום ${t.name}, `; };

/* ---------- alerts ---------- */
function alerts(x) {
  const out = [];
  for (const { t, L } of x.debtors) out.push({ lvl: L.openMonths.length >= 2 ? 'red' : 'yel', icon: 'wallet', title: `${t.name} באיחור · ${C.fmt(L.balance)}`, sub: `${L.openMonths.length} חודשים פתוחים · ${pAddr(x, t.propertyId)}`, go: 'tenant-' + t.id, k: 1 });
  for (const pl of x.plans) { const s = x.planStats(pl); if (s.late.length) out.push({ lvl: 'red', icon: 'split', title: `תשלום בפריסה באיחור · ${tName(x, pl.tenantId)}`, sub: `${s.late.length} תשלומים שהיו צריכים להגיע, ${C.fmt(s.late.reduce((q, i) => q + n0(i.amount), 0))}`, act: 'viewPlan', id: pl.id, k: 2 }); }
  const ca = x.contractAlerts();
  for (const e of ca.ending) out.push({ lvl: e.days <= 30 ? 'red' : 'yel', icon: 'file', title: `החוזה של ${e.t.name} מסתיים בעוד ${e.days} ימים`, sub: `${pAddr(x, e.t.propertyId)} · ${C.heD(e.c.endDate)}`, go: 'tenant-' + e.t.id, k: 3 });
  for (const e of ca.expired) out.push({ lvl: 'yel', icon: 'file', title: `${e.t.name} גר בלי חוזה מעודכן`, sub: `החוזה נגמר ב-${C.heD(e.c.endDate)}, לפני ${monthsTxt(e.months)}`, go: 'tenant-' + e.t.id, k: 4 });
  for (const c of x.contracts) { const t = x.tById[c.tenantId]; if (t && !t.archived && x.active(t) && c.signed === 'לא חתום') out.push({ lvl: 'yel', icon: 'file', title: `חוזה לא חתום · ${t.name}`, sub: pAddr(x, c.propertyId), go: 'contracts', k: 5 }); }
  for (const m of x.maint) if (m.status !== 'טופלה') out.push({ lvl: m.priority === 'דחופה' ? 'red' : 'yel', icon: 'wrench', title: `תקלה פתוחה: ${m.description || ''}`, sub: `${pAddr(x, m.propertyId)}${m.openedAt ? ' · נפתחה ' + C.heD(m.openedAt) : ''}`, act: 'editRepair', id: m.id, k: 6 });
  for (const { p, s } of x.occ) if (!s.occupied) out.push({ lvl: 'gold', icon: 'building', title: `${p.address} ריק`, sub: s.vacantSince ? `מאז ${C.heD(s.vacantSince)} · הפסד ${C.fmt(s.loss)}` : 'אין דייר רשום', go: 'property-' + p.id, k: 7 });
  for (const r of x.raises()) out.push({ lvl: 'gold', icon: 'up', title: `אפשר להעלות שכ״ד · ${r.t.name}`, sub: `${C.fmt(r.rent)} כבר ${monthsTxt(r.months)} בלי שינוי`, act: 'newRent', id: r.t.id, k: 8 });
  for (const { p } of x.occ) for (const kind of ['חשמל', 'מים']) { const m = x.meterStats(p.id, kind); if (m.lastReading && C.daysBetween(m.lastReading.date, x.T) > 45) out.push({ lvl: 'teal', icon: kind === 'חשמל' ? 'bolt' : 'drop', title: `לא נרשמה קריאת ${kind} ${C.daysBetween(m.lastReading.date, x.T)} ימים`, sub: p.address, go: 'property-' + p.id, k: 9 }); }
  const week = C.addDay(x.T, -7);
  for (const p of x.payments.filter(p => p.paidAt && p.paidAt >= week && x.tById[p.tenantId]).sort((a, b) => (b.paidAt > a.paidAt ? 1 : -1))) out.push({ lvl: 'teal', icon: 'check', title: `תשלום התקבל · ${tName(x, p.tenantId)} · ${C.fmt(p.amount)}`, sub: `${C.heD(p.paidAt)} · על ${C.heM(p.month)}`, act: 'editPay', id: p.id, k: 10 });
  const ord = { red: 0, yel: 1, gold: 2, teal: 3 };
  return out.sort((a, b) => ord[a.lvl] - ord[b.lvl] || a.k - b.k);
}
const alertRow = a => `<button class="item alert" ${a.go ? `data-go="${esc(a.go)}"` : `data-act="${a.act}" data-id="${esc(a.id)}"`}><span class="ai ${a.lvl}">${ic(a.icon, 20)}</span><span class="main"><b>${esc(a.title)}</b><small>${esc(a.sub)}</small></span></button>`;

/* ---------- dashboard ---------- */
function lineChart(x) {
  const ms = C.range(C.addM(x.curM, -11), x.curM).map(m => x.monthTotals(m));
  const max = Math.max(1, ...ms.map(m => Math.max(m.charged, m.received))) * 1.12;
  const W = 1200, H = 230, px = i => W - (i + 0.5) / 12 * W, py = v => H - v / max * H;
  const line = k => ms.map((m, i) => (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(m[k]).toFixed(1)).join('');
  const area = line('received') + `L${px(11)} ${H}L${px(0)} ${H}Z`;
  const ticks = [0, .5, 1].map(f => ({ f, v: max / 1.12 * f }));
  return `<div class="lc-wrap"><div class="lc" role="img" aria-label="הכנסות חודשיות: מה נגבה מול מה שחויב">
   ${ticks.map(t => `<span class="yl" style="top:${(1 - t.f / 1.12) * 100}%"><span class="num">${esc(t.v >= 1000 ? Math.round(t.v / 1000) + 'K' : Math.round(t.v))}</span></span>`).join('')}
   <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>
    <linearGradient id="gl" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stop-color="#C9A24A"/><stop offset="1" stop-color="#9C7A2E"/></linearGradient>
    <linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="rgba(201,162,74,.28)"/><stop offset="1" stop-color="rgba(201,162,74,0)"/></linearGradient>
    <filter id="gw" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    ${ticks.map(t => `<line x1="0" x2="${W}" y1="${py(t.v)}" y2="${py(t.v)}" stroke="rgba(31,35,40,.07)" vector-effect="non-scaling-stroke"/>`).join('')}
    <path d="${area}" fill="url(#ga)"/>
    <path d="${line('charged')}" fill="none" stroke="rgba(30,58,47,.45)" stroke-width="1.5" stroke-dasharray="5 6" vector-effect="non-scaling-stroke"/>
    <path d="${line('received')}" fill="none" stroke="url(#gl)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
   ${ms.map((m, i) => `<span class="pt" title="${esc(C.heM(m.month))}: נגבה ${esc(C.fmt(m.received))} מתוך ${esc(C.fmt(m.charged))}" style="right:${(i + 0.5) / 12 * 100}%;bottom:${m.received / max * 100}%;color:${i === 11 ? '#1E3A2F' : '#C9A24A'}"></span>`).join('')}
  </div><div class="lc-l">${ms.map(m => `<span><span class="lf">${esc(C.HM[+m.month.slice(5) - 1])}</span><span class="ls">${esc(C.HM[+m.month.slice(5) - 1].slice(0, 3))}</span></span>`).join('')}</div></div>
  <div class="legend" style="margin-top:12px"><span><i style="background:#C9A24A"></i>נגבה בפועל</span><span><i style="background:rgba(30,58,47,.45)"></i>חויב</span></div>`;
}
function collectList(x) {
  const m = x.curM;
  const list = x.tenants.filter(t => !t.archived).map(t => { const L = x.ledger(t); return { t, L, r: L.rows.find(z => z.month === m) }; }).filter(o => o.r && o.r.charge > 0.5);
  const paid = list.filter(o => o.r.balance <= 0.5), unpaid = list.filter(o => o.r.balance > 0.5).sort((a, b) => (a.r.due < b.r.due ? -1 : a.r.due > b.r.due ? 1 : b.r.balance - a.r.balance));
  return { list, paid, unpaid, sum: unpaid.reduce((q, o) => q + o.r.balance, 0) };
}
function vHome(x) {
  if (!x.tenants.length) return importCard();
  const st = S.data.settings.main || {}; const first = (st.managerName || '').split(' ')[0];
  const m = x.curM, mName = C.HM[+m.slice(5) - 1], year = m.slice(0, 4);
  const cl = collectList(x), h = new Date().getHours();
  const hello = (h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב') + (first ? ', ' + first : '');
  const head = !cl.list.length ? 'אין חיובים החודש.' : cl.unpaid.length ? `${cl.paid.length === 1 ? "אחד שילם" : cl.paid.length ? cl.paid.length + " שילמו" : "עוד אף אחד לא שילם"}. ${cl.paid.length ? (cl.unpaid.length === 1 ? "אחד עוד לא." : cl.unpaid.length + " עוד לא.") : ""}`.trim() : 'כולם שילמו.';
  const pct = cl.list.length ? Math.round(cl.paid.length / cl.list.length * 100) : 0;
  const income = x.cashIn(m);
  const occN = x.occ.filter(o => o.s.occupied).length, occP = x.occ.length ? Math.round(occN / x.occ.length * 100) : 0;
  const ending = x.contractAlerts().ending.length;
  const al = alerts(x);
  const msg = (t, r) => `שלום ${t.name}, תזכורת ידידותית: שכר הדירה ל${C.heM(m)} (${C.fmt(r.balance)}) עדיין לא התקבל. תודה${st.managerName ? ', ' + st.managerName : ''}`;
  const dueTxt = r => r.due < x.T ? `<span class="debt" style="font-weight:600">היה צריך לשלם ב-${heD(r.due)}</span>` : r.due === x.T ? '<span class="gold">היום יום התשלום</span>' : `יום התשלום ${heD(r.due)}`;
  const idx = cl.unpaid.map(({ t, r }, i) => { const wa = waLink(t, msg(t, r)); return `<div class="idx-r"><span class="idx-n num">${String(i + 1).padStart(2, '0')}</span><a class="idx-m" href="#tenant-${esc(t.id)}"><b>${esc(t.name)}</b><small>${dueTxt(r)}</small></a><b class="idx-a num">${esc(C.fmt(r.balance))}</b><span class="idx-x">${wa ? `<a class="icbtn" href="${wa}" target="_blank" rel="noopener" aria-label="תזכורת בוואטסאפ ל${esc(t.name)}" title="תזכורת בוואטסאפ">${ic('chat', 19)}</a>` : ''}${S.canWrite ? `<button class="btn sm act" data-act="payMonth" data-id="${esc(t.id)}" data-m="${m}">קיבלתי</button>` : ''}</span></div>`; }).join('');
  const props = x.occ.slice().sort((a, b) => String(a.p.address).localeCompare(b.p.address, 'he'));
  const propState = s => { if (!s.occupied) return '<span class="pill p-gry">פנוי</span>'; return s.tenants.some(t => x.ledger(t).balance > 0.5) ? '<span class="pill p-red">חוב</span>' : '<span class="pill p-grn">שולם</span>'; };
  return `<div class="stack" style="gap:28px">
  <section class="cover"><div class="cover-grid">
   <div><div class="kicker">${esc(hello)} · גיליון ${esc(mName)} ${esc(year)}</div>
    <h1 class="cover-h">${esc(mName)}.<em>${esc(head)}</em></h1>
    <p class="cover-sub">נשאר לגבות החודש <b class="num">${esc(C.fmt(cl.sum))}</b><br>חוב כולל <b class="num">${esc(C.fmt(Math.round(x.totalDebt)))}</b> אצל ${x.debtors.length} דיירים</p>
    ${cl.list.length ? `<div class="progress" style="margin-top:18px;max-width:420px"><i style="width:${pct}%"></i></div>` : ''}</div>
   <div id="askSlot"></div></div></section>
  <div class="figs">
   <button class="fig" data-go="payments" data-pf="late"><span class="kicker">חוב פתוח</span><b class="num debt" style="font-weight:900">${esc(C.fmt(Math.round(x.totalDebt)))}</b><small>אצל ${x.debtors.length} דיירים</small></button>
   <button class="fig" data-go="reports"><span class="kicker">נכנס החודש</span><b class="num">${esc(C.fmt(income))}</b><small>מתוך ${esc(C.fmt(x.expectedRent))} צפוי</small></button>
   <button class="fig" data-go="properties"><span class="kicker">תפוסה</span><b class="num">${occP}%</b><small>${occN} מתוך ${x.occ.length} נכסים</small></button>
   <button class="fig" data-go="contracts"><span class="kicker">חוזים</span><b class="num">${ending}</b><small>מסתיימים ב-60 יום</small></button>
  </div>
  <div class="mag">
   <div class="stack" style="gap:30px">
    <article class="story"><header class="story-h"><span class="kicker">01 · גבייה</span><div class="row"><h2>מה לגבות ב${esc(mName)}</h2>${S.canWrite ? `<button class="btn sm" data-go="bank">${ic('down', 16)} דף בנק</button>` : ''}</div><p>${cl.list.length ? `${cl.paid.length} מתוך ${cl.list.length} שילמו · נשאר לגבות <b class="num" style="color:var(--ink)">${esc(C.fmt(cl.sum))}</b>` : 'אין חיובים החודש.'}</p></header>
     ${cl.unpaid.length ? `<div class="idx">${idx}</div>` : empty('כולם שילמו החודש.')}</article>
    <article class="story"><header class="story-h"><span class="kicker">02 · הכנסות</span><div class="row"><h2>שנה אחורה</h2><button class="link" data-go="reports">לדוחות</button></div></header>${lineChart(x)}</article>
   </div>
   <div class="stack" style="gap:30px">
    <article class="story"><header class="story-h"><span class="kicker">03 · בקצרה</span><div class="row"><h2>מה דורש תשומת לב</h2><button class="link" data-go="alerts">הכול</button></div></header>
     ${al.length ? `<div class="list brief">${al.slice(0, 6).map(alertRow).join('')}</div>` : empty('אין התראות. הכול מסודר.')}</article>
    <article class="story"><header class="story-h"><span class="kicker">04 · הנכסים</span><div class="row"><h2>${x.occ.length} נכסים</h2><button class="link" data-go="properties">לכל הנכסים</button></div></header>
     <div class="list">${props.slice(0, 8).map(({ p, s }) => `<button class="item" data-go="property-${esc(p.id)}">${p.photoId ? `<img src="${blob(p.photoId)}" alt="" style="width:56px;height:46px;object-fit:cover;border-radius:4px">` : `<span class="av ic">${ic('building', 20)}</span>`}<span class="main"><b>${esc(p.address)}</b><small>${s.occupied ? esc(s.tenants.map(t => t.name).join(', ')) : 'אין דייר'}</small></span>${propState(s)}</button>`).join('')}</div></article>
   </div>
  </div></div>`;
}

/* ---------- assistant ---------- */
const AI = { msgs: [], hist: [], busy: false, ctl: null, sample: undefined, dict: undefined, listening: false, el: null, base: '', acts: [] };
const askInput = () => AI.el && AI.el.querySelector('#askI');
function askEl() {
  if (AI.el) return AI.el;
  const d = document.createElement('div'); d.className = 'ask'; d.id = 'ask';
  d.innerHTML = `<div class="ask-h">${ic('spark', 20)}<b>העוזר</b><span style="color:rgba(244,237,221,.7);font-weight:500">· מספרים לו מה קרה, או שואלים</span></div>
   <div class="chatlog" id="chatlog" aria-live="polite"></div>
   <form class="askbar" id="askF" autocomplete="off"><button type="button" class="mic" id="micB" aria-label="לדבר" hidden>${ic('mic', 22)}</button><input id="askI" placeholder="למשל: פלדמן שילם 6,000 בהעברה" aria-label="מה קרה היום?" enterkeyhint="send"><button type="submit" class="send" id="sendB" aria-label="שליחה">${ic('send', 22)}</button></form>
   <div class="sugg">${['מי חייב לי?', 'מה לגבות החודש?', 'סיכום החודש', 'חוזים שמסתיימים'].map(q => `<button type="button" data-act="aiAsk" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
   <p class="ask-note" id="askNote"></p>`;
  AI.el = d; drawChat(); drawAskMeta(); return d;
}
function drawAskMeta() {
  if (!AI.el) return;
  const mic = AI.el.querySelector('#micB'); mic.hidden = !AI.dict; mic.classList.toggle('on', AI.listening); mic.setAttribute('aria-label', AI.listening ? 'לסיים לדבר' : 'לדבר');
  AI.el.querySelector('#sendB').disabled = AI.busy;
  const note = AI.el.querySelector('#askNote');
  note.textContent = AI.note || (AI.listening ? 'מקשיב… לחץ שוב על המיקרופון כשסיימת.' : AI.sample === null ? 'אפשר לשאול "מי חייב לי?", "מה לגבות החודש?", או לכתוב "שם הדייר שילם סכום".' : '');
}
function drawChat() {
  if (!AI.el) return;
  const log = AI.el.querySelector('#chatlog');
  log.innerHTML = AI.msgs.map((mm, i) => {
    if (mm.who === 'think') return '<div class="msg think" aria-label="חושב"><i></i><i></i><i></i></div>';
    if (mm.who !== 'card') return `<div class="msg ${mm.who}">${esc(mm.text)}</div>`;
    const a = mm.a;
    const btns = mm.state === 'done' ? `<div class="row">${a.undo ? `<button class="btn sm" data-act="aiUndo" data-i="${i}">ביטול הרישום</button>` : ''}</div>`
      : mm.state === 'no' ? '' : a.link ? `<div class="row"><a class="btn act sm" href="${a.link}" target="_blank" rel="noopener" data-ailink="${i}">${esc(a.btn)}</a><button class="btn sm" data-act="aiNo" data-i="${i}">לא</button></div>`
      : `<div class="row"><button class="btn act sm" data-act="aiDo" data-i="${i}">${ic('check', 18)} ${esc(a.btn || 'לרשום')}</button>${a.edit ? `<button class="btn sm" data-act="aiEdit" data-i="${i}">לערוך</button>` : ''}<button class="btn sm" data-act="aiNo" data-i="${i}">לא</button></div>`;
    return `<div class="acard ${mm.state === 'done' ? 'done' : mm.state === 'no' ? 'no' : ''}"><span class="k">${esc(mm.state === 'done' ? a.doneTxt || 'נרשם' : mm.state === 'no' ? 'בוטל' : a.kind)}</span>${a.big ? `<span class="bg">${esc(a.big)}</span>` : ''}${a.lines.map(l => `<p>${l}</p>`).join('')}${a.warn ? `<p class="warn">${esc(a.warn)}</p>` : ''}${btns}</div>`;
  }).join('');
  log.scrollTop = log.scrollHeight;
  drawAskMeta();
}
function wireDict(d) {
  const show = p => { const i = askInput(); if (i) i.value = (AI.base + (p ? (AI.base ? ' ' : '') + p : '')).trim(); };
  d.onPartial(({ text }) => show(text));
  d.onFinal(({ text }) => { AI.base = (AI.base + text).replace(/^\s+/, ''); show(''); });
  d.onState(({ state, reason }) => {
    AI.listening = state !== 'idle';
    if (state === 'idle') {
      const q = AI.base.trim(); AI.base = '';
      if (reason === 'not_granted') AI.note = 'אין הרשאה למיקרופון. אפשר להקליד.';
      else if (reason === 'unavailable') { AI.note = 'דיבור לא זמין כאן. אפשר להקליד.'; AI.dict = null; }
      else if (reason === 'rate_limited' || reason === 'upstream_error') AI.note = 'הדיבור לא עבד הפעם. נסה שוב או הקלד.';
      else AI.note = '';
      if (q && (reason === 'stopped' || reason === 'viewer_stopped')) aiSend(q);
    } else AI.note = '';
    drawAskMeta();
  });
}
function micToggle() {
  const d = AI.dict; if (!d) return;
  if (AI.listening) { d.stop().catch(() => {}); return; }
  const i = askInput(); AI.base = i ? i.value.trim() : ''; AI.note = '';
  d.start({ language: 'he' }).catch(e => { const c = e && e.code; AI.note = c === 'not_granted' ? 'אין הרשאה למיקרופון. אפשר להקליד.' : c === 'dismissed' || c === 'stopped' ? '' : c === 'unavailable' ? 'דיבור לא זמין כאן. אפשר להקליד.' : 'הדיבור לא עבד הפעם. נסה שוב או הקלד.'; drawAskMeta(); });
}

/* what Claude sees */
function aiData(x) {
  const st = S.data.settings.main || {};
  const tenants = x.tenants.filter(t => !t.archived).map(t => { const L = x.ledger(t); return { id: t.id, name: t.name, property: pAddr(x, t.propertyId), propertyId: t.propertyId || '', livesThere: !!x.active(t), moveOut: t.moveOut || undefined, rent: x.rentFor(t, x.curM), debt: Math.round(L.balance), credit: Math.round(L.credit) || undefined, openMonths: L.openMonths.slice(0, 40).map(r => r.month + ' חסר ' + Math.round(r.balance)), paymentDay: t.paymentDay, bankNames: (t.bankNames || []).slice(0, 4) }; });
  const cur = x.monthTotals(x.curM);
  return {
    today: x.T, currentMonth: x.curM, manager: st.managerName || '',
    totals: { totalDebt: Math.round(x.totalDebt), debtors: x.debtors.length, thisMonthCharged: Math.round(cur.charged), thisMonthReceived: Math.round(cur.received), expectedMonthlyRent: Math.round(x.expectedRent) },
    tenants,
    properties: x.occ.map(({ p, s }) => ({ id: p.id, address: p.address, occupied: s.occupied, tenants: s.tenants.map(t => t.name) })),
    recentPayments: x.payments.slice().sort((a, b) => ((b.paidAt || '') > (a.paidAt || '') ? 1 : -1)).slice(0, 15).map(p => ({ tenant: tName(x, p.tenantId), amount: n0(p.amount), forMonth: p.month, paidAt: p.paidAt, method: p.method })),
    contractsEnding: x.contractAlerts().ending.map(e => ({ tenant: e.t.name, end: e.c.endDate, daysLeft: e.days })),
    openRepairs: x.maint.filter(mm => mm.status !== 'טופלה').map(mm => ({ propertyId: mm.propertyId, property: pAddr(x, mm.propertyId), description: mm.description, status: mm.status })),
  };
}
const AI_RULES = `אתה העוזר של מערכת לניהול דירות להשכרה. המנהל מדבר איתך בעברית, לפעמים בהקלטה קולית עם שגיאות תמלול.
ענה בעברית פשוטה, קצר, בגובה העיניים, בלשון זכר. סכומים כך: 1,234 ₪. אל תמציא נתונים: ענה רק מהנתונים שבהמשך.

כשהמנהל מספר על משהו שקרה (תשלום שהתקבל, חיוב נוסף, זיכוי, תקלה, קריאת מונה, דייר שעזב, העלאת שכר דירה, בקשה לשלוח תזכורת) אל תגיד שרשמת: החזר את הפעולה ב-actions, והמערכת תציג לו כרטיס לאישור. ב-reply כתוב משפט אחד, למשל "הכנתי לך לאישור:".
- זהה את הדייר לפי השם, גם אם נאמר רק שם משפחה, שם פרטי או כינוי, וגם לפי bankNames. אם יש יותר מדייר אחד שמתאים, או שלא ברור, אל תחזיר פעולה: שאל שאלה קצרה.
- סכום במילים ("שש אלף", "אלפיים וחמש מאות") המר למספר.
- תשלום: אם לא נאמר על איזה חודש, השתמש בחודש הפתוח הוותיק ביותר של הדייר (הראשון ב-openMonths), ואם אין חוב אז currentMonth. תאריך התשלום: היום, אלא אם נאמר אחרת. אמצעי: "העברה", או "מזומן", "צ׳ק", "אחר" (ביט ופייבוקס = "אחר" עם notes).
- כמה פעולות במשפט אחד = כמה פריטים ב-actions.
לשאלות: ענה מהנתונים, עם סכום כולל כשמתאים. אפשר להוסיף פעולת open כדי להציע לפתוח מסך.

החזר רק JSON אחד, בלי שום טקסט אחר:
{"reply":"...","actions":[...]}
סוגי פעולות (השתמש רק במזהים מהנתונים):
{"type":"payment","tenantId":"...","amount":6000,"month":"YYYY-MM","paidAt":"YYYY-MM-DD","method":"העברה","reference":"","notes":""}
{"type":"charge","tenantId":"...","kind":"חיוב" או "זיכוי","category":"חשמל|מים|ארנונה|גז|ועד בית|תיקון|אחר","amount":0,"month":"YYYY-MM","notes":""}
{"type":"repair","propertyId":"...","description":"...","priority":"נמוכה|בינונית|דחופה"}
{"type":"meter","propertyId":"...","kind":"חשמל|מים","value":0,"date":"YYYY-MM-DD"}
{"type":"moveOut","tenantId":"...","date":"YYYY-MM-DD"}
{"type":"rent","tenantId":"...","amount":0,"startMonth":"YYYY-MM"}
{"type":"remind","tenantId":"..."}
{"type":"open","to":"tenant-<id> | property-<id> | payments | tenants | contracts | alerts | reports | bank | repairs"}`;

/* turn Claude's (or the local parser's) action into a checked confirmation card */
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
const METHODS = ['העברה', 'צ׳ק', 'מזומן', 'אחר'];
function mkAction(x, a) {
  if (!a || typeof a !== 'object') return null;
  const t = a.tenantId && x.tById[a.tenantId] && !x.tById[a.tenantId].archived ? x.tById[a.tenantId] : null;
  const p = a.propertyId && x.pById[a.propertyId] ? x.pById[a.propertyId] : null;
  const amt = Math.round(toNum(a.amount) * 100) / 100;
  if (a.type === 'payment') {
    if (!t || !(amt > 0)) return null;
    const L = x.ledger(t); const month = C.isYM(a.month) ? a.month : (L.openMonths[0] ? L.openMonths[0].month : x.curM);
    const paidAt = isDate(a.paidAt) ? a.paidAt : x.T;
    let method = String(a.method || 'העברה').replace("'", '׳'); if (method === 'ציק' || method === 'צ\'ק' || method === 'צק') method = 'צ׳ק'; if (!METHODS.includes(method)) method = 'אחר';
    const after = Math.max(0, L.balance - amt);
    const v = { tenantId: t.id, propertyId: t.propertyId || '', amount: amt, month, paidAt, method, reference: String(a.reference || '').slice(0, 60), notes: String(a.notes || '').slice(0, 200) };
    return { kind: 'תשלום שהתקבל', big: C.fmt(amt), btn: 'לרשום', doneTxt: 'התשלום נרשם',
      lines: [`מ<b>${esc(t.name)}</b> · ${esc(pAddr(x, t.propertyId))}`, `על ${heM(month)} · ${esc(method)} · ${heD(paidAt)}${v.reference ? ' · ' + esc(v.reference) : ''}`, L.balance > 0.5 ? `החוב יורד מ-<b class="num">${esc(C.fmt(L.balance))}</b> ל-<b class="num">${esc(C.fmt(after))}</b>` : 'אין לו חוב כרגע. התשלום ייזקף כזכות.'],
      warn: amt > Math.max(L.balance, x.rentFor(t, x.curM)) * 3 && amt > 20000 ? 'הסכום גבוה מהרגיל. ודא שהוא נכון.' : '',
      run: async () => { const id = uid('pay'); const ok = await put('payments', id, v, `תשלום ${C.fmt(amt)} על ${C.heM(month)} · ${t.name} (דרך העוזר)`, 'payments'); return ok && { col: 'payments', id, label: `תשלום ${C.fmt(amt)} · ${t.name}` }; },
      edit: () => payForm(null, t.id, month, v) };
  }
  if (a.type === 'charge') {
    if (!t || !(amt > 0)) return null;
    const kind = a.kind === 'זיכוי' ? 'זיכוי' : 'חיוב', cat = ['חשמל', 'מים', 'ארנונה', 'גז', 'ועד בית', 'תיקון', 'אחר'].includes(a.category) ? a.category : 'אחר';
    const month = C.isYM(a.month) ? a.month : x.curM;
    const v = { tenantId: t.id, propertyId: t.propertyId || '', type: kind, category: cat, amount: amt, month, date: x.T, notes: String(a.notes || '').slice(0, 200) };
    return { kind: kind === 'חיוב' ? 'חיוב נוסף' : 'זיכוי', big: C.fmt(amt), doneTxt: `ה${kind} נרשם`, lines: [`<b>${esc(t.name)}</b> · ${esc(cat)}`, `ל${heM(month)}${v.notes ? ' · ' + esc(v.notes) : ''}`],
      run: async () => { const id = uid('adj'); const ok = await put('adjustments', id, v, `${kind} ${cat} ${C.fmt(amt)} · ${t.name} (דרך העוזר)`, 'adjustments'); return ok && { col: 'adjustments', id, label: `${kind} ${C.fmt(amt)} · ${t.name}` }; } };
  }
  if (a.type === 'repair') {
    if (!p || !String(a.description || '').trim()) return null;
    const pr = ['נמוכה', 'בינונית', 'דחופה'].includes(a.priority) ? a.priority : 'בינונית';
    const o = x.occ.find(z => z.p.id === p.id);
    const v = { propertyId: p.id, description: String(a.description).slice(0, 200), status: 'ממתינה', priority: pr, openedAt: x.T, payer: 'בעל הדירה', tenantId: o && o.s.tenants[0] ? o.s.tenants[0].id : '' };
    return { kind: 'תקלה חדשה', big: v.description, doneTxt: 'התקלה נפתחה', lines: [`${esc(p.address)} · דחיפות ${esc(pr)}`],
      run: async () => { const id = uid('m'); const ok = await put('maintenance', id, v, `תקלה חדשה: ${v.description} · ${p.address} (דרך העוזר)`, 'maintenance'); return ok && { col: 'maintenance', id, label: 'תקלה' }; } };
  }
  if (a.type === 'meter') {
    const kind = a.kind === 'מים' ? 'מים' : 'חשמל', val = toNum(a.value);
    if (!p || !Number.isFinite(val) || a.value === '' || a.value == null) return null;
    const date = isDate(a.date) ? a.date : x.T, last = x.meterStats(p.id, kind).lastReading;
    const v = { propertyId: p.id, kind, value: val, date };
    return { kind: `קריאת ${kind}`, big: val.toLocaleString('he-IL'), doneTxt: 'הקריאה נרשמה', lines: [`${esc(p.address)} · ${heD(date)}`, last ? `הקריאה הקודמת: ${esc(n0(last.value).toLocaleString('he-IL'))} ב-${heD(last.date)}${val >= n0(last.value) ? ' · צריכה ' + esc((val - n0(last.value)).toLocaleString('he-IL')) : ''}` : 'זו הקריאה הראשונה.'],
      warn: last && date >= last.date && val < n0(last.value) ? 'הקריאה נמוכה מהקריאה הקודמת. בדוק את המספר.' : '',
      run: async () => { const id = uid('mt'); const ok = await put('meters', id, v, `קריאת ${kind} ${val} · ${p.address} (דרך העוזר)`, 'meters'); return ok && { col: 'meters', id, label: 'קריאת מונה' }; } };
  }
  if (a.type === 'moveOut') {
    if (!t) return null; const date = isDate(a.date) ? a.date : x.T;
    if (date < (x.moveIn(t) || '0')) return null;
    return { kind: 'דייר עוזב', big: t.name, btn: 'לעצור את החיוב', doneTxt: 'החיוב נעצר', lines: [`היום האחרון בנכס: <b>${heD(date)}</b>`, 'מהתאריך הזה הוא לא מחויב יותר. החודש האחרון יחויב לפי ימים.'],
      run: async () => { const before = S.data.tenants[t.id]; const ok = await put('tenants', t.id, { ...before, moveOut: date }, `${t.name} עזב ב-${C.heD(date)} · החיוב נעצר (דרך העוזר)`, 'tenants'); return ok && { restore: () => put('tenants', t.id, before, `ביטול עזיבה · ${t.name}`, 'tenants') }; },
      edit: () => moveOutForm(t.id) };
  }
  if (a.type === 'rent') {
    if (!t || !(amt > 0)) return null; const sm = C.isYM(a.startMonth) ? a.startMonth : C.addM(x.curM, 1);
    const c = x.conOf(t.id)[0];
    const v = { tenantId: t.id, contractId: c ? c.id : '', amount: amt, startMonth: sm };
    return { kind: 'שכר דירה חדש', big: C.fmt(amt), doneTxt: 'שכר הדירה עודכן', lines: [`<b>${esc(t.name)}</b> · מ${heM(sm)}`, `היום משלם ${esc(C.fmt(x.rentFor(t, x.curM)))} לחודש`],
      run: async () => { const id = uid('r'); const ok = await put('rents', id, v, `שכ״ד חדש ${C.fmt(amt)} מ${C.heM(sm)} · ${t.name} (דרך העוזר)`, 'rents'); return ok && { col: 'rents', id, label: 'שינוי שכ״ד' }; } };
  }
  if (a.type === 'remind') {
    if (!t) return null; const link = waLink(t, reminderText(x, t));
    if (!link) return { kind: 'תזכורת', big: t.name, lines: ['אין לו מספר טלפון במערכת.'], btn: 'לפתוח את הדייר', run: async () => { go('tenant-' + t.id); return { nav: 1 }; } };
    const L = x.ledger(t);
    return { kind: 'תזכורת בוואטסאפ', big: t.name, link, btn: 'לפתוח בוואטסאפ', lines: [L.balance > 0.5 ? `חוב של <b class="num">${esc(C.fmt(L.balance))}</b> · ${L.openMonths.length} חודשים` : 'אין לו חוב כרגע.', 'ההודעה תיפתח בוואטסאפ, ותשלח אותה בעצמך.'] };
  }
  if (a.type === 'open') {
    const to = String(a.to || ''); const mm = to.match(/^(tenant|property)-(.+)$/);
    const ok = mm ? (mm[1] === 'tenant' ? x.tById[mm[2]] : x.pById[mm[2]]) : ['payments', 'tenants', 'contracts', 'alerts', 'reports', 'bank', 'repairs', 'properties'].includes(to);
    if (!ok) return null;
    const lab = mm ? (mm[1] === 'tenant' ? x.tById[mm[2]].name : x.pById[mm[2]].address) : { payments: 'תשלומים', tenants: 'דיירים', contracts: 'חוזים', alerts: 'התראות', reports: 'דוחות', bank: 'קריאת דף בנק', repairs: 'תקלות', properties: 'נכסים' }[to];
    return { kind: 'לפתוח', big: '', lines: [`<b>${esc(lab)}</b>`], btn: 'לפתוח', doneTxt: 'נפתח', run: async () => { go(to); return { nav: 1 }; } };
  }
  return null;
}

/* answers that need no Claude: instant and exact */
function localAnswer(x, q) {
  const s = normHe(q);
  const list = arr => arr.map(l => '• ' + l).join('\n');
  if (/מי חייב|חייבים לי|חובות|כמה חייבים|מי לא משלם/.test(s)) {
    if (!x.debtors.length) return { reply: 'אף אחד לא חייב לך. הכול שולם.' };
    const d = x.debtors.slice().sort((a, b) => b.L.balance - a.L.balance);
    return { reply: `${d.length} דיירים חייבים לך, ${C.fmt(x.totalDebt)} בסך הכול:\n` + list(d.slice(0, 12).map(({ t, L }) => `${t.name}: ${C.fmt(L.balance)} (${L.openMonths.length === 1 ? 'חודש אחד' : L.openMonths.length + ' חודשים'})`)) + (d.length > 12 ? `\nועוד ${d.length - 12}.` : ''), actions: [{ type: 'open', to: 'payments' }] };
  }
  if (/מה לגבות|לגבות החודש|מי לא שילם|מי שילם החודש|מי עוד לא/.test(s)) {
    const cl = collectList(x);
    if (!cl.list.length) return { reply: 'אין חיובים החודש.' };
    if (!cl.unpaid.length) return { reply: `כל ${cl.list.length} הדיירים שילמו את ${C.heM(x.curM)}.` };
    return { reply: `ב${C.heM(x.curM)} שילמו ${cl.paid.length} מתוך ${cl.list.length}. נשאר לגבות ${C.fmt(cl.sum)}:\n` + list(cl.unpaid.map(({ t, r }) => `${t.name}: ${C.fmt(r.balance)}`)) };
  }
  if (/^סיכום|סיכום החודש|מה המצב|איך החודש/.test(s)) {
    const cur = x.monthTotals(x.curM), cl = collectList(x), al = alerts(x).filter(a => a.lvl === 'red');
    return { reply: `${C.heM(x.curM)}:\n` + list([`נגבה ${C.fmt(cur.received)} מתוך ${C.fmt(cur.charged)} שחויבו`, `${cl.paid.length} מתוך ${cl.list.length} דיירים שילמו`, `חוב כולל: ${C.fmt(x.totalDebt)} אצל ${x.debtors.length} דיירים`, `${x.occ.filter(o => o.s.occupied).length} מתוך ${x.occ.length} נכסים מאוכלסים`, `${al.length} דברים דחופים בהתראות`]) };
  }
  if (/חוזים|חוזה מסתיים|מסתיימים/.test(s)) {
    const ca = x.contractAlerts();
    const lines = [...ca.ending.map(e => `${e.t.name}: נגמר בעוד ${e.days} ימים (${C.heD(e.c.endDate)})`), ...ca.expired.map(e => `${e.t.name}: נגמר ב-${C.heD(e.c.endDate)} והוא עדיין גר`)];
    return { reply: lines.length ? 'חוזים שדורשים טיפול:\n' + list(lines) : 'אין חוזים שמסתיימים ב-60 הימים הקרובים.', actions: [{ type: 'open', to: 'contracts' }] };
  }
  return null;
}
/* simple fallback when Claude is not available: "<name> שילם <amount>" */
function localParse(x, q) {
  if (!/שילם|שילמה|העביר|העבירה|קיבלתי|נתן|נתנה|הפקיד/.test(q)) return null;
  const words = new Set(tokens(q));
  const hits = x.tenants.filter(t => !t.archived).map(t => ({ t, n: tokens(t.name).filter(w => words.has(w)).length })).filter(h => h.n).sort((a, b) => b.n - a.n);
  if (!hits.length) return { reply: 'לא זיהיתי את שם הדייר. כתוב את השם כמו שהוא רשום במערכת.' };
  if (hits[1] && hits[1].n === hits[0].n) return { reply: `למי התכוונת? ${hits.filter(h => h.n === hits[0].n).map(h => h.t.name).join(' או ')}` };
  const m = q.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(אלף|אלפים|k)?/);
  if (!m) return { reply: `כמה ${hits[0].t.name} שילם?` };
  const amount = +m[1] * (m[2] ? 1000 : 1);
  const method = /מזומן/.test(q) ? 'מזומן' : /צ.?ק|שיק/.test(q) ? 'צ׳ק' : /ביט|פייבוקס/.test(q) ? 'אחר' : 'העברה';
  return { reply: 'הכנתי לך לאישור:', actions: [{ type: 'payment', tenantId: hits[0].t.id, amount, method, notes: /ביט/.test(q) ? 'ביט' : /פייבוקס/.test(q) ? 'פייבוקס' : '' }] };
}
function aiShow(x, res) {
  let skipped = 0;
  for (const a of (Array.isArray(res.actions) ? res.actions : []).slice(0, 8)) { const c = mkAction(x, a); if (c) AI.msgs.push({ who: 'card', a: c, state: 'new' }); else skipped++; }
  if (skipped) AI.msgs.push({ who: 'ai', text: 'חלק ממה שביקשת לא הצלחתי להבין עד הסוף. נסה לנסח שוב, או השתמש בכפתורים במסך.' });
}
async function aiSend(q) {
  q = String(q || '').trim(); if (!q || AI.busy || !ready()) return;
  const i = askInput(); if (i) i.value = '';
  AI.note = ''; const x = X();
  AI.msgs.push({ who: 'me', text: q }); AI.msgs = AI.msgs.slice(-40);
  const loc = localAnswer(x, q);
  if (loc) { AI.msgs.push({ who: 'ai', text: loc.reply }); aiShow(x, loc); AI.hist.push({ role: 'user', content: q }, { role: 'assistant', content: loc.reply }); drawChat(); return; }
  if (!AI.sample) {
    const lp = localParse(x, q);
    AI.msgs.push({ who: 'ai', text: lp ? lp.reply : 'כרגע אני מבין רק משפטים כמו "פלדמן שילם 6,000", "מי חייב לי?" או "מה לגבות החודש?".' });
    if (lp) aiShow(x, lp); drawChat(); return;
  }
  AI.busy = true; AI.msgs.push({ who: 'think' }); drawChat();
  const ctl = AI.ctl = new AbortController();
  try {
    const turns = [{ role: 'user', content: AI_RULES + '\n\nהנתונים (JSON):\n' + JSON.stringify(aiData(x)) }, ...AI.hist.slice(-8), { role: 'user', content: q }];
    const res = await AI.sample.json(turns, { modelTier: 'quick', cache: false, signal: ctl.signal });
    AI.msgs = AI.msgs.filter(mm => mm.who !== 'think');
    const reply = res && typeof res.reply === 'string' && res.reply.trim() ? res.reply.trim() : (res && res.actions && res.actions.length ? 'הכנתי לך לאישור:' : 'לא הבנתי. נסה לנסח אחרת.');
    AI.msgs.push({ who: 'ai', text: reply.slice(0, 3000) });
    if (res) aiShow(X(), res);
    AI.hist.push({ role: 'user', content: q }, { role: 'assistant', content: reply }); AI.hist = AI.hist.slice(-12);
  } catch (e) {
    AI.msgs = AI.msgs.filter(mm => mm.who !== 'think');
    const c = e && e.code;
    if (c === 'cancelled') {}
    else if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(c)) {
      AI.sample = null; const lp = localParse(x, q);
      AI.msgs.push({ who: 'ai', text: lp ? lp.reply : 'בלי אישור להשתמש ב-Claude אני מבין רק משפטים פשוטים, כמו "פלדמן שילם 6,000" או "מי חייב לי?".' }); if (lp) aiShow(x, lp);
    } else AI.msgs.push({ who: 'ai', text: c === 'rate_limited' ? 'יותר מדי בקשות ברגע זה. נסה שוב בעוד דקה.' : c === 'session_expired' ? 'צריך להתחבר מחדש ל-Claude.' : c === 'invalid_json' ? 'לא הבנתי עד הסוף. נסה לנסח שוב.' : 'משהו השתבש בחיבור. נסה שוב.' });
  } finally { AI.busy = false; AI.ctl = null; drawChat(); }
}
async function aiCard(i, what) {
  const mm = AI.msgs[i]; if (!mm || mm.who !== 'card') return;
  if (what === 'no') { mm.state = 'no'; return drawChat(); }
  if (what === 'edit') { mm.state = 'no'; drawChat(); return mm.a.edit && mm.a.edit(); }
  if (what === 'link') { mm.state = 'done'; mm.a.doneTxt = 'נפתח בוואטסאפ'; return drawChat(); }
  if (what === 'undo') { const u = mm.a.undo; if (!u) return; mm.a.undo = null; if (u.col) await del(u.col, u.id, 'ביטול: ' + u.label, true); else if (u.restore) await u.restore(); mm.state = 'no'; mm.a.lines = [...mm.a.lines]; toast('הרישום בוטל'); return drawChat(); }
  if (mm.state !== 'new' || mm.busy) return; mm.busy = true;
  const r = await mm.a.run(); mm.busy = false;
  if (r) { mm.state = 'done'; if (!r.nav) { mm.a.undo = r; toast(mm.a.doneTxt || 'נרשם'); } }
  drawChat();
}

function importCard() { return `<section class="card stack" style="max-width:640px;margin:auto"><h1>עוד אין נתונים</h1><p style="margin:0">מתחילים בהוספת נכס ודייר.</p></section>`; }
async function runImport() {}
function meterMini(x, pid, kind) {
  const m = x.meterStats(pid, kind), unit = kind === 'חשמל' ? 'kWh' : 'מ״ק';
  const uses = m.uses.slice(-12), mx = Math.max(1, ...uses.map(u => Math.abs(u.use)));
  return `<div class="card" style="padding:14px;background:#FCF8EF;box-shadow:none"><div class="row between"><h3 class="row" style="gap:8px;color:var(--gold)">${ic(kind === 'חשמל' ? 'bolt' : 'drop', 22)}<span style="color:var(--ink)">${kind}</span></h3>${S.canWrite ? `<button class="btn sm" data-act="newMeter" data-id="${esc(pid)}" data-kind="${kind}">${ic('plus', 16)} קריאה</button>` : ''}</div>
   ${m.lastReading ? `<div class="meter" style="margin-top:10px"><div><small>${m.last ? 'צריכה אחרונה' : 'קריאה ראשונה'}</small><div class="val"><span class="num">${esc((m.last ? m.last.use : n0(m.lastReading.value)).toLocaleString('he-IL'))}</span> <small>${unit}</small></div>${m.pct != null ? `<small class="${m.pct > 0 ? 'up' : 'down'}">${ic(m.pct > 0 ? 'up' : 'dn', 13)} <span class="num">${Math.abs(m.pct)}%</span> מהתקופה הקודמת</small>` : ''}</div>
    <div style="display:grid;gap:4px;justify-items:end"><div class="spark" style="width:100%;justify-content:flex-end">${uses.length ? uses.map(u => `<i style="height:${Math.max(4, Math.abs(u.use) / mx * 100)}%" title="${esc(C.heD(u.from))}–${esc(C.heD(u.to))}: ${esc(u.use)} ${unit}"></i>`).join('') : ''}</div><small>קריאה אחרונה: ${heD(m.lastReading.date)} · <span class="num">${esc(n0(m.lastReading.value).toLocaleString('he-IL'))}</span></small></div></div>`
   : `<p class="muted" style="margin:8px 0 0">עוד לא נרשמה קריאה.</p>`}</div>`;
}
function vProperties(x) {
  const list = x.occ.slice().sort((a, b) => b.s.occupied - a.s.occupied || String(a.p.address).localeCompare(b.p.address, 'he'));
  return `<div class="stack"><div class="row between"><h1>נכסים</h1><small>${x.occ.filter(o => o.s.occupied).length} מאוכלסים · ${x.occ.filter(o => !o.s.occupied).length} פנויים</small></div>
  <div class="grid3">${list.map(({ p, s }) => { const late = s.tenants.some(t => x.ledger(t).balance > 0.5); return `<button class="card item" style="display:grid;gap:10px;align-items:start;padding:14px" data-go="property-${esc(p.id)}">
   ${p.photoId ? `<img class="photo" src="${blob(p.photoId)}" alt="">` : ''}
   <div class="row between" style="flex-wrap:nowrap"><span class="row" style="flex-wrap:nowrap"><span class="av ic">${ic('building', 22)}</span><b style="font-size:17px">${esc(p.address)}</b></span>${!s.occupied ? '<span class="pill p-gry">פנוי</span>' : late ? '<span class="pill p-red">באיחור</span>' : '<span class="pill p-grn">שולם</span>'}</div>
   <small>${s.occupied ? esc(s.tenants.map(t => t.name).join(', ')) : s.vacantSince ? 'ריק מאז ' + heD(s.vacantSince) + ' · הפסד ' + esc(C.fmt(s.loss)) : 'אין דייר'}</small>
   <div>${p.rent ? money(p.rent) + ' <small>לחודש</small>' : ''}</div></button>`; }).join('')}</div></div>`;
}
function vProperty(x, id) {
  const p = x.pById[id]; if (!p) return `<section class="card">${empty('הנכס לא נמצא.', back('properties', 'לנכסים'))}</section>`;
  const s = x.propState(p);
  const past = x.tenants.filter(t => t.propertyId === id && !s.tenants.includes(t) && !t.archived).sort((a, b) => ((b.moveOut || '') > (a.moveOut || '') ? 1 : -1));
  const reps = x.maint.filter(m => m.propertyId === id);
  const f = (l, v) => v ? `<div><span>${l}</span><b>${esc(v)}</b></div>` : '';
  return `<div class="stack">${back('properties', 'חזרה לנכסים')}
  <section class="card"><div class="prop-c" style="grid-template-columns:minmax(0,1fr) ${p.photoId ? 'minmax(0,320px)' : 'auto'}">
   <div class="stack" style="gap:12px"><div class="row"><h1>${esc(p.address)}</h1>${s.occupied ? '<span class="pill p-teal">מאוכלס</span>' : '<span class="pill p-gry">פנוי</span>'}</div>
    <small>${esc(p.propertyType || '')}${p.rooms ? ' · ' + esc(p.rooms) + ' חדרים' : ''}${p.size ? ' · ' + esc(p.size) + ' מ״ר' : ''}</small>
    ${!s.occupied && s.vacantSince ? `<p class="note red">ריק מאז ${heD(s.vacantSince)}, ${s.vacantDays} ימים. הפסד משוער: <b>${money(s.loss)}</b></p>` : ''}
    <div class="facts">${f('שכ״ד מבוקש', p.rent ? C.fmt(p.rent) : '')}${f('קומה', p.floor)}${f('ריהוט', [p.furnished, p.furnitureDetails].filter(Boolean).join(' · '))}${f('חניה', p.parking)}${f('מחסן', p.storage)}${f('מעלית', p.elevator)}${f('מרפסת', p.balcony)}${f('הערה לתקופה ריקה', p.vacancyReason)}</div>
    ${p.notes ? `<p class="note">${esc(p.notes)}</p>` : ''}
    ${S.canWrite ? `<div class="actions"><button class="btn" data-act="editProp" data-id="${esc(id)}">${ic('edit', 18)} עריכה</button>${S.assets ? `<button class="btn" data-act="photo" data-id="${esc(id)}">${ic('camera', 18)} ${p.photoId ? 'החלפת תמונה' : 'הוספת תמונה'}</button>` : ''}<button class="btn" data-act="newRepair" data-id="${esc(id)}">${ic('wrench', 18)} תקלה</button></div>` : ''}</div>
   ${p.photoId ? `<img class="photo" src="${blob(p.photoId)}" alt="תמונה של ${esc(p.address)}">` : ''}</div></section>
  ${sec('מדדים: חשמל ומים', 'wave', `<div class="grid2">${meterMini(x, id, 'חשמל')}${meterMini(x, id, 'מים')}</div>${meterList(x, id)}`)}
  <div class="grid2">
  ${sec('דיירים עכשיו', 'users', s.tenants.length ? `<div class="list">${s.tenants.map(t => tenantRow(x, t)).join('')}</div>` : empty('אין דייר כרגע.', S.canWrite ? `<button class="btn act" data-act="newTenant" data-id="${esc(id)}">דייר חדש לנכס</button>` : ''))}
  ${past.length ? sec('דיירים קודמים', 'clock', `<div class="list">${past.map(t => tenantRow(x, t)).join('')}</div>`) : ''}
  ${reps.length ? sec('תקלות', 'wrench', `<div class="list">${reps.map(m => repRow(x, m)).join('')}</div>`) : ''}</div></div>`;
}
const meterList = (x, pid) => { const rs = x.meters.filter(r => r.propertyId === pid).sort((a, b) => (b.date > a.date ? 1 : -1)).slice(0, 12); return rs.length ? `<details style="margin-top:12px"><summary class="link" style="cursor:pointer">כל הקריאות (${rs.length})</summary><div class="list" style="margin-top:8px">${rs.map(r => `<button class="item" data-act="editMeter" data-id="${esc(r.id)}"><span class="main"><b>${esc(r.kind)} · <span class="num">${esc(n0(r.value).toLocaleString('he-IL'))}</span></b><small>${heD(r.date)}${r.notes ? ' · ' + esc(r.notes) : ''}</small></span></button>`).join('')}</div></details>` : ''; };

/* ---------- tenants ---------- */
function vTenants(x) {
  const all = x.tenants, f = UI.tf, q = UI.tq.trim();
  const g = { active: all.filter(t => !t.archived && x.active(t)), late: all.filter(t => !t.archived && x.ledger(t).balance > 0.5), left: all.filter(t => !t.archived && !x.active(t)), deleted: all.filter(t => t.archived) };
  g.all = all.filter(t => !t.archived);
  let rows = q ? all.filter(t => [t.name, t.phone, pAddr(x, t.propertyId), t.idNumber].join(' ').includes(q)) : (g[f] || g.active);
  rows = rows.slice().sort((a, b) => x.ledger(b).balance - x.ledger(a).balance || String(a.name).localeCompare(b.name, 'he'));
  const chip = (k, l) => `<button class="chip" data-tf="${k}" aria-pressed="${f === k && !q}">${l}<i class="num">${g[k].length}</i></button>`;
  return `<div class="stack"><h1>דיירים</h1>
   <input class="searchbox" id="tq" type="search" placeholder="חיפוש לפי שם, טלפון או כתובת" value="${esc(UI.tq)}" aria-label="חיפוש דיירים">
   <div class="seg-tabs">${chip('active', 'גרים עכשיו')}${chip('late', 'באיחור')}${chip('left', 'עזבו')}${chip('all', 'כולם')}${g.deleted.length ? chip('deleted', 'נמחקו') : ''}</div>
   ${rows.length ? `<div class="grid3">${rows.map(t => { const L = x.ledger(t); return `<button class="card item" style="padding:16px;gap:14px" data-go="tenant-${esc(t.id)}"><span class="av" style="width:64px;height:64px;font-size:20px">${esc(initials(t.name))}</span><span class="main" style="gap:6px"><b style="font-size:18px">${esc(t.name)}</b><small>${esc(pAddr(x, t.propertyId))}</small><span class="row" style="gap:6px">${L.balance > 0.5 ? `<span class="pill p-red">לא שולם · <span class="num">${esc(C.fmt(L.balance))}</span></span>` : '<span class="pill p-teal">שולם</span>'}${!x.active(t) ? tenantState(x, t) : ''}</span></span></button>`; }).join('')}</div>` : `<section class="card">${empty(q ? 'לא נמצא דייר כזה.' : 'אין דיירים ברשימה הזו.', S.canWrite ? '<button class="btn act" data-act="newTenant">דייר חדש</button>' : '')}</section>`}</div>`;
}

function contractCard(x, t) {
  const c = x.conOf(t.id)[0];
  if (!c) return sec('תקופת חוזה', 'cal', empty('אין חוזה רשום.', S.canWrite ? `<button class="btn" data-act="newContract" data-id="${esc(t.id)}">${ic('plus', 16)} חוזה</button>` : ''));
  const start = c.startDate, end = c.endDate, T = x.T;
  let pct = 0, txt = '';
  if (end) { const tot = Math.max(1, C.daysBetween(start, end)); pct = Math.max(0, Math.min(100, C.daysBetween(start, T) / tot * 100)); const dl = C.daysBetween(T, end); txt = dl >= 0 ? `נותרו ${dl} ימים` : `החוזה נגמר לפני ${-dl} ימים`; } else txt = 'ללא תאריך סיום';
  const dots = [0, 25, 50, 75, 100];
  return sec('תקופת חוזה', 'cal', `<div class="tl"><span class="fill" style="width:${pct}%"></span>${dots.map(d => `<i class="${d <= pct ? 'on' : ''}" style="right:${d}%"></i>`).join('')}<i class="now" style="right:${pct}%" title="היום"></i></div>
   <div class="row between" style="align-items:flex-start"><div><small>תחילת חוזה</small><br><b>${heD(start)}</b></div><div class="row" style="gap:6px;color:${end && end < T ? 'var(--red)' : 'var(--gold)'}">${ic('lock', 18)}<b>${esc(txt)}</b></div><div style="text-align:end"><small>סיום חוזה</small><br><b>${end ? heD(end) : '—'}</b></div></div>
   <div class="row" style="margin-top:10px">${conPill(x, c)}${c.signed ? `<span class="pill ${c.signed === 'חתום' ? 'p-teal' : 'p-red'}">${esc(c.signed)}</span>` : ''}<span class="sp" style="flex:1"></span>${c.fileId ? `<a class="pdf" href="${blob(c.fileId)}" target="_blank" rel="noopener" aria-label="פתיחת החוזה">PDF</a>` : ''}<button class="link" data-act="editContract" data-id="${esc(c.id)}">עריכה</button></div>`);
}
function vTenant(x, id) {
  const t = x.tById[id]; if (!t) return `<section class="card">${empty('הדייר לא נמצא.', back('tenants', 'לדיירים'))}</section>`;
  const L = x.ledger(t), p = x.pById[t.propertyId], c = x.conOf(id)[0], wa = waLink(t, reminderText(x, t));
  const owe = L.balance > 0.5, open = L.openMonths, left = t.moveOut && t.moveOut <= x.T;
  const byM = Object.fromEntries(L.rows.map(r => [r.month, r]));
  const y0 = +(L.start || x.curM).slice(0, 4), y1 = +x.curM.slice(0, 4);
  const cls = r => !r ? 'none' : ['שולם', 'שולם מראש', 'זיכוי'].includes(r.status) ? 'ok' : r.status === 'שולם חלקית' ? 'part' : r.status === 'לא שולם' ? 'no' : 'wait';
  const years = []; for (let y = y1; y >= y0; y--) years.push(y);
  const grid = years.map(y => `<div class="yr"><b class="num">${y}</b><div class="mg">${C.range(y + '-01', y + '-12').map(m => { const r = byM[m]; const k = cls(r); const lab = C.HM[+m.slice(5) - 1].slice(0, 3); return r ? `<button class="mc ${k}" data-act="month" data-id="${esc(id)}" data-m="${m}" aria-label="${esc(C.heM(m))}: ${esc(r.status)}${r.balance ? ', חסר ' + esc(C.fmt(r.balance)) : ''}">${lab}</button>` : `<span class="mc none" aria-hidden="true">${lab}</span>`; }).join('')}</div></div>`).join('');
  const dl = c ? x.daysLeft(c) : null;
  const tabs = [['ledger', 'פירוט'], ['pays', 'תשלומים'], ['contracts', 'חוזה ושכ״ד'], ['info', 'פרטים']];
  const tab = tabs.some(z => z[0] === UI.tab) ? UI.tab : 'ledger';
  let body = '';
  if (tab === 'ledger') {
    const rows = L.rows.slice().reverse(), shown = UI.ledAll ? rows : rows.slice(0, 12);
    body = `${L.ignored.length ? `<p class="note">${L.ignored.length} תשלומים (${money(L.ignoredSum)}) הם מלפני ${heM(L.start)}, ולכן לא נספרים כאן.</p>` : ''}
    <div class="list only-mob">${shown.map(r => `<button class="item" data-act="month" data-id="${esc(id)}" data-m="${r.month}"><span class="main"><b>${heM(r.month)}</b><small>חויב ${esc(C.fmt(r.charge))} · שולם ${esc(C.fmt(r.paid + (r.covered || 0)))}</small></span><span class="end">${statusPill(r.status)}${r.balance ? `<small class="debt">חסר ${esc(C.fmt(r.balance))}</small>` : ''}</span></button>`).join('')}<div class="item" style="background:var(--goldbg)"><span class="main"><b>סה״כ</b><small>חויב ${esc(C.fmt(L.charged))} · שולם ${esc(C.fmt(L.paid))}</small></span>${owe ? `<b class="debt">${money(L.balance)}</b>` : '<b class="credit">0</b>'}</div></div>
    <div class="scroll tbox only-desk"><table class="stk"><thead><tr><th>חודש</th><th>חיוב</th><th>שולם</th><th>חסר</th><th>מצב</th></tr></thead><tbody>
    ${shown.map(r => `<tr><td data-l="חודש"><b>${heM(r.month)}</b>${r.days && r.days < r.daysInMonth ? `<br><small>${r.days} מתוך ${r.daysInMonth} ימים</small>` : ''}</td><td data-l="חיוב">${money(r.charge)}</td><td data-l="שולם">${money(r.paid + (r.covered || 0))}</td><td data-l="חסר">${r.balance ? `<b class="debt">${money(r.balance)}</b>` : '—'}</td><td data-l="מצב">${statusPill(r.status)}</td></tr>`).join('')}
    <tr class="sum"><td data-l="">סה״כ</td><td data-l="חויב">${money(L.charged)}</td><td data-l="שולם">${money(L.paid)}</td><td data-l="חסר">${owe ? `<span class="debt">${money(L.balance)}</span>` : '0'}</td><td></td></tr></tbody></table></div>
    ${rows.length > 12 ? `<button class="link" data-act="ledAll">${UI.ledAll ? 'להציג רק את 12 האחרונים' : `להציג את כל ${rows.length} החודשים`}</button>` : ''}`;
  } else if (tab === 'pays') {
    const ps = x.paysOf(t.id), pls = x.plansOf(t.id), as = x.adjOf(t.id);
    body = `${pls.length ? `<h3>תוכנית פריסה</h3><div class="list">${pls.map(pl => planRow(x, pl)).join('')}</div>` : ''}
    <h3>${ps.length} תשלומים · ${money(ps.reduce((q, pp) => q + n0(pp.amount), 0))}</h3>
    ${ps.length ? `<div class="list">${ps.map(pp => payRow(x, pp)).join('')}</div>` : empty('עוד לא נרשמו תשלומים.')}
    ${as.length ? `<h3>חיובים נוספים וזיכויים</h3><div class="list">${as.map(a => `<button class="item" data-act="editAdj" data-id="${esc(a.id)}"><span class="main"><b>${esc(a.category || a.type)}</b><small>${heM(a.month)}${a.notes ? ' · ' + esc(a.notes) : ''}</small></span><b class="${a.type === 'חיוב' ? 'debt' : 'credit'}">${a.type === 'חיוב' ? '+' : '−'}${money(a.amount)}</b></button>`).join('')}</div>` : ''}`;
  } else if (tab === 'contracts') {
    const cs = x.conOf(t.id), rs = x.rentsOf(t.id);
    body = `${cs.length ? `<div class="list">${cs.map(cc => `<button class="item" data-act="editContract" data-id="${esc(cc.id)}"><span class="av ic">${ic('file', 20)}</span><span class="main"><b>${heD(cc.startDate)} עד ${cc.endDate ? heD(cc.endDate) : 'ללא סיום'}</b><small>${esc(pAddr(x, cc.propertyId))}${cc.signed ? ' · ' + esc(cc.signed) : ''}</small></span><span class="end"><b>${money(cc.monthlyRent)}</b>${conPill(x, cc)}</span></button>`).join('')}</div>` : empty('אין חוזה רשום.')}
    ${rs.length ? `<h3>שינויים בשכר הדירה</h3><div class="list">${rs.map(r => `<button class="item" data-act="editRent" data-id="${esc(r.id)}"><span class="main"><b>מ${heM(r.startMonth)}</b><small>${esc(r.notes || '')}</small></span><b>${money(r.amount)}</b></button>`).join('')}</div>` : ''}`;
  } else {
    const f = (l, v, w) => v ? `<div${w ? ' class="w"' : ''}><span>${l}</span><b>${v}</b></div>` : '';
    body = `<div class="facts">${f('נכס', `<a href="#property-${esc(t.propertyId)}">${esc(pAddr(x, t.propertyId))}</a>`, 1)}${f('טלפון', t.phone ? `<a class="ltr" href="tel:${esc(t.phone)}">${esc(t.phone)}</a>` : '')}${f('מייל', t.email ? `<a class="ltr" href="mailto:${esc(t.email)}">${esc(t.email)}</a>` : '', 1)}${f('תעודת זהות', t.idNumber ? `<span class="ltr">${esc(t.idNumber)}</span>` : '')}${f('נכנס לנכס', heD(x.moveIn(t)))}${f('עזב', heD(t.moveOut))}${f('יום תשלום בחודש', t.paymentDay ? esc(t.paymentDay) : '')}${f('סופרים חוב מ', heM(L.start))}${f('יתרת פתיחה', n0(t.openingBalance) ? money(t.openingBalance) : '')}${f('חשמל עבר על שמו', heD(t.electricityChangedAt))}${f('מים עברו על שמו', heD(t.waterChangedAt))}${f('ארנונה עברה על שמו', heD(t.arnonaChangedAt))}${f('גז עבר על שמו', heD(t.gasChangedAt))}</div>
    ${accessBox(t)}${t.notes ? `<p class="note" style="white-space:pre-line">${esc(t.notes)}</p>` : ''}${p ? `<button class="link" data-go="property-${esc(p.id)}">לדף הנכס: פרטי הדירה, מוני חשמל ומים</button>` : ''}`;
  }
  return `<div class="stack tpage">${back('tenants', 'חזרה לדיירים')}
  <section class="card">
   <div class="thero"><span class="av lg">${esc(initials(t.name))}</span><div class="who"><h1>${esc(t.name)}</h1>
    <div class="meta">${p ? `<a href="#property-${esc(p.id)}">${ic('pin', 18)} ${esc(p.address)}</a>` : ''}${t.phone ? `<a href="tel:${esc(t.phone)}">${ic('phone', 18)} <span class="ltr">${esc(t.phone)}</span></a>` : ''}${t.moveOut || t.archived ? tenantState(x, t) : ''}</div></div></div>
   <div class="bal-box ${owe ? 'owe' : 'ok'}"><small>${owe ? 'חייב' : 'מצב החשבון'}</small><div class="balance ${owe ? 'debt' : 'credit'}">${owe ? money(L.balance) : L.credit > 0.5 ? money(L.credit) + ' <small>זכות</small>' : 'הכול שולם'}</div>
    <p>${owe ? `${open.length === 1 ? 'חודש אחד לא שולם' : open.length + ' חודשים לא שולמו'} במלואם. החודשים באדום למטה.` : L.credit > 0.5 ? 'שילם יותר ממה שחויב. העודף יכסה את החודשים הבאים.' : 'אין חוב. כל החודשים שולמו.'}</p></div>
   ${S.canWrite ? `<div class="big-actions"><button class="btn act big" data-act="payTenant" data-id="${esc(t.id)}">${ic('wallet')} קיבלתי תשלום</button>${owe && wa ? `<a class="btn big" href="${wa}" target="_blank" rel="noopener">${ic('chat')} שלח תזכורת</a>` : ''}<button class="btn big more" data-act="tmore" data-id="${esc(t.id)}" aria-label="עוד פעולות">${ic('menu')} עוד</button></div>` : ''}
  </section>
  <section class="card"><div class="sec-h"><h2>${ic('cal')}חודשים</h2><div class="legend"><span><i class="lg ok"></i>שולם</span><span><i class="lg no"></i>לא שולם</span><span><i class="lg part"></i>חלקי</span></div></div>
   <div class="years">${grid}</div><p class="muted" style="margin:12px 0 0;font-size:14px">לחיצה על חודש מראה מה חויב ומה שולם בו.</p></section>
  <button class="card cline" data-tab="contracts" data-scroll="1">${ic('file')}<span class="main">${c ? `<b>חוזה עד ${c.endDate ? heD(c.endDate) : '—'}</b><small>${dl == null ? 'ללא תאריך סיום' : dl >= 0 ? `נותרו ${dl} ימים` : `נגמר לפני ${-dl} ימים, הדייר עדיין גר`} · ${money(x.rentFor(t, x.curM))} לחודש</small>` : '<b>אין חוזה רשום</b><small>אפשר להוסיף מ"עוד"</small>'}</span>${c && dl != null && dl < 0 ? '<span class="pill p-red">נגמר</span>' : c && dl != null && dl <= 60 ? '<span class="pill p-yel">מסתיים בקרוב</span>' : ''}</button>
  <div class="seg-tabs" id="ttabs" role="tablist">${tabs.map(([k, l]) => `<button class="chip" role="tab" data-tab="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>
  <section class="card stack">${body}</section></div>`;
}
function monthSheet(tid, m) {
  const x = X(), t = x.tById[tid]; if (!t) return; const r = x.ledger(t).rows.find(z => z.month === m); if (!r) return;
  const pays = x.paysOf(tid).filter(pp => pp.month === m);
  $('#modal').innerHTML = `<div class="scrim" data-close><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(C.heM(m))}"><header><h2>${heM(m)} · ${esc(t.name)}</h2><button class="x" data-close aria-label="סגירה">×</button></header><div class="body">
   <div>${statusPill(r.status)}</div>
   <div class="facts"><div><span>חויב</span><b>${money(r.charge)}</b></div><div><span>שולם</span><b>${money(r.paid + (r.covered || 0))}</b></div><div><span>חסר</span><b class="${r.balance ? 'debt' : ''}">${money(r.balance)}</b></div></div>
   ${r.days && r.days < r.daysInMonth ? `<p class="muted" style="margin:0">חודש חלקי: ${r.days} מתוך ${r.daysInMonth} ימים.</p>` : ''}
   ${r.extra ? `<p class="muted" style="margin:0">כולל חיוב נוסף של ${money(r.extra)}.</p>` : ''}${r.credit ? `<p class="muted" style="margin:0">אחרי זיכוי של ${money(r.credit)}.</p>` : ''}
   ${r.covered ? `<p class="muted" style="margin:0">${money(r.covered)} כוסו מתשלום עודף.</p>` : ''}
   ${pays.length ? `<div class="list">${pays.map(pp => payRow(x, pp)).join('')}</div>` : ''}</div>
   ${S.canWrite && r.balance > 0.5 ? `<footer><button class="btn act" data-act="payMonth" data-id="${esc(tid)}" data-m="${m}">${ic('wallet', 20)} קיבלתי ${esc(C.fmt(r.balance))} על החודש הזה</button></footer>` : ''}</div></div>`;
}
function moreSheet(tid) {
  const t = S.data.tenants[tid]; if (!t) return; const left = t.moveOut;
  const it = [['newAdj', 'plus', 'חיוב נוסף או זיכוי', 'חשמל, מים, ארנונה, תיקון'], ['newPlan', 'split', 'תוכנית פריסה', 'לפרוס את החוב לתשלומים חודשיים'], ['newRent', 'up', 'העלאת שכר דירה', 'מחודש מסוים והלאה'], ['newContract', 'file', 'חוזה חדש', 'חידוש או חוזה ראשון'], left ? ['unMoveOut', 'home', 'ביטול העזיבה', 'הדייר עדיין גר, והחיוב יחזור'] : ['moveOut', 'out', 'הדייר עזב', 'עוצר את החיוב מיום העזיבה'], ['editTenant', 'edit', 'עריכת פרטים', 'שם, טלפון, תאריכים והערות']];
  $('#modal').innerHTML = `<div class="scrim" data-close><div class="sheet" role="dialog" aria-modal="true" aria-label="עוד פעולות"><header><h2>${esc(t.name)}</h2><button class="x" data-close aria-label="סגירה">×</button></header><div class="body"><div class="list">${it.map(([a, i, l, s2]) => `<button class="item" data-act="${a}" data-id="${esc(tid)}"><span class="av ic">${ic(i, 20)}</span><span class="main"><b>${l}</b><small>${s2}</small></span></button>`).join('')}</div></div></div></div>`;
}
const conPill = (x, c) => { const t = x.tById[c.tenantId]; const live = t && !t.archived && x.active(t); if (['בוטל', 'טיוטה'].includes(c.status)) return `<span class="pill p-gry">${esc(c.status)}</span>`; if (!c.endDate || c.endDate >= x.T) { const d = c.endDate ? C.daysBetween(x.T, c.endDate) : 999; return c.startDate > x.T ? '<span class="pill p-gold">עתידי</span>' : d <= 60 ? `<span class="pill p-yel">מסתיים בעוד ${d} ימים</span>` : '<span class="pill p-teal">בתוקף</span>'; } return live && x.conOf(t.id)[0] && x.conOf(t.id)[0].id === c.id ? '<span class="pill p-red">נגמר, הדייר עדיין גר</span>' : '<span class="pill p-gry">הסתיים</span>'; };
const planRow = (x, pl) => { const s = x.planStats(pl); const pct = s.total ? Math.round(s.paidSum / s.total * 100) : 0; return `<button class="item" style="display:grid;gap:8px" data-act="viewPlan" data-id="${esc(pl.id)}"><span class="row between"><b>${esc(tName(x, pl.tenantId))} · ${money(s.total)} ב-${s.inst.length} תשלומים</b>${s.done ? '<span class="pill p-grn">הושלמה</span>' : s.late.length ? `<span class="pill p-red">${s.late.length} באיחור</span>` : '<span class="pill p-teal">בתוקף</span>'}</span><span class="progress"><i style="width:${pct}%"></i></span><small>שולמו ${s.paid.length} מתוך ${s.inst.length} · נשאר ${esc(C.fmt(s.left))}${s.next ? ' · הבא ' + heD(s.next.due) : ''}</small></button>`; };

/* ---------- contracts ---------- */
function vContracts(x) {
  const f = UI.cf;
  const latest = x.contracts.filter(c => { const t = x.tById[c.tenantId]; return t && !t.archived; });
  const isActive = c => { const t = x.tById[c.tenantId]; return x.active(t) && x.conOf(t.id)[0] && x.conOf(t.id)[0].id === c.id; };
  const g = { active: latest.filter(isActive), soon: latest.filter(c => isActive(c) && c.endDate && C.daysBetween(x.T, c.endDate) >= 0 && C.daysBetween(x.T, c.endDate) <= 60), over: latest.filter(c => isActive(c) && c.endDate && c.endDate < x.T), all: latest };
  const rows = (g[f] || g.active).slice().sort((a, b) => (a.endDate || '9999') > (b.endDate || '9999') ? 1 : -1);
  const chip = (k, l) => `<button class="chip" data-cf="${k}" aria-pressed="${f === k}">${l}<i class="num">${g[k].length}</i></button>`;
  return `<div class="stack"><h1>חוזים</h1>
  <p class="muted" style="margin:0">סיום חוזה לא עוצר את החיוב. רק "הדייר עזב" עוצר אותו.</p>
  <div class="seg-tabs">${chip('active', 'פעילים')}${chip('soon', 'מסתיימים בקרוב')}${chip('over', 'נגמרו והדייר נשאר')}${chip('all', 'הכול')}</div>
  <div class="grid3">${rows.map(c => { const t = x.tById[c.tenantId]; const dl = x.daysLeft(c); const over = dl != null && dl < 0; const red = over || c.signed === 'לא חתום';
    return `<article class="card ccard ${red ? 'late' : 'ok'}"><div><h2>שוכר: ${esc(t.name)}</h2><small>${esc(pAddr(x, c.propertyId))}</small></div>
     <div class="dates"><div>תחילה<b>${heD(c.startDate)}</b></div><div>סיום<b>${c.endDate ? heD(c.endDate) : '—'}</b></div></div>
     ${dl == null ? seal('∞', 'ללא סיום') : over ? (-dl > 365 ? seal(String(Math.round(-dl / 30.44)), 'חודשים שעברו', true) : seal(String(-dl), 'ימים שעברו', true)) : dl > 999 ? seal(String(Math.round(dl / 30.44)), 'חודשים לסיום') : seal(String(dl), 'ימים לסיום')}
     <div class="row" style="justify-content:center;gap:8px;flex-wrap:nowrap">${S.canWrite ? `<button class="btn ${c.signed === 'לא חתום' ? 'danger' : 'act'}" style="flex:1" data-act="toggleSigned" data-id="${esc(c.id)}">${c.signed === 'לא חתום' ? 'לא חתום' : c.signed === 'חתום' ? 'חתום' : 'סמן כחתום'}</button>` : ''}
      ${c.fileId ? `<a class="pdf" href="${blob(c.fileId)}" target="_blank" rel="noopener" aria-label="פתיחת קובץ החוזה">PDF</a>` : S.assets && S.canWrite ? `<button class="pdf" data-act="upContract" data-id="${esc(c.id)}" aria-label="העלאת קובץ החוזה" title="העלאת PDF">+PDF</button>` : ''}
      <button class="icbtn" data-act="editContract" data-id="${esc(c.id)}" aria-label="עריכת החוזה">${ic('edit', 18)}</button></div>
     <small>${money(c.monthlyRent)} לחודש · ${conPill(x, c)}</small></article>`; }).join('')}
   ${S.canWrite ? `<button class="card addc" data-act="newContract">${ic('file', 70)}<span class="btn gold">הוסף חוזה</span></button>` : ''}</div></div>`;
}

/* ---------- payments ---------- */
function vPayments(x) {
  const f = UI.pf;
  const cur = x.monthTotals(x.curM); const pct = cur.charged ? Math.min(100, Math.round(cur.received / cur.charged * 100)) : 0;
  const people = x.tenants.filter(t => !t.archived && (x.active(t) || x.ledger(t).balance > 0.5)).map(t => { const L = x.ledger(t); const r = L.rows.find(z => z.month === x.curM); return { t, L, charge: r ? r.charge : 0, paidNow: r ? r.paid : 0 }; });
  const g = { all: people, paid: people.filter(p => p.L.balance <= 0.5), late: people.filter(p => p.L.balance > 0.5) };
  const rows = (g[f] || g.all).slice().sort((a, b) => b.L.balance - a.L.balance);
  const m = UI.pm, q = UI.pq.trim();
  const months = [...new Set(x.payments.map(p => p.month).filter(C.isYM))].sort().reverse();
  let log = x.payments.filter(p => !m || p.month === m);
  if (q) log = log.filter(p => [tName(x, p.tenantId), p.reference, p.notes, p.amount, p.method].join(' ').includes(q));
  log.sort((a, b) => ((b.paidAt || b.month) > (a.paidAt || a.month) ? 1 : -1));
  const plans = x.plans.filter(pl => x.tById[pl.tenantId]).sort((a, b) => x.planStats(a).done - x.planStats(b).done);
  return `<div class="stack"><h1>תשלומים</h1>
  <div class="grid2">
   <section class="card" style="display:grid;place-items:center;min-height:240px"><div class="ring" style="--p:${pct}"><div><b class="num">${pct}%</b><span>נגבה ב${heM(x.curM)}</span></div></div><small style="margin-top:10px">${money(cur.received)} מתוך ${money(cur.charged)}</small></section>
   <section class="card" style="display:grid;place-items:center;text-align:center;min-height:240px"><div><div class="num" style="font-size:clamp(34px,5.2vw,64px);font-weight:800;line-height:1;white-space:nowrap">${esc(C.fmt(x.totalDebt))}</div><div style="font-size:22px;color:var(--soft);margin-top:8px">חוב כולל</div><small>אצל ${x.debtors.length} דיירים</small></div></section>
  </div>
  <section class="card stack"><div class="seg-tabs">${[['late', 'באיחור'], ['paid', 'שולם'], ['all', 'הכל']].map(([k, l]) => `<button class="chip" data-pf="${k}" aria-pressed="${f === k}">${l}<i class="num">${g[k].length}</i></button>`).join('')}</div>
   <div class="list only-mob">${rows.map(({ t }) => tenantRow(x, t)).join('') || empty('אין כאן דיירים.')}</div>
   <div class="scroll tbox only-desk"><table class="stk"><thead><tr><th>שם</th><th>חיוב חודשי</th><th>שולם החודש</th><th>יתרה</th><th>מצב</th></tr></thead><tbody>
   ${rows.map(({ t, L, charge, paidNow }) => `<tr><td data-l="שם"><button class="link" style="color:var(--ink);padding:0" data-go="tenant-${esc(t.id)}">${esc(t.name)}</button>${t.moveOut && t.moveOut < x.T ? '<br><small>עזב</small>' : ''}</td><td data-l="חיוב חודשי">${money(charge)}</td><td data-l="שולם החודש">${money(paidNow)}</td><td data-l="יתרה">${L.balance > 0.5 ? `<b class="debt">${money(L.balance)}</b>` : money(0)}</td><td data-l="מצב">${L.balance > 0.5 ? '<span class="pill p-red">באיחור</span>' : '<span class="pill p-grn">שולם</span>'}</td></tr>`).join('') || `<tr><td colspan="5">${empty('אין כאן דיירים.')}</td></tr>`}
   </tbody></table></div></section>
  ${S.canWrite ? `<div class="cta" style="flex-wrap:wrap"><button class="btn act big" data-act="pay">${ic('wallet')} רישום תשלום חדש</button><button class="btn big" data-go="bank">${ic('down')} קריאת דף בנק</button></div>` : ''}
  ${sec('תוכניות פריסה', 'split', plans.length ? `<div class="list">${plans.map(pl => planRow(x, pl)).join('')}</div>` : empty('אין תוכניות פריסה. אפשר לפרוס חוב של דייר לתשלומים חודשיים.'), S.canWrite ? '<button class="btn sm act" data-act="newPlan">' + ic('plus', 16) + ' תוכנית חדשה</button>' : '')}
  ${sec('יומן תשלומים', 'card', `<input class="searchbox" id="pq" type="search" placeholder="חיפוש לפי שם, אסמכתא או סכום" value="${esc(UI.pq)}" aria-label="חיפוש תשלומים">
   <div class="chips" style="margin:10px 0"><button class="chip" data-pm="" aria-pressed="${!m}">הכול</button>${months.slice(0, 24).map(k => `<button class="chip" data-pm="${k}" aria-pressed="${m === k}">${esc(shortM(k))}</button>`).join('')}</div>
   <div class="row between" style="margin-bottom:8px"><b>${log.length} תשלומים${m ? ' על ' + heM(m) : ''}</b><b class="gold">${money(log.reduce((s2, p) => s2 + n0(p.amount), 0))}</b></div>
   ${log.length ? `<div class="list">${log.slice(0, 150).map(p => payRow(x, p)).join('')}</div>${log.length > 150 ? '<p class="muted">מוצגים 150 הראשונים. אפשר לסנן לפי חודש או לחפש.</p>' : ''}` : empty('אין תשלומים כאן.')}`)}
  </div>`;
}

/* ---------- alerts, reports, more ---------- */
function vAlerts(x) {
  const rq = REQ.list.filter(r => r.status === 'new');
  const top = rq.length ? `<a class="card cline" href="#requests">${ic('chat')}<span class="main"><b>${rq.length === 1 ? 'בקשה חדשה אחת מדייר' : rq.length + ' בקשות חדשות מדיירים'}</b><small>דיווחי תשלום ותקלות שמחכים לאישור שלך</small></span></a>` : '';
  return top + vAlerts0(x);
}
function vAlerts0(x) {
  const al = alerts(x);
  const grp = [['red', 'דחוף'], ['yel', 'לטיפול'], ['gold', 'הזדמנויות'], ['teal', 'עדכונים']];
  return `<div class="stack"><h1>התראות</h1>${al.length ? grp.map(([k, l]) => { const a = al.filter(z => z.lvl === k); return a.length ? sec(`${l} <small class="num">(${a.length})</small>`, '', `<div class="list">${a.map(alertRow).join('')}</div>`) : ''; }).join('') : `<section class="card">${empty('אין התראות. הכול מסודר.')}</section>`}</div>`;
}
function vReports(x) {
  const years = [...new Set([...x.payments.map(p => (p.month || '').slice(0, 4)), x.curM.slice(0, 4)])].filter(y => /^\d{4}$/.test(y)).sort().reverse();
  const y = UI.ry || x.curM.slice(0, 4);
  const ms = C.range(y + '-01', y === x.curM.slice(0, 4) ? x.curM : y + '-12').map(m => x.monthTotals(m));
  const tot = ms.reduce((a, m) => ({ c: a.c + m.charged, r: a.r + m.received }), { c: 0, r: 0 });
  const mx = Math.max(1, ...ms.map(m => Math.max(m.charged, m.received)));
  const byProp = x.occ.map(({ p }) => ({ p, v: x.payments.filter(pp => pp.propertyId === p.id && (pp.month || '').startsWith(y)).reduce((q, pp) => q + n0(pp.amount), 0) })).filter(a => a.v > 0).sort((a, b) => b.v - a.v);
  const pmx = Math.max(1, ...byProp.map(a => a.v));
  const loss = x.occ.reduce((q, o) => q + (o.s.loss || 0), 0);
  return `<div class="stack"><div class="row between"><h1>דוחות</h1><div class="seg-tabs">${years.map(k => `<button class="chip" data-ry="${k}" aria-pressed="${k === y}">${k}</button>`).join('')}</div></div>
  <div class="kpis">
   <div class="card kpi"><span>נגבה ב-${esc(y)}</span><b class="gold">${money(tot.r)}</b></div>
   <div class="card kpi"><span>חויב ב-${esc(y)}</span><b>${money(tot.c)}</b></div>
   <div class="card kpi"><span>אחוז גבייה</span><b class="teal num">${tot.c ? Math.round(tot.r / tot.c * 100) : 0}%</b></div>
   <div class="card kpi"><span>הפסד מדירות ריקות</span><b class="debt">${money(loss)}</b><small>עד היום</small></div>
  </div>
  ${sec('חיוב מול גבייה לפי חודש', 'chart', `<div class="bars">${ms.map(m => `<div class="b"><span>${heM(m.month)}</span><span class="t"><i class="c" style="width:${m.charged / mx * 100}%"></i><i style="width:${m.received / mx * 100}%"></i></span><span class="num">${esc(C.fmt(m.received))}</span></div>`).join('')}</div><div class="legend" style="margin-top:12px"><span><i style="background:var(--gold)"></i>נגבה</span><span><i style="background:rgba(31,35,40,.12)"></i>חויב</span></div>`)}
  <div class="grid2">
   ${sec('הכנסות לפי נכס', 'building', byProp.length ? `<div class="bars">${byProp.map(a => `<div class="b" style="grid-template-columns:minmax(0,10em) minmax(0,1fr) auto"><span>${esc(a.p.address)}</span><span class="t"><i style="width:${a.v / pmx * 100}%"></i></span><span class="num">${esc(C.fmt(a.v))}</span></div>`).join('')}</div>` : empty('אין תשלומים בשנה הזו.'))}
   ${sec('ייצוא', 'down', `<p class="muted" style="margin:0 0 12px">קובץ אקסל עם לשונית לכל דבר: דיירים ויתרות, חובות לפי חודש, כרטסת, תשלומים, חוזים, תוכניות פריסה, מונים, נכסים ותקלות.</p><div class="actions"><button class="btn gold" data-act="exportXlsx">${ic('down', 18)} ייצוא לאקסל</button><button class="btn" data-act="exportJson">גיבוי מלא</button></div><div id="expMsg"></div>`)}
  </div></div>`;
}
function vRepairs(x) {
  const f = UI.mf; const all = x.maint.slice().sort((a, b) => ((b.openedAt || '') > (a.openedAt || '') ? 1 : -1));
  const rows = f === 'open' ? all.filter(m => m.status !== 'טופלה') : f === 'done' ? all.filter(m => m.status === 'טופלה') : all;
  return `<div class="stack"><h1>תקלות</h1><div class="seg-tabs">${[['open', 'פתוחות'], ['done', 'טופלו'], ['all', 'הכול']].map(([k, l]) => `<button class="chip" data-mf="${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div>
  <section class="card">${rows.length ? `<div class="list">${rows.map(m => repRow(x, m)).join('')}</div>` : empty('אין תקלות כאן.', S.canWrite ? '<button class="btn act" data-act="newRepair">תקלה חדשה</button>' : '')}</section></div>`;
}
function vChecks(x) {
  const cs = x.checks();
  return `<div class="stack"><h1>כדאי לבדוק</h1><p class="muted" style="margin:0">דברים בנתונים שנראים לא תקינים. המערכת לא משנה כלום לבד: לחץ על שורה כדי לפתוח ולתקן.</p>
  <section class="card">${cs.length ? `<div class="list">${cs.map(c => `<button class="item alert" data-go="${c.t ? 'tenant-' + esc(c.t.id) : 'property-' + esc(c.p.id)}"><span class="ai gold">${ic('alert', 20)}</span><span class="main"><b>${esc(c.t ? c.t.name : c.p.address)}</b><small>${esc(c.text)}</small></span></button>`).join('')}</div>` : empty('הכול נראה תקין.')}</section></div>`;
}
function vLog() {
  const rows = Object.entries(S.data.log).map(([id, v]) => ({ id, ...v })).sort((a, b) => (b.at > a.at ? 1 : -1)).slice(0, 300);
  const act = a => ({ create: 'הוספה', update: 'עדכון', delete: 'מחיקה' }[a] || a);
  return `<div class="stack"><h1>יומן שינויים</h1><section class="card">${rows.length ? `<div class="list">${rows.map(l => `<div class="item"><span class="main"><b>${esc(l.summary)}</b><small>${esc(new Date(l.at).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}${l.source ? ' · ' + esc(l.source) : ''}</small></span>${l.action ? `<span class="pill nodot p-gry">${esc(act(l.action))}</span>` : ''}</div>`).join('')}</div>` : empty('עוד אין שינויים ביומן.')}</section></div>`;
}
function vSettings(x) {
  const st = S.data.settings.main || {};
  return `<div class="stack"><h1>הגדרות</h1>
  ${sec('הפרטים שלך', 'users', `<p class="muted" style="margin:0 0 12px">השם מופיע בברכה ובתזכורות לדיירים.</p><div class="facts"><div><span>שם המערכת</span><b>${esc(st.businessName || 'ניהול נכסים')}</b></div><div><span>שם המנהל</span><b>${esc(st.managerName || '')}</b></div><div><span>טלפון</span><b class="ltr">${esc(st.managerPhone || '')}</b></div></div>${S.canWrite ? '<div style="margin-top:12px"><button class="btn" data-act="editSettings">עריכה</button></div>' : ''}`)}
  ${sec('עוד כלים', 'gear', `<div class="menu-g">${EXTRA.map(([k, l, i]) => `<button class="nav" data-go="${k}">${ic(i)}<span>${l}</span></button>`).join('')}<button class="nav" data-go="bank">${ic('down')}<span>קריאת דף בנק</span></button><button class="nav" data-go="reports">${ic('chart')}<span>ייצוא לאקסל</span></button></div>`)}
  ${sec('אבטחה ופרטיות', 'lock', `<p style="margin:0">המערכת פרטית: רק אתה רואה אותה ואת הנתונים, אחרי כניסה לחשבון Claude שלך. אם תשתף את הדף, רק מי שתיתן לו הרשאת עריכה יראה את הנתונים ויוכל לשנות אותם. קבצי חוזים ותמונות נשמרים בתוך המערכת.</p>`)}</div>`;
}
function openMenu() {
  $('#modal').innerHTML = `<div class="scrim" data-close><div class="sheet" role="dialog" aria-modal="true" aria-label="תפריט"><header><h2>תפריט</h2><button class="x" data-close aria-label="סגירה">×</button></header><div class="body"><div class="menu-g">${[...NAV, ...EXTRA].map(([k, l, i]) => `<button class="nav" data-go="${k}">${ic(i)}<span>${l}${k === 'requests' && REQ.fresh ? ` <b class="badge">${REQ.fresh}</b>` : ''}</span></button>`).join('')}</div><p class="muted" style="margin:16px 0 6px;font-size:14px">מחובר כ-<span class="ltr">${esc(ME.email)}</span></p><button class="btn" onclick="logout()">${ic('out', 18)} יציאה</button></div></div></div>`;
}

/* ---------- forms ---------- */
let FORM = null;
function openForm(o) {
  FORM = { ...o, vals: { ...(o.values || {}) } };
  const fld = f => {
    if (f.show && !f.show(FORM.vals)) return '';
    const v = FORM.vals[f.id] ?? '';
    const lab = `${esc(f.label)}${f.required ? ' *' : ''}${f.hint ? ` <em>${esc(f.hint)}</em>` : ''}`;
    if (f.type === 'seg') return `<div style="display:grid;gap:6px"><span style="font-weight:500;font-size:15px">${lab}</span><div class="seg" data-seg="${f.id}">${f.options.map(op => `<button type="button" data-v="${esc(op)}" aria-pressed="${v === op}">${esc(op)}</button>`).join('')}</div></div>`;
    if (f.type === 'select') return `<label class="f">${lab}<select class="inp" name="${f.id}"><option value="">בחר…</option>${f.options.map(([k, l]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    if (f.type === 'textarea') return `<label class="f">${lab}<textarea class="inp" name="${f.id}">${esc(v)}</textarea></label>`;
    if (f.type === 'html') return f.html(FORM.vals);
    const t = { money: 'number', number: 'number', tel: 'tel', email: 'email', date: 'date', month: 'month' }[f.type] || 'text';
    const im = f.type === 'money' ? 'inputmode="decimal" step="0.01"' : f.type === 'number' ? 'inputmode="numeric"' : '';
    return `<label class="f">${lab}<input class="inp ${['tel', 'email', 'money', 'number'].includes(f.type) ? 'ltr' : ''}" name="${f.id}" type="${t}" ${im} value="${esc(v)}" ${f.type === 'month' ? 'placeholder="YYYY-MM"' : ''}></label>`;
  };
  const draw = () => {
    $('#modal').innerHTML = `<div class="scrim" data-close><form class="sheet" id="frm" novalidate role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><header><h2>${esc(o.title)}</h2><button type="button" class="x" data-close aria-label="סגירה">×</button></header>
    <div class="body">${o.intro ? `<p class="note">${o.intro}</p>` : ''}${o.fields.map(fld).join('')}<div class="err" id="ferr" role="alert"></div></div>
    <footer>${o.onDelete ? '<button type="button" class="btn danger" id="fdel" style="flex:0 0 auto">מחיקה</button>' : ''}<button type="submit" class="btn gold">${esc(o.saveLabel || 'שמירה')}</button></footer></form></div>`;
  };
  FORM.redraw = () => { collect(); const a = document.activeElement && document.activeElement.name; draw(); if (a) { const el = $(`#frm [name="${a}"]`); if (el) el.focus(); } };
  draw();
  const first = $('#frm .inp'); if (first && !o.noFocus) first.focus();
}
function collect() { const f = $('#frm'); if (!f || !FORM) return; for (const el of f.querySelectorAll('[name]')) FORM.vals[el.name] = el.value.trim(); }
function closeForm() { FORM = null; $('#modal').innerHTML = ''; }
document.addEventListener('submit', async e => {
  if (e.target.id === 'askF') { e.preventDefault(); const i = askInput(); if (AI.listening && AI.dict) AI.dict.stop().catch(() => {}); else aiSend(i ? i.value : ''); return; }
  if (e.target.id !== 'frm') return; e.preventDefault(); collect();
  for (const f of FORM.fields) { if (f.required && (!f.show || f.show(FORM.vals)) && !String(FORM.vals[f.id] ?? '').trim()) { $('#ferr').textContent = `צריך למלא: ${f.label}`; const el = $(`#frm [name="${f.id}"]`); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return; } }
  const err = FORM.validate && FORM.validate(FORM.vals); if (err) { $('#ferr').textContent = err; return; }
  const btn = $('#frm [type=submit]'); btn.disabled = true;
  const aft = FORM.after; const ok = await FORM.onSave(FORM.vals); if (ok !== false) { closeForm(); if (aft) aft(); } else if ($('#frm [type=submit]')) $('#frm [type=submit]').disabled = false;
});
document.addEventListener('change', e => {
  const bi = e.target.dataset && e.target.dataset.i; if (UI.bank && bi !== undefined && e.target.matches('.bk-on,.bk-t,.bk-m')) { const r = UI.bank.rows[+bi]; if (e.target.matches('.bk-on')) r.on = e.target.checked; else if (e.target.matches('.bk-t')) { r.tid = e.target.value; r.auto = false; r.on = !!r.tid; } else r.month = e.target.value; render(); return; } if (FORM && e.target.closest('#frm') && FORM.fields.some(f => f.show)) FORM.redraw(); });

const num = v => (v === '' || v == null ? '' : Number(v));
const tenantOpts = x => x.tenants.filter(t => !t.archived).sort((a, b) => (x.active(b) - x.active(a)) || String(a.name).localeCompare(b.name, 'he')).map(t => [t.id, t.name + (x.active(t) ? '' : ' (עזב)') + ' · ' + pAddr(x, t.propertyId)]);
const propOpts = x => x.props.map(p => [p.id, p.address]);

function payForm(id, tenantId, month, pre) {
  const x = X(), p = id ? S.data.payments[id] : null;
  let v = p ? { ...p } : { tenantId: tenantId || '', paidAt: x.T, month: x.curM, method: 'העברה' };
  if (!p && tenantId) { const L = x.ledger(x.tById[tenantId]); const o = month ? L.rows.find(z => z.month === month) : L.openMonths[0]; if (o) { v.month = o.month; v.amount = o.balance; } else v.amount = x.rentFor(x.tById[tenantId], x.curM) || ''; }
  if (pre) { v = { ...v, ...pre }; delete v.propertyId; }
  openForm({ title: p ? 'עריכת תשלום' : 'רישום תשלום', values: v, noFocus: !!tenantId,
    fields: [
      { id: 'tenantId', label: 'דייר', type: 'select', options: tenantOpts(x), required: true },
      { id: 'amount', label: 'סכום', type: 'money', required: true },
      { id: 'month', label: 'על איזה חודש', type: 'month', required: true, hint: 'אם שילם יותר, העודף מכסה חודשים פתוחים ישנים' },
      { id: 'paidAt', label: 'תאריך התשלום', type: 'date', required: true },
      { id: 'method', label: 'אמצעי תשלום', type: 'seg', options: ['העברה', 'צ׳ק', 'מזומן', 'אחר'] },
      { id: 'checkDate', label: 'תאריך הצ׳ק', type: 'date', show: vv => vv.method === 'צ׳ק' || vv.method === 'ציק' },
      { id: 'reference', label: 'אסמכתא / מספר צ׳ק', type: 'text' },
      { id: 'notes', label: 'הערות', type: 'textarea' }],
    validate: vv => !(+vv.amount > 0) ? 'הסכום צריך להיות גדול מאפס' : !C.isYM(vv.month) ? 'חודש לא תקין' : '',
    onSave: vv => { const t = X().tById[vv.tenantId]; return put('payments', id || uid('pay'), { ...(p || {}), ...vv, amount: +vv.amount, propertyId: (p && p.propertyId) || (t && t.propertyId) || '' }, `${p ? 'עדכון ' : ''}תשלום ${C.fmt(vv.amount)} על ${C.heM(vv.month)} · ${t ? t.name : ''}`, 'payments'); },
    onDelete: p ? () => { closeForm(); del('payments', id, `מחיקת תשלום ${C.fmt(p.amount)} · ${tName(X(), p.tenantId)}`); } : null });
}
function tenantForm(id, propertyId) {
  const x = X(), t = id ? S.data.tenants[id] : null;
  openForm({ title: t ? 'עריכת דייר' : 'דייר חדש', values: t ? { ...t } : { propertyId: propertyId || '', paymentDay: 10, moveIn: x.T },
    intro: t ? '' : 'אחרי השמירה כדאי להוסיף חוזה עם שכר הדירה, כדי שהחיוב החודשי יתחיל.',
    fields: [
      { id: 'name', label: 'שם', type: 'text', required: true }, { id: 'phone', label: 'טלפון', type: 'tel' }, { id: 'email', label: 'מייל', type: 'email' }, { id: 'idNumber', label: 'תעודת זהות', type: 'text' },
      { id: 'propertyId', label: 'נכס', type: 'select', options: propOpts(x) },
      { id: 'moveIn', label: 'תאריך כניסה לנכס', type: 'date', hint: 'חודש הכניסה מחויב לפי ימים' },
      { id: 'moveOut', label: 'תאריך עזיבה', type: 'date', hint: 'ריק = הדייר עדיין גר. מהיום הזה החיוב נעצר', show: () => !!t },
      { id: 'paymentDay', label: 'יום התשלום בחודש', type: 'number' },
      { id: 'trackingStart', label: 'מתחילים לספור חוב מ', type: 'month', hint: 'ריק = מתאריך הכניסה' },
      { id: 'openingBalance', label: 'יתרת פתיחה', type: 'money', hint: 'חוב ישן שלא רשום כאן. מינוס = זכות' },
      { id: 'notes', label: 'הערות', type: 'textarea' }],
    validate: vv => (vv.email && !/^\S+@\S+\.\S+$/.test(vv.email)) ? 'כתובת המייל לא תקינה' : (vv.phone && vv.phone.replace(/\D/g, '').length < 9) ? 'מספר הטלפון קצר מדי' : (vv.moveOut && vv.moveIn && vv.moveOut < vv.moveIn) ? 'תאריך העזיבה לפני תאריך הכניסה' : (vv.trackingStart && !C.isYM(vv.trackingStart)) ? 'חודש תחילת המעקב לא תקין' : (vv.paymentDay && !(+vv.paymentDay >= 1 && +vv.paymentDay <= 31)) ? 'יום התשלום צריך להיות בין 1 ל-31' : '',
    onSave: async vv => { const nid = id || uid('t'); const ok = await put('tenants', nid, { ...(t || {}), ...vv, paymentDay: num(vv.paymentDay), openingBalance: num(vv.openingBalance) }, `${t ? 'עדכון' : 'דייר חדש:'} ${vv.name}`, 'tenants'); if (ok && !t) { UI.tab = 'contracts'; go('tenant-' + nid); } return ok; },
    onDelete: t ? () => { closeForm(); archiveTenant(id); } : null });
}
async function archiveTenant(id) {
  const t = S.data.tenants[id]; if (!t) return;
  await put('tenants', id, { ...t, archived: true }, `מחיקת דייר: ${t.name} (התשלומים נשמרים)`, 'tenants');
  go('tenants');
  toast(`${t.name} נמחק. התשלומים שלו נשמרים בדוחות.`, () => put('tenants', id, { ...t, archived: undefined }, `שחזור דייר: ${t.name}`, 'tenants'));
}
function moveOutForm(id) {
  const x = X(), t = S.data.tenants[id]; const c = x.conOf(id)[0];
  openForm({ title: `${t.name} עזב`, values: { moveOut: x.T, closeContract: 'כן' }, saveLabel: 'לעצור את החיוב',
    intro: 'מהתאריך הזה הדייר לא מחויב יותר. החודש האחרון יחויב רק לפי הימים שגר בו. תשלומים וחובות קודמים נשארים כמו שהם.',
    fields: [{ id: 'moveOut', label: 'היום האחרון בנכס', type: 'date', required: true }, ...(c ? [{ id: 'closeContract', label: 'לסמן גם את החוזה כ"הסתיים"?', type: 'seg', options: ['כן', 'לא'] }] : [])],
    validate: vv => vv.moveOut < (x.moveIn(t) || '0') ? 'התאריך לפני תאריך הכניסה' : '',
    onSave: async vv => { const ok = await put('tenants', id, { ...t, moveOut: vv.moveOut }, `${t.name} עזב ב-${C.heD(vv.moveOut)} · החיוב נעצר`, 'tenants'); if (ok && c && vv.closeContract === 'כן') { const cd = S.data.contracts[c.id]; await put('contracts', c.id, { ...cd, status: 'הסתיים', endDate: !cd.endDate || cd.endDate > vv.moveOut ? vv.moveOut : cd.endDate }, `סיום חוזה · ${t.name}`, 'contracts'); } if (ok) toast(`החיוב של ${t.name} נעצר ב-${C.heD(vv.moveOut)}`); return ok; } });
}
function contractForm(id, tenantId) {
  const x = X(), c = id ? S.data.contracts[id] : null; const t0 = tenantId && x.tById[tenantId];
  openForm({ title: c ? 'עריכת חוזה' : 'חוזה חדש', values: c ? { ...c } : { tenantId: tenantId || '', propertyId: t0 ? t0.propertyId : '', startDate: x.T, status: 'בתוקף', signed: 'לא חתום', monthlyRent: t0 && x.pById[t0.propertyId] ? x.pById[t0.propertyId].rent : '' },
    fields: [
      { id: 'tenantId', label: 'דייר', type: 'select', options: tenantOpts(x), required: true }, { id: 'propertyId', label: 'נכס', type: 'select', options: propOpts(x), required: true },
      { id: 'startDate', label: 'תחילת החוזה', type: 'date', required: true }, { id: 'endDate', label: 'סיום החוזה', type: 'date', hint: 'סיום חוזה לא עוצר את החיוב. רק "הדייר עזב" עוצר' },
      { id: 'monthlyRent', label: 'שכר דירה לחודש', type: 'money', required: true },
      { id: 'signed', label: 'חתימה', type: 'seg', options: ['חתום', 'לא חתום'] }, { id: 'status', label: 'מצב', type: 'seg', options: ['בתוקף', 'הסתיים', 'בוטל'] },
      { id: 'notes', label: 'הערות', type: 'textarea' }],
    validate: vv => vv.endDate && vv.endDate < vv.startDate ? 'הסיום לפני ההתחלה' : !(+vv.monthlyRent >= 0) ? 'שכר הדירה לא תקין' : '',
    onSave: vv => put('contracts', id || uid('c'), { ...(c || {}), ...vv, monthlyRent: +vv.monthlyRent }, `${c ? 'עדכון חוזה' : 'חוזה חדש'} · ${tName(X(), vv.tenantId)}`, 'contracts'),
    onDelete: c ? () => { closeForm(); del('contracts', id, `מחיקת חוזה · ${tName(X(), c.tenantId)}`); } : null });
}
function rentForm(id, tenantId) {
  const x = X(), r = id ? S.data.rents[id] : null; const tid = r ? r.tenantId : tenantId; const t = x.tById[tid];
  openForm({ title: r ? 'עריכת שינוי שכ״ד' : 'העלאת שכר דירה', values: r ? { ...r } : { startMonth: C.addM(x.curM, 1), amount: t ? x.rentFor(t, x.curM) : '' },
    intro: t ? `${esc(t.name)} · היום משלם ${esc(C.fmt(x.rentFor(t, x.curM)))} לחודש` : '',
    fields: [{ id: 'startMonth', label: 'מאיזה חודש', type: 'month', required: true }, { id: 'amount', label: 'שכר דירה חדש', type: 'money', required: true }, { id: 'notes', label: 'הערה', type: 'text' }],
    validate: vv => !C.isYM(vv.startMonth) ? 'חודש לא תקין' : !(+vv.amount > 0) ? 'סכום לא תקין' : '',
    onSave: vv => { const c = x.conOf(tid)[0]; return put('rents', id || uid('r'), { ...(r || {}), ...vv, tenantId: tid, contractId: (r && r.contractId) || (c && c.id) || '', amount: +vv.amount }, `שכ״ד חדש ${C.fmt(vv.amount)} מ${C.heM(vv.startMonth)} · ${t ? t.name : ''}`, 'rents'); },
    onDelete: r ? () => { closeForm(); del('rents', id, `מחיקת שינוי שכ״ד · ${t ? t.name : ''}`); } : null });
}
function adjForm(id, tenantId) {
  const x = X(), a = id ? S.data.adjustments[id] : null; const tid = a ? a.tenantId : tenantId; const t = x.tById[tid];
  openForm({ title: a ? 'עריכת חיוב / זיכוי' : 'חיוב נוסף או זיכוי', values: a ? { ...a } : { type: 'חיוב', month: x.curM, category: 'חשמל', date: x.T }, intro: t ? esc(t.name) : '',
    fields: [{ id: 'type', label: 'סוג', type: 'seg', options: ['חיוב', 'זיכוי'] }, { id: 'category', label: 'על מה', type: 'seg', options: ['חשמל', 'מים', 'ארנונה', 'גז', 'ועד בית', 'תיקון', 'אחר'] },
      { id: 'amount', label: 'סכום', type: 'money', required: true }, { id: 'month', label: 'לאיזה חודש', type: 'month', required: true }, { id: 'notes', label: 'פירוט', type: 'textarea' }],
    validate: vv => !(+vv.amount > 0) ? 'הסכום צריך להיות גדול מאפס' : !C.isYM(vv.month) ? 'חודש לא תקין' : '',
    onSave: vv => put('adjustments', id || uid('adj'), { ...(a || {}), ...vv, tenantId: tid, propertyId: t ? t.propertyId : '', amount: +vv.amount }, `${vv.type} ${vv.category} ${C.fmt(vv.amount)} · ${t ? t.name : ''}`, 'adjustments'),
    onDelete: a ? () => { closeForm(); del('adjustments', id, `מחיקת ${a.type} · ${t ? t.name : ''}`); } : null });
}
function propForm(id) {
  const p = id ? S.data.properties[id] : null;
  openForm({ title: p ? 'עריכת נכס' : 'נכס חדש', values: p ? { ...p } : { propertyType: 'דירה' },
    fields: [{ id: 'address', label: 'כתובת', type: 'text', required: true }, { id: 'propertyType', label: 'סוג', type: 'seg', options: ['דירה', 'יחידת דיור', 'מחסן', 'חנות', 'משרד', 'אחר'] },
      { id: 'rent', label: 'שכ״ד מבוקש', type: 'money' }, { id: 'rooms', label: 'חדרים', type: 'number' }, { id: 'floor', label: 'קומה', type: 'text' }, { id: 'size', label: 'שטח במ״ר', type: 'number' },
      { id: 'furnished', label: 'ריהוט', type: 'seg', options: ['ללא ריהוט', 'מרוהטת חלקית', 'מרוהטת'] }, { id: 'furnitureDetails', label: 'פירוט ריהוט ומוצרי חשמל', type: 'text' },
      { id: 'parking', label: 'חניה', type: 'seg', options: ['יש', 'אין'] }, { id: 'storage', label: 'מחסן', type: 'seg', options: ['יש', 'אין'] }, { id: 'elevator', label: 'מעלית', type: 'seg', options: ['יש', 'אין'] }, { id: 'balcony', label: 'מרפסת', type: 'seg', options: ['יש', 'אין'] },
      { id: 'vacancyReason', label: 'הערה לתקופה ריקה', type: 'text' }, { id: 'notes', label: 'הערות', type: 'textarea' }],
    onSave: vv => put('properties', id || uid('p'), { ...(p || {}), ...vv, rent: num(vv.rent), rooms: num(vv.rooms), size: num(vv.size) }, `${p ? 'עדכון נכס' : 'נכס חדש'}: ${vv.address}`, 'properties'),
    onDelete: p ? () => { const x = X(); if (x.tenants.some(t => t.propertyId === id && !t.archived)) { $('#ferr').textContent = 'יש דיירים שמשויכים לנכס הזה. קודם צריך להעביר או למחוק אותם.'; return; } closeForm(); go('properties'); del('properties', id, `מחיקת נכס: ${p.address}`); } : null });
}
function repairForm(id, propertyId) {
  const x = X(), m = id ? S.data.maintenance[id] : null;
  openForm({ title: m ? 'עריכת תקלה' : 'תקלה חדשה', values: m ? { ...m } : { propertyId: propertyId || '', status: 'ממתינה', priority: 'בינונית', openedAt: x.T, payer: 'בעל הדירה' },
    fields: [{ id: 'propertyId', label: 'נכס', type: 'select', options: propOpts(x), required: true }, { id: 'description', label: 'מה התקלה', type: 'text', required: true },
      { id: 'status', label: 'מצב', type: 'seg', options: ['ממתינה', 'בטיפול', 'טופלה'] }, { id: 'priority', label: 'דחיפות', type: 'seg', options: ['נמוכה', 'בינונית', 'דחופה'] },
      { id: 'technician', label: 'בעל מקצוע', type: 'text' }, { id: 'openedAt', label: 'נפתחה', type: 'date' }, { id: 'completedAt', label: 'טופלה בתאריך', type: 'date', show: vv => vv.status === 'טופלה' },
      { id: 'cost', label: 'עלות', type: 'money' }, { id: 'payer', label: 'מי משלם', type: 'seg', options: ['בעל הדירה', 'הדייר'] }, { id: 'paymentStatus', label: 'תשלום לבעל המקצוע', type: 'seg', options: ['טרם שולם', 'שולם'] },
      { id: 'repairDetails', label: 'מה נעשה', type: 'textarea' }, { id: 'notes', label: 'הערות', type: 'textarea' }],
    onSave: vv => { const o = X().occ.find(z => z.p.id === vv.propertyId); return put('maintenance', id || uid('m'), { ...(m || {}), ...vv, cost: num(vv.cost), tenantId: (m && m.tenantId) || (o && o.s.tenants[0] ? o.s.tenants[0].id : '') }, `${m ? 'עדכון תקלה' : 'תקלה חדשה'}: ${vv.description} · ${pAddr(X(), vv.propertyId)}`, 'maintenance'); },
    onDelete: m ? () => { closeForm(); del('maintenance', id, `מחיקת תקלה: ${m.description}`); } : null });
}
function meterForm(id, propertyId, kind) {
  const x = X(), r = id ? S.data.meters[id] : null;
  const pid = r ? r.propertyId : propertyId, k = r ? r.kind : kind || 'חשמל';
  const last = x.meterStats(pid, k).lastReading;
  openForm({ title: r ? 'עריכת קריאת מונה' : 'קריאת מונה חדשה', values: r ? { ...r } : { propertyId: pid, kind: k, date: x.T },
    intro: last && !r ? `הקריאה הקודמת: ${esc(n0(last.value).toLocaleString('he-IL'))} ב-${esc(C.heD(last.date))}` : '',
    fields: [{ id: 'propertyId', label: 'נכס', type: 'select', options: propOpts(x), required: true }, { id: 'kind', label: 'מונה', type: 'seg', options: ['חשמל', 'מים'] },
      { id: 'value', label: 'הקריאה במונה', type: 'number', required: true, hint: 'המספר שמופיע על המונה' }, { id: 'date', label: 'תאריך הקריאה', type: 'date', required: true }, { id: 'notes', label: 'הערה', type: 'text', hint: 'למשל: קריאת כניסה או יציאה של דייר' }],
    validate: vv => !(vv.value !== '' && Number.isFinite(+vv.value)) ? 'הקריאה צריכה להיות מספר' : (!r && last && vv.date >= last.date && +vv.value < n0(last.value)) ? 'הקריאה נמוכה מהקריאה הקודמת. בדוק את המספר.' : '',
    onSave: vv => put('meters', id || uid('mt'), { ...(r || {}), ...vv, value: +vv.value }, `קריאת ${vv.kind} ${vv.value} · ${pAddr(X(), vv.propertyId)}`, 'meters'),
    onDelete: r ? () => { closeForm(); del('meters', id, `מחיקת קריאת ${r.kind}`); } : null });
}
function planForm(tenantId) {
  const x = X(); const t = tenantId && x.tById[tenantId];
  openForm({ title: 'תוכנית פריסה חדשה', values: { tenantId: tenantId || '', total: t ? x.ledger(t).balance : '', count: 6, start: C.addDay(x.T, 7) },
    intro: 'פורסים חוב לתשלומים חודשיים שווים. בכל פעם שהדייר משלם תשלום, מסמנים אותו בתוכנית, והוא נרשם גם בתשלומים ומוריד את החוב.',
    fields: [{ id: 'tenantId', label: 'דייר', type: 'select', options: tenantOpts(x), required: true }, { id: 'total', label: 'הסכום לפריסה', type: 'money', required: true },
      { id: 'count', label: 'מספר תשלומים', type: 'number', required: true }, { id: 'start', label: 'תאריך התשלום הראשון', type: 'date', required: true },
      { id: 'notes', label: 'הערות', type: 'textarea' }],
    validate: vv => !(+vv.total > 0) ? 'הסכום צריך להיות גדול מאפס' : !(+vv.count >= 1 && +vv.count <= 60) ? 'מספר התשלומים צריך להיות בין 1 ל-60' : '',
    onSave: vv => { const n = Math.round(+vv.count), tot = Math.round(+vv.total * 100), base = Math.floor(tot / n); const inst = []; for (let i = 0; i < n; i++) { const d = new Date(vv.start + 'T12:00:00'); d.setMonth(d.getMonth() + i); inst.push({ n: i + 1, due: d.toISOString().slice(0, 10), amount: (i === n - 1 ? tot - base * (n - 1) : base) / 100 }); } const tt = X().tById[vv.tenantId]; return put('plans', uid('pl'), { tenantId: vv.tenantId, total: +vv.total, createdAt: X().T, installments: inst, notes: vv.notes }, `תוכנית פריסה ${C.fmt(vv.total)} ב-${n} תשלומים · ${tt ? tt.name : ''}`, 'plans'); } });
}
function viewPlan(id) {
  const x = X(), pl = x.plans.find(p => p.id === id); if (!pl) return;
  const s = x.planStats(pl), t = x.tById[pl.tenantId];
  $('#modal').innerHTML = `<div class="scrim" data-close><div class="sheet" role="dialog" aria-modal="true" aria-label="תוכנית פריסה"><header><h2>פריסה · ${esc(t ? t.name : '')}</h2><button class="x" data-close aria-label="סגירה">×</button></header>
  <div class="body"><div class="row between"><b>${money(s.total)} ב-${s.inst.length} תשלומים</b><span class="gold">נשאר ${money(s.left)}</span></div><div class="progress"><i style="width:${s.total ? s.paidSum / s.total * 100 : 0}%"></i></div>${pl.notes ? `<p class="note">${esc(pl.notes)}</p>` : ''}
  <div class="list">${s.inst.map(i => `<div class="item"><span class="av ic num" style="font-size:15px">${i.n}</span><span class="main"><b>${money(i.amount)}</b><small>${heD(i.due)}${i.paidAt ? ' · שולם ' + heD(i.paidAt) : ''}</small></span>${i.paidAt ? '<span class="pill p-grn">שולם</span>' : i.due < x.T ? '<span class="pill p-red">באיחור</span>' : '<span class="pill p-gry">ממתין</span>'}${S.canWrite ? (i.paidAt ? `<button class="btn sm" data-act="instUndo" data-id="${esc(id)}" data-n="${i.n}">ביטול</button>` : `<button class="btn sm act" data-act="instPay" data-id="${esc(id)}" data-n="${i.n}">שולם</button>`) : ''}</div>`).join('')}</div></div>
  ${S.canWrite ? `<footer><button class="btn danger" data-act="delPlan" data-id="${esc(id)}" style="flex:0 0 auto">מחיקת התוכנית</button><button class="btn" data-close style="pointer-events:auto">סגירה</button></footer>` : ''}</div></div>`;
}
async function instMark(id, n, paid) {
  const x = X(), pl = S.data.plans[id]; if (!pl) return; const t = x.tById[pl.tenantId];
  const inst = (pl.installments || []).map(i => ({ ...i }));
  const it = inst.find(i => i.n === n); if (!it) return;
  if (paid) {
    const L = x.ledger(t); const m = (L.openMonths[0] && L.openMonths[0].month) || x.curM;
    const pid = uid('pay');
    const ok = await put('payments', pid, { tenantId: t.id, propertyId: t.propertyId || '', amount: n0(it.amount), month: m, paidAt: x.T, method: 'העברה', notes: `תשלום ${n} מתוך ${inst.length} בתוכנית פריסה` }, `תשלום בפריסה ${C.fmt(it.amount)} · ${t.name}`, 'payments');
    if (!ok) return; it.paidAt = x.T; it.paymentId = pid;
  } else { if (it.paymentId) await del('payments', it.paymentId, `ביטול תשלום בפריסה · ${t.name}`, true); delete it.paidAt; delete it.paymentId; }
  await put('plans', id, { ...pl, installments: inst }, '', 'plans');
  viewPlan(id);
}
function settingsForm() {
  const st = S.data.settings.main || {};
  openForm({ title: 'הפרטים שלך', values: { ...st }, fields: [{ id: 'businessName', label: 'שם המערכת', type: 'text' }, { id: 'managerName', label: 'שם המנהל', type: 'text' }, { id: 'managerPhone', label: 'טלפון', type: 'tel' }, { id: 'managerEmail', label: 'מייל', type: 'email' }],
    onSave: vv => put('settings', 'main', { ...st, ...vv }, 'עדכון הגדרות', 'settings') });
}

/* ---------- uploads ---------- */
function pickFile(accept, cb) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => { if (i.files[0]) cb(i.files[0]); }; i.click(); }
async function upload(file, maxMB, dest) {
  if (file.size > maxMB * 1048576) { toast(`הקובץ גדול מדי (עד ${maxMB}MB)`); return null; }
  const bucket = dest && dest.bucket || 'files', ext = (file.name.match(/\.[A-Za-z0-9]{1,6}$/) || [''])[0].toLowerCase();
  const path = (dest && dest.dir ? dest.dir + '/' : '') + uid('f') + ext;
  setSync('מעלה קובץ…');
  try { const { error } = await SB.storage.from(bucket).upload(path, file, { contentType: file.type || undefined, upsert: false }); if (error) throw error; setSync('הכול שמור'); return { id: 'sb:' + bucket + '/' + path }; }
  catch (e) { setSync('הכול שמור'); toast('ההעלאה נכשלה: ' + (e && e.message || 'שגיאה')); return null; }
}

/* ---------- search ---------- */
function openSearch() {
  if (!ready()) return;
  $('#modal').innerHTML = `<div class="scrim" data-close><div class="sheet" role="dialog" aria-modal="true" aria-label="חיפוש"><header><input class="searchbox" id="gq" type="search" placeholder="שם דייר, כתובת, סכום או אסמכתא" aria-label="חיפוש"><button class="x" data-close aria-label="סגירה">×</button></header><div class="body" id="gres"><p class="muted">התחל להקליד…</p></div></div></div>`;
  $('#gq').focus();
}
function searchResults(q) {
  const x = X(); q = q.trim(); if (!q) return '<p class="muted">התחל להקליד…</p>';
  const ts = x.tenants.filter(t => [t.name, t.phone, t.idNumber, t.email].join(' ').includes(q)).slice(0, 8);
  const ps = x.props.filter(p => String(p.address).includes(q)).slice(0, 6);
  const pays = x.payments.filter(p => [p.reference, p.notes, p.amount, p.sourcePayer].join(' ').includes(q)).slice(0, 8);
  const out = (ts.length ? `<h3>דיירים</h3><div class="list">${ts.map(t => tenantRow(x, t)).join('')}</div>` : '') + (ps.length ? `<h3>נכסים</h3><div class="list">${ps.map(p => `<button class="item" data-go="property-${esc(p.id)}"><span class="av ic">${ic('building', 20)}</span><span class="main"><b>${esc(p.address)}</b></span></button>`).join('')}</div>` : '') + (pays.length ? `<h3>תשלומים</h3><div class="list">${pays.map(p => payRow(x, p)).join('')}</div>` : '');
  return out || '<p class="muted">לא נמצא כלום.</p>';
}

/* ---------- export ---------- */
let XLSXp = null;
const loadXLSX = () => XLSXp || (XLSXp = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = () => res(window.XLSX); s.onerror = () => { XLSXp = null; rej(new Error('load')); }; document.head.appendChild(s); }));
async function saveFile(filename, data) {
  const msg = $('#expMsg');
  const b = new Blob([data], { type: filename.endsWith('.json') ? 'application/json' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  if (msg) msg.innerHTML = '<p class="note" style="margin-top:10px">הקובץ ירד למחשב, לתיקיית ההורדות.</p>';
}
async function exportXlsx() {
  const msg = $('#expMsg'); if (msg) msg.innerHTML = '<p class="muted">מכין את הקובץ…</p>';
  let XL; try { XL = await loadXLSX(); } catch (e) { if (msg) msg.innerHTML = '<p class="note red">לא הצלחתי לטעון את כלי האקסל. בדוק את החיבור לאינטרנט.</p>'; return; }
  const x = X(), wb = XL.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] };
  const add = (name, rows) => { const ws = XL.utils.json_to_sheet(rows.length ? rows : [{ '': 'אין נתונים' }]); ws['!cols'] = Object.keys(rows[0] || { a: 1 }).map(k => ({ wch: Math.max(10, k.length + 4) })); XL.utils.book_append_sheet(wb, ws, name); };
  const live = x.tenants.filter(t => !t.archived);
  add('דיירים', live.map(t => { const L = x.ledger(t); return { 'שם': t.name, 'נכס': pAddr(x, t.propertyId), 'טלפון': t.phone || '', 'מייל': t.email || '', 'ת.ז.': t.idNumber || '', 'נכנס': x.moveIn(t) || '', 'עזב': t.moveOut || '', 'שכ״ד נוכחי': x.rentFor(t, x.curM), 'חויב': L.charged, 'שולם': L.paid, 'חוב': L.balance, 'זכות': L.credit, 'חודשים פתוחים': L.openMonths.length, 'הערות': t.notes || '' }; }));
  add('חובות לפי חודש', x.debtors.flatMap(({ t, L }) => L.openMonths.map(r => ({ 'דייר': t.name, 'נכס': pAddr(x, t.propertyId), 'חודש': r.month, 'חיוב': r.charge, 'שולם': r.paid + (r.covered || 0), 'נשאר': r.balance, 'מצב': r.status }))));
  add('כרטסת', live.flatMap(t => x.ledger(t).rows.map(r => ({ 'דייר': t.name, 'חודש': r.month, 'ימים': r.days, 'שכ״ד': r.rent, 'חיוב נוסף': r.extra, 'זיכוי': r.credit, 'סה״כ חיוב': r.charge, 'שולם': r.paid, 'נשאר': r.balance, 'מצב': r.status }))));
  add('תשלומים', x.payments.slice().sort((a, b) => ((a.paidAt || a.month) > (b.paidAt || b.month) ? 1 : -1)).map(p => ({ 'דייר': tName(x, p.tenantId), 'נכס': pAddr(x, p.propertyId), 'על חודש': p.month, 'תאריך תשלום': p.paidAt || '', 'סכום': n0(p.amount), 'אמצעי': p.method || '', 'אסמכתא': p.reference || '', 'הערות': p.notes || '' })));
  add('חוזים', x.contracts.map(c => ({ 'דייר': tName(x, c.tenantId), 'נכס': pAddr(x, c.propertyId), 'התחלה': c.startDate || '', 'סיום': c.endDate || '', 'ימים לסיום': x.daysLeft(c) ?? '', 'שכ״ד': n0(c.monthlyRent), 'חתימה': c.signed || '', 'מצב': c.status || '' })));
  add('תוכניות פריסה', x.plans.flatMap(pl => (pl.installments || []).map(i => ({ 'דייר': tName(x, pl.tenantId), 'תשלום': i.n, 'תאריך': i.due, 'סכום': n0(i.amount), 'שולם': i.paidAt || '' }))));
  add('חיובים וזיכויים', x.adjs.map(a => ({ 'דייר': tName(x, a.tenantId), 'חודש': a.month, 'סוג': a.type, 'על מה': a.category || '', 'סכום': n0(a.amount), 'פירוט': a.notes || '' })));
  add('מונים', x.meters.slice().sort((a, b) => (a.date > b.date ? 1 : -1)).map(r => ({ 'נכס': pAddr(x, r.propertyId), 'מונה': r.kind, 'תאריך': r.date, 'קריאה': n0(r.value), 'הערה': r.notes || '' })));
  add('נכסים', x.occ.map(({ p, s }) => ({ 'כתובת': p.address, 'סוג': p.propertyType || '', 'שכ״ד מבוקש': n0(p.rent), 'מצב': s.occupied ? 'מאוכלס' : 'פנוי', 'דיירים': s.tenants.map(t => t.name).join(', '), 'ריק מאז': s.vacantSince || '', 'הפסד': s.loss || 0 })));
  add('תקלות', x.maint.map(m => ({ 'נכס': pAddr(x, m.propertyId), 'תקלה': m.description || '', 'מצב': m.status || '', 'נפתחה': m.openedAt || '', 'טופלה': m.completedAt || '', 'עלות': n0(m.cost), 'משלם': m.payer || '', 'בעל מקצוע': m.technician || '' })));
  await saveFile(`ניהול-נכסים-${x.T}.xlsx`, new Uint8Array(XL.write(wb, { bookType: 'xlsx', type: 'array' })));
}

/* ---------- toast ---------- */
let toastT = 0;
function toast(text, undo) {
  clearTimeout(toastT);
  $('#toast').innerHTML = `<div class="toast" role="status"><span>${esc(text)}</span>${undo ? '<button id="undo">ביטול</button>' : ''}</div>`;
  if (undo) $('#undo').onclick = () => { $('#toast').innerHTML = ''; undo(); };
  toastT = setTimeout(() => { $('#toast').innerHTML = ''; }, undo ? 6000 : 3500);
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('#micB')) { micToggle(); return; }
  const wl = e.target.closest('a[data-ailink]'); if (wl) { setTimeout(() => aiCard(+wl.dataset.ailink, 'link'), 0); return; }
  const el = e.target.closest('[data-go],[data-act],[data-tab],[data-tf],[data-pf],[data-pm],[data-mf],[data-cf],[data-ry],[data-close],[data-seg] button,#searchBtn,#fdel');
  if (!el) return;
  if (el.id === 'fdel') { if (FORM && FORM.onDelete) FORM.onDelete(); return; }
  if (el.matches('[data-close]')) { if (e.target === el || el.classList.contains('x') || el.tagName === 'BUTTON') closeForm(); return; }
  if (el.closest('[data-seg]') && FORM) { const k = el.closest('[data-seg]').dataset.seg; collect(); FORM.vals[k] = el.dataset.v; FORM.redraw(); return; }
  if (el.id === 'searchBtn') return openSearch();
  const d = el.dataset;
  if (d.tab) { UI.tab = d.tab; render(); if (d.scroll) { const tt = $('#ttabs'); if (tt) tt.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
  if (d.tf !== undefined) { UI.tf = d.tf; UI.tq = ''; return render(); }
  if (d.pf !== undefined && !d.go) { UI.pf = d.pf; return render(); }
  if (d.pm !== undefined) { UI.pm = d.pm; return render(); }
  if (d.mf) { UI.mf = d.mf; return render(); }
  if (d.cf) { UI.cf = d.cf; return render(); }
  if (d.ry) { UI.ry = d.ry; return render(); }
  if (d.go !== undefined && !d.act) {
    if (d.pf) UI.pf = d.pf;
    if (d.go === 'menu') return openMenu();
    if (d.focus === 'ask') UI.focusAsk = true;
    if ($('#modal').innerHTML) closeForm();
    if (d.go.startsWith('tenant-') && route().id !== d.go.slice(7)) { UI.tab = 'ledger'; UI.ledAll = false; }
    return go(d.go);
  }
  if (d.act) {
    e.preventDefault(); e.stopPropagation();
    if (!S.canWrite && !['exportXlsx', 'exportJson', 'viewPlan', 'month', 'ledAll', 'aiAsk', 'aiNo'].includes(d.act)) return;
    const id = d.id;
    ({
      pay: () => payForm(), payTenant: () => payForm(null, id), editPay: () => payForm(id),
      newTenant: () => tenantForm(null, route().v === 'property' ? route().id : id), editTenant: () => tenantForm(id),
      moveOut: () => moveOutForm(id), unMoveOut: () => { const t = S.data.tenants[id]; put('tenants', id, { ...t, moveOut: undefined }, `ביטול עזיבה · ${t.name}`, 'tenants'); toast(`${t.name} מסומן שוב כגר בנכס. החיוב חזר.`); },
      newContract: () => contractForm(null, route().v === 'tenant' ? route().id : id), editContract: () => contractForm(id),
      toggleSigned: () => { const c = S.data.contracts[id]; const v = c.signed === 'חתום' ? 'לא חתום' : 'חתום'; put('contracts', id, { ...c, signed: v }, `החוזה של ${tName(X(), c.tenantId)} סומן ${v}`, 'contracts'); },
      upContract: () => pickFile('application/pdf,image/*', async f => { const r = await upload(f, 30, { bucket: 'files', dir: 'contracts/' + (S.data.contracts[id] && S.data.contracts[id].tenantId || 'x') }); if (r) { const c = S.data.contracts[id]; await put('contracts', id, { ...c, fileId: r.id, fileName: f.name }, `קובץ חוזה הועלה · ${tName(X(), c.tenantId)}`, 'contracts'); toast('קובץ החוזה נשמר'); } }),
      photo: () => pickFile('image/jpeg,image/png,image/webp', async f => { const r = await upload(f, 15, { bucket: 'photos', dir: 'props' }); if (r) { const p = S.data.properties[id]; await put('properties', id, { ...p, photoId: r.id }, `תמונה לנכס · ${p.address}`, 'properties'); toast('התמונה נשמרה'); } }),
      newRent: () => rentForm(null, id), editRent: () => rentForm(id),
      newAdj: () => adjForm(null, id), editAdj: () => adjForm(id),
      newProp: () => propForm(), editProp: () => propForm(id),
      newRepair: () => repairForm(null, route().v === 'property' ? route().id : id), editRepair: () => repairForm(id),
      newMeter: () => meterForm(null, id, d.kind), editMeter: () => meterForm(id),
      newPlan: () => planForm(id || (route().v === 'tenant' ? route().id : '')), viewPlan: () => viewPlan(id),
      bankPick: () => pickFile('.xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel', f => bankFile(f)), bankReset: () => { UI.bank = null; render(); }, bankSave: () => bankSave(),
      month: () => monthSheet(id, d.m), payMonth: () => payForm(null, id, d.m), tmore: () => moreSheet(id), ledAll: () => { UI.ledAll = !UI.ledAll; render(); },
      instPay: () => instMark(id, +d.n, true), instUndo: () => instMark(id, +d.n, false),
      delPlan: () => { closeForm(); del('plans', id, `מחיקת תוכנית פריסה · ${tName(X(), (S.data.plans[id] || {}).tenantId)}`); },
      editSettings: () => settingsForm(), import: () => runImport(),
      aiAsk: () => aiSend(d.q), aiDo: () => aiCard(+d.i, 'do'), aiNo: () => aiCard(+d.i, 'no'), aiEdit: () => aiCard(+d.i, 'edit'), aiUndo: () => aiCard(+d.i, 'undo'),
      exportXlsx: () => exportXlsx(), exportJson: () => saveFile(`גיבוי-ניהול-נכסים-${X().T}.json`, JSON.stringify(S.data, null, 1)),
    }[d.act] || (() => {}))();
  }
});
document.addEventListener('input', e => {
  const keep = (k, sel) => { UI[k] = e.target.value; const p = e.target.selectionStart; render(); const n = $(sel); if (n) { n.focus(); n.setSelectionRange(p, p); } };
  if (e.target.id === 'tq') keep('tq', '#tq');
  if (e.target.id === 'pq') keep('pq', '#pq');
  if (e.target.id === 'gq') $('#gres').innerHTML = searchResults(e.target.value);
  if (e.target.matches('#frm .inp')) e.target.removeAttribute('aria-invalid');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').innerHTML) closeForm(); });

render();
/* ---------- tenant portal: requests, access, sync ---------- */
const REQ = { list: [], fresh: 0, tab: 'new' };
async function loadRequests() {
  const { data, error } = await SB.from('requests').select('*').order('created_at', { ascending: false }).limit(300);
  if (error) return console.warn(error);
  REQ.list = data; REQ.fresh = data.filter(r => r.status === 'new').length; schedule();
}
const reqSet = async (id, status, answer) => {
  const { error } = await SB.from('requests').update({ status, answer: answer || null }).eq('id', id);
  if (error) { toast('העדכון נכשל. נסה שוב'); return false; }
  await loadRequests(); return true;
};
const dtHe = iso => { const d = new Date(iso); return d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }) + ' ' + d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }); };
function vRequests(x) {
  const tabs = [['new', 'מחכות לי'], ['done', 'טופלו']];
  const rows = REQ.list.filter(r => REQ.tab === 'new' ? r.status === 'new' : r.status !== 'new');
  const card = r => {
    const t = x.tById[r.tenant_id], d = r.data || {}, pay = r.kind === 'payment';
    const st = { approved: ['אושר', 'p-teal'], rejected: ['נדחה', 'p-red'], done: ['טופל', 'p-teal'], new: ['חדש', 'p-gold'] }[r.status] || ['', ''];
    return `<section class="card stack" style="gap:10px">
     <div class="row" style="justify-content:space-between;gap:10px;flex-wrap:wrap"><b style="font-size:18px">${ic(pay ? 'wallet' : 'wrench', 20)} ${pay ? 'דיווח על תשלום' : 'דיווח על תקלה'}</b><span class="pill ${st[1]}">${st[0]}</span></div>
     <div class="muted" style="font-size:15px">${t ? `<a href="#tenant-${esc(t.id)}">${esc(t.name)}</a> · ${esc(pAddr(x, t.propertyId))}` : esc(r.email)} · ${dtHe(r.created_at)}</div>
     ${pay ? `<div class="facts"><div><span>סכום</span><b>${money(d.amount)}</b></div><div><span>על חודש</span><b>${d.month ? heM(d.month) : '—'}</b></div><div><span>שולם בתאריך</span><b>${d.paidAt ? heD(d.paidAt) : '—'}</b></div><div><span>איך</span><b>${esc(d.method || '—')}</b></div>${d.reference ? `<div><span>אסמכתא</span><b class="ltr">${esc(d.reference)}</b></div>` : ''}</div>`
      : `<p style="margin:0;white-space:pre-line">${esc(d.description || '')}</p>${d.urgent ? '<span class="pill p-red">דחוף</span>' : ''}`}
     ${d.note ? `<p class="note" style="margin:0;white-space:pre-line">${esc(d.note)}</p>` : ''}
     ${r.answer ? `<p class="muted" style="margin:0">התשובה שלך: ${esc(r.answer)}</p>` : ''}
     ${r.status === 'new' && S.canWrite ? `<div class="actions">${pay ? `<button class="btn act" data-rq="pay" data-id="${r.id}">${ic('check', 18)} לרשום את התשלום</button>` : `<button class="btn act" data-rq="fix" data-id="${r.id}">${ic('wrench', 18)} לפתוח תקלה</button>`}<button class="btn" data-rq="no" data-id="${r.id}">לדחות</button></div>` : ''}
    </section>`;
  };
  return `<div class="stack"><h1>בקשות מדיירים</h1><p class="muted" style="margin:0">דיירים מדווחים כאן על תשלום או על תקלה. שום דבר לא נכנס לחשבון עד שאתה מאשר.</p>
   <div class="seg-tabs">${tabs.map(([k, l]) => `<button class="chip" data-rqtab="${k}" aria-pressed="${REQ.tab === k}">${l}${k === 'new' && REQ.fresh ? ` (${REQ.fresh})` : ''}</button>`).join('')}</div>
   ${rows.length ? rows.map(card).join('') : `<section class="card">${empty(REQ.tab === 'new' ? 'אין בקשות שמחכות לך.' : 'עוד אין בקשות שטופלו.')}</section>`}</div>`;
}

/* access */
const siteUrl = () => location.origin + location.pathname;
const loginEmailOf = t => (t.email || '').trim().toLowerCase();
function accessBox(t) {
  const em = loginEmailOf(t);
  return `<div class="note" style="display:grid;gap:8px"><b>${ic('lock', 18)} כניסה לאזור האישי</b>
   <span>${em ? `קישור למייל: <span class="ltr">${esc(em)}</span>` : 'אין מייל בכרטיס, אז אין כניסה בקישור למייל.'}</span>
   <span>${t.portalUser ? `שם משתמש: <b class="ltr">${esc(t.portalUser)}</b>` : 'עוד לא נקבעו שם משתמש וסיסמה.'}</span>
   ${S.canWrite ? `<div class="actions"><button class="btn" data-acc="set" data-id="${esc(t.id)}">${t.portalUser ? 'סיסמה חדשה' : 'קביעת שם משתמש וסיסמה'}</button>${t.portalUser ? `<button class="btn" data-acc="off" data-id="${esc(t.id)}">ביטול שם המשתמש</button>` : ''}</div>` : ''}</div>`;
}
function vAccess(x) {
  const ts = x.tenants.filter(t => !t.archived).sort((a, b) => String(a.name).localeCompare(String(b.name), 'he'));
  const on = ts.filter(t => loginEmailOf(t) || t.portalUser).length;
  return `<div class="stack"><h1>כניסת דיירים</h1>
   <section class="card stack" style="gap:10px"><p style="margin:0">כל דייר נכנס לכתובת הזו ורואה רק את החשבון שלו: חוב, חודשים, חוזה ותשלומים. הוא גם יכול לדווח על תשלום או על תקלה.</p>
    <div class="row" style="gap:10px;flex-wrap:wrap"><b class="ltr" style="word-break:break-all">${esc(siteUrl())}</b><button class="btn" data-acc="copy">העתקת הכתובת</button></div>
    <p class="muted" style="margin:0;font-size:15px">יש שתי דרכים להיכנס: קישור למייל (לדייר שיש לו מייל בכרטיס), או שם משתמש וסיסמה שאתה קובע כאן.</p></section>
   <section class="card"><h2>${on} מתוך ${ts.length} דיירים יכולים להיכנס</h2><div class="list">${ts.map(t => `<div class="item" style="cursor:default"><span class="av">${esc(initials(t.name))}</span><span class="main"><b>${esc(t.name)}</b><small>${loginEmailOf(t) ? `<span class="ltr">${esc(loginEmailOf(t))}</span>` : 'אין מייל'}${t.portalUser ? ` · משתמש <span class="ltr">${esc(t.portalUser)}</span>` : ''}</small></span>${S.canWrite ? `<button class="btn" data-acc="set" data-id="${esc(t.id)}">${t.portalUser ? 'סיסמה חדשה' : 'שם משתמש'}</button>` : ''}</div>`).join('')}</div></section></div>`;
}
const genPw = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; const r = crypto.getRandomValues(new Uint8Array(10)); for (const b of r) s += a[b % a.length]; return s.slice(0, 4) + '-' + s.slice(4, 8) + s.slice(8); };
function accessForm(id) {
  const t = S.data.tenants[id]; if (!t) return;
  const digits = String(t.phone || '').replace(/\D/g, '');
  openForm({ title: 'כניסה לאזור האישי · ' + t.name, values: { username: t.portalUser || (digits.length >= 9 ? 'd' + digits.slice(-7) : ''), password: genPw() },
    fields: [{ id: 'username', label: 'שם משתמש', type: 'text', required: true, hint: 'באנגלית או מספרים, בלי רווחים' }, { id: 'password', label: 'סיסמה', type: 'text', required: true, hint: 'לפחות 8 תווים. כדאי להשאיר את מה שנוצר' }],
    validate: vv => { const u = String(vv.username || '').trim().toLowerCase(); if (!/^[a-z0-9._-]{3,30}$/.test(u)) return 'שם המשתמש: 3 עד 30 אותיות באנגלית, מספרים, נקודה או מקף'; if (String(vv.password || '').length < 8) return 'הסיסמה צריכה להיות לפחות 8 תווים'; const other = Object.entries(S.data.tenants).find(([k, z]) => k !== id && String(z.portalUser || '').toLowerCase() === u); return other ? 'שם המשתמש הזה כבר שייך ל' + other[1].name : ''; },
    onSave: async vv => {
      const u = vv.username.trim().toLowerCase();
      const { data, error } = await SB.functions.invoke('tenant-login', { body: { action: 'set', username: u, password: vv.password } });
      if (error || !data || !data.ok) { let m = ''; try { m = (await error.context.json()).error; } catch (e) {} toast(m || 'לא הצלחתי לשמור את הכניסה. נסה שוב'); return false; }
      if (t.portalUser && t.portalUser !== u) await SB.functions.invoke('tenant-login', { body: { action: 'delete', username: t.portalUser } });
      const ok = await put('tenants', id, { ...S.data.tenants[id], portalUser: u }, `כניסה לאזור האישי נקבעה ל${t.name}`, 'tenants');
      if (ok !== false) setTimeout(() => showCreds(t, u, vv.password), 50);
      return ok;
    } });
}
function showCreds(t, u, pw) {
  const txt = `שלום ${t.name},\nאפשר לראות את מצב החשבון והחוזה, ולדווח על תשלום או על תקלה, באזור האישי:\n${siteUrl()}\nשם משתמש: ${u}\nסיסמה: ${pw}`;
  const ph = String(t.phone || '').replace(/\D/g, '').replace(/^0/, '972');
  $('#modal').innerHTML = `<div class="scrim" data-close><div class="sheet" role="dialog" aria-modal="true" aria-label="פרטי כניסה"><header><h2>הכניסה מוכנה</h2><button class="x" data-close aria-label="סגירה">×</button></header><div class="body stack">
   <p style="margin:0">שלח ל${esc(t.name)} את הפרטים. את הסיסמה רואים רק עכשיו. אם היא תאבד, קובעים חדשה.</p>
   <div class="facts"><div><span>שם משתמש</span><b class="ltr">${esc(u)}</b></div><div><span>סיסמה</span><b class="ltr">${esc(pw)}</b></div></div>
   <div class="actions">${ph.length >= 11 ? `<a class="btn act" href="https://wa.me/${ph}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${ic('chat', 18)} שליחה בוואטסאפ</a>` : ''}<button class="btn" data-acc="copytxt">העתקת ההודעה</button></div>
   <textarea class="inp" id="credTxt" rows="6" readonly>${esc(txt)}</textarea></div></div></div>`;
}

/* portal sync: each tenant's own slice of the data */
const PORTAL = { rows: null, last: {}, timer: 0, busy: false };
const pick = (o, drop) => { const r = {}; for (const [k, v] of Object.entries(o || {})) if (!drop.test(k)) r[k] = v; return r; };
const DROP = /^(notes|internal|cost|purchase|owner|mortgage|price|value)$/i;
function portalWanted() {
  const D = S.data, want = {};
  const st = Object.values(D.settings || {})[0] || {};
  const info = pick(st, /^(?!(businessName|managerName|phone|managerPhone|email|bank|bankName|branch|account|accountName|payee)$)/);
  for (const [tid, t] of Object.entries(D.tenants)) {
    if (t.archived) continue;
    const keys = []; const em = loginEmailOf(t); if (em) keys.push(em); if (t.portalUser) keys.push(t.portalUser.toLowerCase() + '@' + LOGIN_DOMAIN);
    if (!keys.length) continue;
    for (const k of keys) { (want[k] = want[k] || []).push(tid); }
  }
  const out = {};
  for (const [email, tids] of Object.entries(want)) {
    const d = { tenants: {}, properties: {}, contracts: {}, payments: {}, adjustments: {}, rents: {}, maintenance: {}, meters: {}, plans: {}, info };
    const pids = new Set();
    for (const tid of tids) { const t = D.tenants[tid]; d.tenants[tid] = pick(t, DROP); if (t.propertyId) pids.add(t.propertyId); }
    for (const c of ['contracts', 'payments', 'adjustments', 'rents', 'plans']) for (const [id, v] of Object.entries(D[c] || {})) if (tids.includes(v.tenantId)) d[c][id] = pick(v, DROP);
    for (const pid of pids) if (D.properties[pid]) d.properties[pid] = pick(D.properties[pid], DROP);
    for (const [id, v] of Object.entries(D.meters || {})) if (pids.has(v.propertyId)) d.meters[id] = v;
    for (const [id, v] of Object.entries(D.maintenance || {})) if (pids.has(v.propertyId) && (!v.tenantId || tids.includes(v.tenantId))) { const m = pick(v, /^(notes|cost|technician|paymentStatus)$/); if (v.payer === 'הדייר') m.cost = v.cost; d.maintenance[id] = m; }
    out[email] = { tenant_ids: tids, data: d };
  }
  return out;
}
async function syncPortal() {
  if (!ready() || PORTAL.busy || !ME.admin) return;
  PORTAL.busy = true;
  try {
    if (!PORTAL.rows) { const { data, error } = await SB.from('portal').select('email'); if (error) throw error; PORTAL.rows = new Set(data.map(r => r.email)); }
    const want = portalWanted(), up = [];
    for (const [email, row] of Object.entries(want)) { const j = JSON.stringify(row); if (PORTAL.last[email] !== j) up.push({ email, tenant_ids: row.tenant_ids, data: row.data, updated_at: nowISO(), _j: j }); }
    for (let i = 0; i < up.length; i += 50) { const part = up.slice(i, i + 50); const { error } = await SB.from('portal').upsert(part.map(({ _j, ...r }) => r)); if (error) throw error; part.forEach(r => { PORTAL.last[r.email] = r._j; PORTAL.rows.add(r.email); }); }
    const gone = [...PORTAL.rows].filter(e => !want[e]);
    if (gone.length) { const { error } = await SB.from('portal').delete().in('email', gone); if (error) throw error; gone.forEach(e => { PORTAL.rows.delete(e); delete PORTAL.last[e]; }); }
  } catch (e) { console.warn('portal sync', e); }
  finally { PORTAL.busy = false; }
}
let portalVer = -1;
setInterval(() => { if (S.ver !== portalVer && ready()) { portalVer = S.ver; clearTimeout(PORTAL.timer); PORTAL.timer = setTimeout(syncPortal, 1500); } }, 1000);

/* clicks */
document.addEventListener('click', async e => {
  const a = e.target.closest('a[href^="#sbfile="]');
  if (a) {
    e.preventDefault(); const w = window.open('', '_blank');
    const { data, error } = await SB.storage.from('files').createSignedUrl(decodeURIComponent(a.getAttribute('href').slice(8)), 300);
    if (error || !data) { if (w) w.close(); return toast('לא הצלחתי לפתוח את הקובץ'); }
    if (w) w.location = data.signedUrl; else location.href = data.signedUrl; return;
  }
  const tb = e.target.closest('[data-rqtab]'); if (tb) { REQ.tab = tb.dataset.rqtab; return schedule(); }
  const rq = e.target.closest('[data-rq]');
  if (rq) {
    const r = REQ.list.find(z => z.id === rq.dataset.id); if (!r) return; const d = r.data || {}, x = X(), t = x.tById[r.tenant_id];
    if (rq.dataset.rq === 'pay') { if (!t) return toast('הדייר לא נמצא'); payForm(null, t.id, C.isYM(d.month) ? d.month : null, { amount: +d.amount || '', paidAt: d.paidAt || x.T, method: d.method || 'העברה', reference: d.reference || '', notes: ['דווח על ידי הדייר', d.note].filter(Boolean).join(' · ') }); if (FORM) FORM.after = () => reqSet(r.id, 'approved', 'התשלום נרשם'); return; }
    if (rq.dataset.rq === 'fix') {
      const pid = (t && t.propertyId) || d.propertyId; if (!pid) return toast('לא ידוע באיזה נכס');
      const id = uid('m'); const ok = await put('maintenance', id, { propertyId: pid, description: String(d.description || '').slice(0, 300), status: 'ממתינה', priority: d.urgent ? 'דחופה' : 'בינונית', openedAt: x.T, payer: 'בעל הדירה', tenantId: t ? t.id : '', notes: d.note || '' }, `תקלה חדשה מדייר: ${d.description} · ${pAddr(x, pid)}`, 'maintenance');
      if (ok !== false) { await reqSet(r.id, 'approved', 'התקלה נפתחה ונמצאת בטיפול'); toast('התקלה נפתחה'); } return;
    }
    if (rq.dataset.rq === 'no') { openForm({ title: 'דחיית הבקשה', values: { answer: '' }, fields: [{ id: 'answer', label: 'מה לכתוב לדייר', type: 'textarea', hint: 'לא חובה' }], onSave: async vv => reqSet(r.id, 'rejected', vv.answer || 'הבקשה נדחתה') }); return; }
  }
  const ac = e.target.closest('[data-acc]');
  if (ac) {
    const k = ac.dataset.acc;
    if (k === 'set') return accessForm(ac.dataset.id);
    if (k === 'copy') { try { await navigator.clipboard.writeText(siteUrl()); toast('הכתובת הועתקה'); } catch (er) { toast(siteUrl()); } return; }
    if (k === 'copytxt') { const ta = $('#credTxt'); try { await navigator.clipboard.writeText(ta.value); toast('ההודעה הועתקה'); } catch (er) { ta.select(); } return; }
    if (k === 'off') { const t = S.data.tenants[ac.dataset.id]; if (!t || !t.portalUser) return; const { error } = await SB.functions.invoke('tenant-login', { body: { action: 'delete', username: t.portalUser } }); if (error) return toast('הביטול נכשל. נסה שוב'); const n = { ...t }; delete n.portalUser; await sbSet('tenants', ac.dataset.id, { ...n, updatedAt: nowISO() }).catch(() => {}); S.data.tenants = { ...S.data.tenants, [ac.dataset.id]: n }; S.ver++; schedule(); toast('שם המשתמש בוטל'); }
  }
});

connect();
}
