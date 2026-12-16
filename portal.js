/* האזור האישי של הדייר: רואה רק את הנתונים שלו, ומדווח על תשלום או תקלה */
(() => {
  const C = window.Calc, esc = window.escH, $ = s => document.querySelector(s);
  const money = v => esc(C.fmt(v));
  const P = { rows: [], reqs: [], cur: null, modal: '' };
  const ic = n => ({
    wallet: '<path d="M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/><path d="M3 7l12-3v3"/><circle cx="16.5" cy="13.5" r="1.2"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  }[n] || '');
  const svg = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic(n)}</svg>`;
  const toast = t => { const el = $('#toast'); if (!el) return; el.innerHTML = `<div class="toast" role="status"><span>${esc(t)}</span></div>`; clearTimeout(toast.t); toast.t = setTimeout(() => { el.innerHTML = ''; }, 4500); };

  async function load() {
    const [a, b] = await Promise.all([SB.from('portal').select('email,tenant_ids,data'), SB.from('requests').select('*').order('created_at', { ascending: false }).limit(50)]);
    if (a.error) { $('#portal').innerHTML = `<div class="portal"><section class="card"><p>אין חיבור לשרת כרגע. רענן את הדף.</p></section></div>`; return; }
    P.rows = a.data; P.reqs = b.data || [];
    const ids = P.rows.flatMap(r => r.tenant_ids.map(id => ({ id, r })));
    if (!P.cur || !ids.some(z => z.id === P.cur)) P.cur = ids[0] && ids[0].id;
    draw();
  }
  function view() {
    const row = P.rows.find(r => r.tenant_ids.includes(P.cur)); if (!row) return null;
    const x = C.make(row.data); const t = x.tById[P.cur]; if (!t) return null;
    return { x, t, info: row.data.info || {}, L: x.ledger(t), p: x.pById[t.propertyId], all: P.rows.flatMap(r => r.tenant_ids.map(id => ({ id, name: (r.data.tenants[id] || {}).name || '' }))) };
  }
  function draw() {
    const v = view();
    if (!v) { $('#portal').innerHTML = `<div class="portal"><section class="card stack"><h2>אין כאן נתונים עדיין</h2><p class="muted" style="margin:0">בעל הדירה עוד לא שייך את החשבון שלך לדירה.</p><div><button class="btn" onclick="logout()">יציאה</button></div></section></div>`; return; }
    const { x, t, L, p, info } = v, owe = L.balance > 0.5;
    const c = x.conOf(t.id)[0], rent = x.rentFor(t, x.curM);
    const byM = Object.fromEntries(L.rows.map(r => [r.month, r]));
    const cls = r => !r ? 'none' : ['שולם', 'שולם מראש', 'זיכוי'].includes(r.status) ? 'ok' : r.status === 'שולם חלקית' ? 'part' : r.status === 'לא שולם' ? 'no' : 'wait';
    const y0 = +(L.start || x.curM).slice(0, 4), y1 = +x.curM.slice(0, 4), years = []; for (let y = y1; y >= y0; y--) years.push(y);
    const grid = years.map(y => `<div class="yr"><b class="num">${y}</b><div class="mg">${C.range(y + '-01', y + '-12').map(m => { const r = byM[m]; const lab = C.HM[+m.slice(5) - 1].slice(0, 3); return `<span class="mc ${cls(r)}" title="${r ? esc(C.heM(m) + ': ' + r.status) : ''}">${lab}</span>`; }).join('')}</div></div>`).join('');
    const pays = x.paysOf(t.id).slice(0, 12);
    const myReq = P.reqs.filter(r => r.tenant_id === t.id);
    const stTxt = { new: ['מחכה לאישור', 'p-gold'], approved: ['אושר', 'p-teal'], rejected: ['לא אושר', 'p-red'], done: ['טופל', 'p-teal'] };
    const mph = String(info.managerPhone || info.phone || '').trim(), wa = mph.replace(/\D/g, '').replace(/^0/, '972');
    const maint = x.maint.filter(m => m.status !== 'טופלה');
    $('#portal').innerHTML = `<div class="portal">
     <header class="pmast"><div class="brand" style="flex:1"><b>${esc(info.businessName || 'ניהול נכסים')}</b><small>האזור האישי</small></div>
      ${v.all.length > 1 ? `<select class="inp" id="pSel" aria-label="בחירת דירה" style="width:auto">${v.all.map(z => `<option value="${esc(z.id)}" ${z.id === P.cur ? 'selected' : ''}>${esc(z.name)}</option>`).join('')}</select>` : ''}
      <button class="btn" onclick="logout()">${svg('out', 18)} יציאה</button></header>
     <section class="cover"><div class="kicker">${p ? `${svg('pin', 16)} ${esc(p.address)}` : ''}</div>
      <h1 class="cover-h">שלום, ${esc(String(t.name).split(' ')[0])}.<em>${owe ? `יתרה לתשלום: ${money(L.balance)}` : L.credit > 0.5 ? `יש לך זכות של ${money(L.credit)}` : 'החשבון מסודר. הכול שולם.'}</em></h1>
      <p class="cover-sub">${owe ? `${L.openMonths.length === 1 ? 'חודש אחד לא שולם' : L.openMonths.length + ' חודשים לא שולמו'} במלואם.` : ''}${rent ? ` שכר הדירה החודשי: ${money(rent)}.` : ''}</p></section>
     <div class="big-actions"><button class="btn act big" data-p="pay">${svg('wallet')} דיווח על תשלום</button><button class="btn big" data-p="fix">${svg('wrench')} דיווח על תקלה</button></div>
     ${owe ? `<section class="card stack"><h2>מה פתוח</h2><div class="list">${L.openMonths.slice().reverse().map(r => `<div class="item" style="cursor:default"><span class="main"><b>${esc(C.heM(r.month))}</b><small>חויב ${money(r.charge)} · שולם ${money(r.paid + (r.covered || 0))}</small></span><b class="debt">${money(r.balance)}</b></div>`).join('')}</div></section>` : ''}
     <section class="card"><div class="sec-h"><h2>${svg('cal')} חודשים</h2><div class="legend"><span><i class="lg ok"></i>שולם</span><span><i class="lg no"></i>לא שולם</span><span><i class="lg part"></i>חלקי</span></div></div><div class="years">${grid}</div></section>
     ${myReq.length ? `<section class="card stack"><h2>הדיווחים שלי</h2><div class="list">${myReq.map(r => `<div class="item" style="cursor:default"><span class="main"><b>${r.kind === 'payment' ? 'תשלום ' + money(r.data.amount) : esc(r.data.description || 'תקלה')}</b><small>${new Date(r.created_at).toLocaleDateString('he-IL')}${r.answer ? ' · ' + esc(r.answer) : ''}</small></span><span class="pill ${(stTxt[r.status] || [])[1] || ''}">${(stTxt[r.status] || [''])[0]}</span></div>`).join('')}</div></section>` : ''}
     <section class="card stack"><h2>${svg('wallet')} התשלומים האחרונים</h2>${pays.length ? `<div class="list">${pays.map(q => `<div class="item" style="cursor:default"><span class="main"><b>${money(q.amount)}</b><small>על ${esc(C.heM(q.month))}${q.paidAt ? ' · שולם ב-' + esc(C.heD(q.paidAt)) : ''}${q.method ? ' · ' + esc(q.method) : ''}</small></span></div>`).join('')}</div>` : '<p class="muted" style="margin:0">עוד לא נרשמו תשלומים.</p>'}</section>
     <section class="card stack"><h2>${svg('file')} החוזה</h2>${c ? `<div class="facts"><div><span>התחלה</span><b>${esc(C.heD(c.startDate) || '—')}</b></div><div><span>סיום</span><b>${esc(c.endDate ? C.heD(c.endDate) : 'ללא תאריך')}</b></div>${rent ? `<div><span>שכר דירה</span><b>${money(rent)}</b></div>` : ''}${c.signed ? `<div><span>מצב</span><b>${esc(c.signed)}</b></div>` : ''}</div>
       ${String(c.fileId || '').startsWith('sb:files/') ? `<div><button class="btn" data-p="file" data-f="${esc(c.fileId.slice(9))}">${svg('file', 18)} פתיחת קובץ החוזה</button></div>` : ''}` : '<p class="muted" style="margin:0">אין חוזה רשום.</p>'}</section>
     ${maint.length ? `<section class="card stack"><h2>${svg('wrench')} תקלות פתוחות בדירה</h2><div class="list">${maint.map(m => `<div class="item" style="cursor:default"><span class="main"><b>${esc(m.description)}</b><small>נפתחה ${esc(C.heD(m.openedAt))}</small></span><span class="pill p-gold">${esc(m.status)}</span></div>`).join('')}</div></section>` : ''}
     ${mph ? `<section class="card stack"><h2>${svg('phone')} יצירת קשר עם בעל הדירה</h2><div class="actions"><a class="btn" href="tel:${esc(mph)}">${svg('phone', 18)} <span class="ltr">${esc(mph)}</span></a>${wa.length >= 11 ? `<a class="btn" href="https://wa.me/${wa}" target="_blank" rel="noopener">${svg('chat', 18)} וואטסאפ</a>` : ''}</div></section>` : ''}
    </div>${P.modal}`;
  }
  const close = () => { P.modal = ''; draw(); };
  function form(kind) {
    const v = view(); if (!v) return; const { x, L } = v;
    const months = [...new Set([...L.openMonths.map(r => r.month), x.curM])].sort().reverse();
    P.modal = `<div class="scrim" data-pclose><div class="sheet" role="dialog" aria-modal="true" aria-label="${kind === 'pay' ? 'דיווח על תשלום' : 'דיווח על תקלה'}"><header><h2>${kind === 'pay' ? 'דיווח על תשלום' : 'דיווח על תקלה'}</h2><button class="x" data-pclose aria-label="סגירה">×</button></header>
     <form class="body stack" id="pForm" data-kind="${kind}" novalidate style="gap:14px">
      ${kind === 'pay' ? `<p class="muted" style="margin:0">הדיווח נשלח לבעל הדירה. התשלום ייכנס לחשבון אחרי שהוא יאשר.</p>
       <label class="f">כמה שילמת *<input class="inp ltr" name="amount" type="number" inputmode="decimal" min="1" step="any" required value="${L.openMonths[0] ? Math.round(L.openMonths.at(-1).balance) : ''}"></label>
       <label class="f">על איזה חודש<select class="inp" name="month">${months.map(m => `<option value="${m}">${esc(C.heM(m))}</option>`).join('')}</select></label>
       <label class="f">מתי שילמת *<input class="inp" name="paidAt" type="date" required value="${x.T}"></label>
       <label class="f">איך שילמת<select class="inp" name="method">${['העברה', 'צ׳ק', 'מזומן', 'אחר'].map(m => `<option>${m}</option>`).join('')}</select></label>
       <label class="f">אסמכתא או מספר צ׳ק<input class="inp ltr" name="reference"></label>`
      : `<label class="f">מה התקלה *<textarea class="inp" name="description" rows="3" required></textarea></label>
       <label class="row" style="gap:10px;align-items:center"><input type="checkbox" name="urgent" style="width:22px;height:22px"> זה דחוף</label>`}
      <label class="f">הערה<textarea class="inp" name="note" rows="2"></textarea></label>
      <div id="pMsg" role="status"></div>
      <button class="btn act big" type="submit">שליחה</button></form></div></div>`;
    draw(); setTimeout(() => { const i = $('#pForm .inp'); if (i) i.focus(); }, 30);
  }
  document.addEventListener('click', async e => {
    if (!document.body.classList.contains('is-tenant')) return;
    if (e.target.matches('[data-pclose]') || e.target.closest('button[data-pclose]')) return close();
    const b = e.target.closest('[data-p]'); if (!b) return;
    if (b.dataset.p === 'pay' || b.dataset.p === 'fix') return form(b.dataset.p);
    if (b.dataset.p === 'file') { const w = window.open('', '_blank'); const { data, error } = await SB.storage.from('files').createSignedUrl(b.dataset.f, 300); if (error || !data) { if (w) w.close(); return toast('לא הצלחתי לפתוח את הקובץ'); } if (w) w.location = data.signedUrl; else location.href = data.signedUrl; }
  });
  document.addEventListener('change', e => { if (e.target.id === 'pSel') { P.cur = e.target.value; draw(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && P.modal) close(); });
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'pForm') return; e.preventDefault();
    const f = e.target, kind = f.dataset.kind, v = view(), msg = t => { $('#pMsg').innerHTML = `<p class="note red">${esc(t)}</p>`; };
    let data;
    if (kind === 'pay') { const amount = +f.amount.value; if (!(amount > 0)) return msg('צריך לכתוב סכום.'); if (!f.paidAt.value) return msg('צריך לבחור תאריך.'); data = { amount, month: f.month.value, paidAt: f.paidAt.value, method: f.method.value, reference: f.reference.value.trim().slice(0, 80), note: f.note.value.trim().slice(0, 500) }; }
    else { const d = f.description.value.trim(); if (d.length < 3) return msg('צריך לכתוב מה התקלה.'); data = { description: d.slice(0, 500), urgent: f.urgent.checked, propertyId: v.t.propertyId || '', note: f.note.value.trim().slice(0, 500) }; }
    f.querySelector('[type=submit]').disabled = true;
    const { error } = await SB.from('requests').insert({ email: ME.email.toLowerCase(), tenant_id: P.cur, kind: kind === 'pay' ? 'payment' : 'repair', data });
    if (error) { f.querySelector('[type=submit]').disabled = false; return msg('השליחה נכשלה. נסה שוב בעוד רגע.'); }
    P.modal = ''; await load(); toast(kind === 'pay' ? 'הדיווח נשלח. בעל הדירה יאשר אותו בקרוב.' : 'התקלה נשלחה לבעל הדירה.');
  });
  SB.channel('me').on('postgres_changes', { event: '*', schema: 'public', table: 'portal' }, load).on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, load).subscribe();
  load();
})();
