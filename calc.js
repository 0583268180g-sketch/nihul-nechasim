/* חישובי ניהול הנכסים: כרטסת דייר, חובות, תפוסה ובדיקות.
   הכלל המרכזי: דייר מחויב רק מהיום שנכנס (או מתחילת המעקב) ועד היום שעזב.
   סיום חוזה לא עוצר חיוב. רק "תאריך עזיבה" עוצר. */
(function (g) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const ym = s => (s ? String(s).slice(0, 7) : '');
  const dim = m => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo, 0).getDate(); };
  const addM = (m, n) => { let [y, mo] = m.split('-').map(Number); mo += n; y += Math.floor((mo - 1) / 12); mo = ((mo - 1) % 12 + 12) % 12 + 1; return y + '-' + pad(mo); };
  const range = (a, b) => { const r = []; if (!a || !b) return r; for (let m = a; m <= b && r.length < 600; m = addM(m, 1)) r.push(m); return r; };
  const diffM = (a, b) => { const [y1, m1] = a.split('-').map(Number), [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1); };
  const num = v => (Number.isFinite(+v) ? +v : 0);
  const round = v => Math.round(v * 100) / 100;
  const isYM = s => /^\d{4}-\d{2}$/.test(s || '');
  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

  function make(data, now) {
    const T = now || today();
    const curM = ym(T);
    const list = k => Object.entries(data[k] || {}).map(([id, v]) => ({ id, ...v }));
    const tenants = list('tenants'), props = list('properties'), contracts = list('contracts').filter(c => !c.archived);
    const payments = list('payments'), adjs = list('adjustments'), rents = list('rents'), maint = list('maintenance');
    const meters = list('meters'), plans = list('plans');
    const by = (arr, k) => { const m = {}; for (const x of arr) (m[x[k]] = m[x[k]] || []).push(x); return m; };
    const payBy = by(payments, 'tenantId'), adjBy = by(adjs, 'tenantId'), rentBy = by(rents, 'tenantId'), conBy = by(contracts, 'tenantId');
    const tById = Object.fromEntries(tenants.map(t => [t.id, t])), pById = Object.fromEntries(props.map(p => [p.id, p]));

    const moveIn = t => t.moveIn || ((conBy[t.id] || []).map(c => c.startDate).filter(isDate).sort()[0]) || '';
    const startMonth = t => { const a = [isYM(t.trackingStart) ? t.trackingStart : '', ym(moveIn(t))].filter(Boolean).sort(); return a.at(-1) || curM; };
    const endMonth = t => (t.moveOut && ym(t.moveOut) < curM ? ym(t.moveOut) : curM);
    const activeOn = (t, day) => !t.archived && (!moveIn(t) || moveIn(t) <= day) && (!t.moveOut || t.moveOut >= day);
    const active = t => activeOn(t, T);

    function rentFor(t, m) {
      const r = (rentBy[t.id] || []).filter(x => x.startMonth && x.startMonth <= m).sort((a, b) => (a.startMonth < b.startMonth ? -1 : 1)).at(-1);
      const cs = (conBy[t.id] || []).filter(c => c.startDate).sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
      const covering = cs.filter(c => ym(c.startDate) <= m && (!c.endDate || ym(c.endDate) >= m)).at(-1);
      const before = cs.filter(c => ym(c.startDate) <= m).at(-1);
      const c = covering || before || cs[0];
      // שינוי שכ״ד חל רק אם הוא אחרי תחילת החוזה הרלוונטי
      if (r && (!c || r.startMonth >= ym(c.startDate) || !covering)) return num(r.amount);
      return c ? num(c.monthlyRent) : 0;
    }
    const dueDay = (t, m) => m + '-' + pad(Math.min(Math.max(1, num(t.paymentDay) || 1), dim(m)));

    const ledgerCache = {};
    function ledger(t) {
      if (ledgerCache[t.id]) return ledgerCache[t.id];
      const s = startMonth(t), e = endMonth(t), mi = moveIn(t);
      const months = new Set(range(s, e));
      const myAdj = (adjBy[t.id] || []).filter(a => isYM(a.month) && a.month >= s && a.month <= curM);
      myAdj.forEach(a => months.add(a.month));
      const myPay = payBy[t.id] || [];
      const counted = myPay.filter(p => isYM(p.month) && p.month >= s);
      const paidBy = {}; counted.forEach(p => { paidBy[p.month] = (paidBy[p.month] || 0) + num(p.amount); });
      const rows = [...months].sort().map(m => {
        const n = dim(m);
        let from = 1, to = n;
        if (mi && ym(mi) === m) from = Number(mi.slice(8, 10));
        if (t.moveOut && ym(t.moveOut) === m) to = Number(t.moveOut.slice(8, 10));
        const inRange = m >= s && m <= e;
        const days = inRange ? Math.max(0, to - from + 1) : 0;
        const full = inRange ? rentFor(t, m) : 0;
        const rent = days >= n ? full : Math.round(full * days / n);
        const a = myAdj.filter(x => x.month === m);
        const extra = a.filter(x => x.type === 'חיוב').reduce((q, x) => q + num(x.amount), 0);
        const credit = a.filter(x => x.type === 'זיכוי').reduce((q, x) => q + num(x.amount), 0);
        const charge = round(rent + extra - credit);
        const due = dueDay(t, m);
        const isDue = m < curM || due <= T || (t.moveOut && ym(t.moveOut) === m && t.moveOut <= T);
        return { month: m, full, days, daysInMonth: n, rent, extra, credit, charge, due, isDue, paid: round(paidBy[m] || 0), balance: 0, status: '' };
      });
      // תשלום עודף בחודש אחד, או מראש, מכסה את החודשים הפתוחים הישנים ביותר
      let surplus = 0;
      for (const r of rows) surplus += Math.max(0, r.paid - Math.max(0, r.charge));
      const inLedger = new Set(rows.map(r => r.month));
      for (const [m, v] of Object.entries(paidBy)) if (!inLedger.has(m)) surplus += v;
      surplus += Math.max(0, -num(t.openingBalance));
      for (const r of rows) {
        const own = Math.min(r.paid, Math.max(0, r.charge));
        let open = Math.max(0, r.charge - own);
        if (r.isDue && open > 0 && surplus > 0) { const u = Math.min(surplus, open); surplus -= u; open -= u; r.covered = round(u); }
        r.balance = r.isDue ? round(open) : 0;
        r.status = r.charge <= 0 ? (r.credit ? 'זיכוי' : 'ללא חיוב') : !r.isDue ? (open <= 0 ? 'שולם מראש' : 'ממתין למועד') : open <= 0 ? 'שולם' : open < r.charge ? 'שולם חלקית' : 'לא שולם';
      }
      const dueRows = rows.filter(r => r.isDue);
      const charged = round(num(t.openingBalance) + dueRows.reduce((q, r) => q + r.charge, 0));
      const paid = round(counted.reduce((q, p) => q + num(p.amount), 0));
      const bal = round(charged - paid);
      const ignored = myPay.filter(p => !isYM(p.month) || p.month < s);
      const lastPay = myPay.map(p => p.paidAt || p.month).filter(Boolean).sort().at(-1) || '';
      const res = { rows, start: s, end: e, charged, paid, balance: Math.max(0, bal), credit: Math.max(0, -bal), net: bal,
        openMonths: rows.filter(r => r.balance > 0), ignored, ignoredSum: round(ignored.reduce((q, p) => q + num(p.amount), 0)), lastPay };
      return (ledgerCache[t.id] = res);
    }

    // דייר "חי" = לא נמחק. דיירים שעזבו עדיין יכולים לחייב (חוב ישן)
    const live = tenants.filter(t => !t.archived);
    const debtors = live.map(t => ({ t, L: ledger(t) })).filter(x => x.L.balance > 0.5).sort((a, b) => b.L.balance - a.L.balance);

    function propState(p) {
      const ts = live.filter(t => t.propertyId === p.id);
      const now = ts.filter(active);
      const outs = ts.map(t => t.moveOut).filter(d => d && d < T).sort();
      const vacantSince = !now.length && outs.length ? addDay(outs.at(-1), 1) : '';
      const vacantDays = vacantSince ? daysBetween(vacantSince, T) + 1 : 0;
      const loss = vacantDays ? Math.round(num(p.rent) * 12 / 365 * vacantDays) : 0;
      return { tenants: now, occupied: now.length > 0, vacantSince, vacantDays, loss, future: ts.filter(t => !t.archived && moveIn(t) > T) };
    }
    const realProps = props.filter(p => !p.archived);
    const occ = realProps.map(p => ({ p, s: propState(p) }));

    function contractAlerts() {
      const in60 = addDay(T, 60), out = { ending: [], expired: [] };
      for (const t of live.filter(active)) {
        const cs = (conBy[t.id] || []).filter(c => c.startDate).sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
        const c = cs.at(-1); if (!c) continue;
        if (c.endDate && c.endDate >= T && c.endDate <= in60) out.ending.push({ t, c, days: daysBetween(T, c.endDate) });
        else if (c.endDate && c.endDate < T) out.expired.push({ t, c, months: diffM(ym(c.endDate), curM) });
      }
      out.ending.sort((a, b) => a.days - b.days); out.expired.sort((a, b) => b.months - a.months);
      return out;
    }

    function raises() {
      return live.filter(active).map(t => {
        const changes = [...(rentBy[t.id] || []).map(r => r.startMonth), ...(conBy[t.id] || []).map(c => ym(c.startDate))].filter(x => x && x <= curM).sort();
        const last = changes.at(-1); if (!last) return null;
        return { t, last, months: diffM(last, curM), rent: rentFor(t, curM) };
      }).filter(x => x && x.months >= 12).sort((a, b) => b.months - a.months);
    }

    function checks() {
      const out = [];
      for (const t of live) {
        const L = ledger(t);
        if (L.ignored.length) out.push({ t, kind: 'ignored', text: `${L.ignored.length} תשלומים (${fmt(L.ignoredSum)}) הם מלפני תחילת המעקב (${heM(L.start)}), ולכן לא נספרים ביתרה.` });
        const firstPay = (payBy[t.id] || []).map(p => p.month).filter(isYM).sort()[0];
        if (firstPay && firstPay > L.start && diffM(L.start, firstPay) >= 3 && L.rows.filter(r => r.month < firstPay && r.balance > 0).length >= 3)
          out.push({ t, kind: 'gap', text: `מתחילת המעקב (${heM(L.start)}) ועד התשלום הראשון שנרשם (${heM(firstPay)}) עברו ${diffM(L.start, firstPay)} חודשים, והם נספרים כחוב. אם פשוט לא רשמת אותם, כדאי להזיז את תחילת המעקב.` });
        const mi = moveIn(t);
        if (mi && firstPay && firstPay < ym(mi)) out.push({ t, kind: 'movein', text: `יש תשלומים מלפני תאריך הכניסה (${heD(mi)}). אולי תאריך הכניסה שגוי.` });
        if (active(t) && L.balance > 0 && L.lastPay && diffM(ym(L.lastPay), curM) >= 4)
          out.push({ t, kind: 'silent', text: `אין תשלום כבר ${diffM(ym(L.lastPay), curM)} חודשים, והחוב ממשיך לגדול. אם הדייר כבר לא בנכס, סמן "הדייר עזב".` });
        if (active(t) && !(conBy[t.id] || []).length) out.push({ t, kind: 'nocon', text: 'אין חוזה רשום לדייר הזה.' });
        if (active(t) && !rentFor(t, curM)) out.push({ t, kind: 'norent', text: 'לא מוגדר שכ״ד לחודש הנוכחי, ולכן הדייר לא מחויב.' });
      }
      for (const { p, s } of occ) if (s.tenants.length > 1) out.push({ p, kind: 'double', text: `${s.tenants.length} דיירים פעילים באותו נכס: ${s.tenants.map(t => t.name).join(', ')}. אם אחד מהם עזב, סמן לו תאריך עזיבה.` });
      return out;
    }

    function monthTotals(m) {
      let charged = 0, received = 0;
      for (const t of live) { const r = ledger(t).rows.find(x => x.month === m); if (r && r.charge > 0) charged += r.charge; }
      for (const p of payments) if (p.month === m && tById[p.tenantId] && !tById[p.tenantId].archived) received += num(p.amount);
      return { month: m, charged: round(charged), received: round(received) };
    }
    const cashIn = m => round(payments.filter(p => ym(p.paidAt) === m).reduce((q, p) => q + num(p.amount), 0));

    // מונים: צריכה = ההפרש בין שתי קריאות רצופות
    function meterStats(propertyId, kind) {
      const rs = meters.filter(r => r.propertyId === propertyId && r.kind === kind && isDate(r.date)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      const uses = [];
      for (let i = 1; i < rs.length; i++) uses.push({ from: rs[i - 1].date, to: rs[i].date, use: round(num(rs[i].value) - num(rs[i - 1].value)), reading: rs[i] });
      const last = uses.at(-1), prev = uses.at(-2);
      const pct = last && prev && prev.use ? Math.round((last.use - prev.use) / Math.abs(prev.use) * 100) : null;
      return { readings: rs, uses, last, prev, pct, lastReading: rs.at(-1) || null };
    }
    // תוכנית פריסה: תשלומים קבועים לסגירת חוב
    function planStats(pl) {
      const inst = (pl.installments || []).slice().sort((a, b) => (a.due < b.due ? -1 : 1));
      const paid = inst.filter(i => i.paidAt), late = inst.filter(i => !i.paidAt && i.due < T);
      const paidSum = round(paid.reduce((q, i) => q + num(i.amount), 0)), total = round(inst.reduce((q, i) => q + num(i.amount), 0));
      return { inst, paid, late, paidSum, total, left: round(total - paidSum), next: inst.find(i => !i.paidAt) || null, done: inst.length > 0 && paid.length === inst.length };
    }
    const daysLeft = c => (c && c.endDate ? daysBetween(T, c.endDate) : null);

    return {
      T, curM, tenants, props: realProps, meters, plans, meterStats, planStats, daysLeft,
      plansOf: id => plans.filter(p => p.tenantId === id), contracts, payments, adjs, rents, maint, tById, pById,
      moveIn, active, activeOn, rentFor, ledger, debtors, occ, propState, contractAlerts, raises, checks, monthTotals, cashIn,
      totalDebt: round(debtors.reduce((q, x) => q + x.L.balance, 0)),
      expectedRent: round(live.filter(active).reduce((q, t) => q + rentFor(t, curM), 0)),
      conOf: id => (conBy[id] || []).slice().sort((a, b) => (a.startDate < b.startDate ? 1 : -1)),
      paysOf: id => (payBy[id] || []).slice().sort((a, b) => ((b.paidAt || b.month) > (a.paidAt || a.month) ? 1 : -1)),
      adjOf: id => (adjBy[id] || []).slice().sort((a, b) => (b.month > a.month ? 1 : -1)),
      rentsOf: id => (rentBy[id] || []).slice().sort((a, b) => (b.startMonth > a.startMonth ? 1 : -1)),
    };
  }

  function addDay(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  const HM = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  const heM = m => (isYM(m) ? HM[+m.slice(5) - 1] + ' ' + m.slice(0, 4) : '');
  const heD = d => (isDate(d) ? +d.slice(8) + '.' + +d.slice(5, 7) + '.' + d.slice(0, 4) : '');
  const fmt = v => (Math.round(num(v) * 100) / 100).toLocaleString('he-IL', { maximumFractionDigits: 2 }) + ' ₪';

  g.Calc = { make, today, ym, dim, addM, range, diffM, addDay, daysBetween, heM, heD, fmt, HM, isYM, isDate, num };
})(typeof window !== 'undefined' ? window : globalThis);
