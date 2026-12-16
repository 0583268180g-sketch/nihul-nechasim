/* ניהול נכסים — כניסה, חיבור לשרת, וניתוב בין מנהל לדייר */
(() => {
  const CFG = window.SB_CFG;
  const SB = window.SB = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } });
  const DOMAIN = 'dayar.invalid';
  window.LOGIN_DOMAIN = DOMAIN;
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.escH = esc;
  const home = location.origin + location.pathname;

  /* ---------- speech (Chrome, Edge, Android) ---------- */
  window.makeSpeech = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null;
    const hs = { p: [], f: [], s: [] }; let rec = null, state = 'idle', stopping = null, why = 'stopped';
    const emit = (k, v) => hs[k].forEach(h => { try { h(v); } catch (e) {} });
    const set = (s, reason) => { state = s; emit('s', s === 'idle' ? { state: s, reason } : { state: s }); };
    return {
      onPartial: h => { hs.p.push(h); return () => {}; }, onFinal: h => { hs.f.push(h); return () => {}; }, onState: h => { hs.s.push(h); return () => {}; },
      active: () => state !== 'idle',
      start() {
        if (state !== 'idle') return Promise.resolve();
        return new Promise((res, rej) => {
          rec = new R(); rec.lang = 'he-IL'; rec.interimResults = true; rec.continuous = true; why = 'stopped'; let said = false;
          rec.onstart = () => { set('listening'); res(); };
          rec.onresult = e => { let part = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) { emit('f', { text: (said ? ' ' : '') + r[0].transcript.trim() }); said = true; emit('p', { text: '' }); } else part += r[0].transcript; } if (part) emit('p', { text: part.trim() }); };
          rec.onerror = e => { why = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'not_granted' : e.error === 'no-speech' || e.error === 'aborted' ? 'stopped' : 'upstream_error'; if (state === 'starting') rej({ code: why }); };
          rec.onend = () => { set('idle', why); if (stopping) { stopping(); stopping = null; } };
          set('starting');
          try { rec.start(); } catch (e) { set('idle', 'upstream_error'); rej({ code: 'upstream_error' }); }
        });
      },
      stop() { if (state === 'idle' || !rec) return Promise.resolve(); return new Promise(r => { stopping = r; set('finishing'); rec.stop(); }); },
    };
  };

  /* ---------- login screen ---------- */
  let tab = 'pw', busy = false;
  function showLogin(msg, kind) {
    document.body.className = 'is-login';
    $('#gate').hidden = false;
    $('#gate').innerHTML = `<div class="login">
     <section class="cover login-cover"><div class="kicker">כניסה לאזור האישי</div><h1 class="cover-h">ניהול נכסים.<em>כל הנתונים שלך, במקום אחד.</em></h1>
      <p class="cover-sub">דיירים רואים כאן את החשבון, את החוזה ואת התשלומים שלהם, ויכולים לדווח על תשלום או על תקלה.</p></section>
     <section class="card login-card">
      <div class="seg-tabs" role="tablist"><button class="chip" data-ltab="pw" aria-pressed="${tab === 'pw'}">שם משתמש וסיסמה</button><button class="chip" data-ltab="link" aria-pressed="${tab === 'link'}">קישור למייל</button></div>
      ${tab === 'pw' ? `<form id="fPw" class="stack" style="gap:14px" novalidate>
        <label class="f">שם משתמש או מייל<input class="inp ltr" name="u" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>
        <label class="f">סיסמה<input class="inp ltr" name="p" type="password" autocomplete="current-password" required></label>
        <button class="btn act big" type="submit" ${busy ? 'disabled' : ''}>כניסה</button>
        <p class="muted" style="margin:0;font-size:14px">את שם המשתמש והסיסמה מקבלים מבעל הדירה. שכחת? בקש ממנו סיסמה חדשה.</p></form>`
      : `<form id="fLink" class="stack" style="gap:14px" novalidate>
        <label class="f">המייל שלך<input class="inp ltr" name="e" type="email" autocomplete="email" required></label>
        <button class="btn act big" type="submit" ${busy ? 'disabled' : ''}>שלחו לי קישור כניסה</button>
        <p class="muted" style="margin:0;font-size:14px">נשלח קישור למייל. לוחצים עליו, ונכנסים בלי סיסמה. רק מייל שרשום אצל בעל הדירה יכול להיכנס.</p></form>`}
      <div id="lMsg" role="status">${msg ? `<p class="note ${kind === 'err' ? 'red' : ''}">${esc(msg)}</p>` : ''}</div>
     </section></div>`;
  }
  const say = (t, err) => { const m = $('#lMsg'); if (m) m.innerHTML = `<p class="note ${err ? 'red' : ''}">${esc(t)}</p>`; };
  document.addEventListener('click', e => { const b = e.target.closest('[data-ltab]'); if (b) { tab = b.dataset.ltab; showLogin(); } });
  document.addEventListener('submit', async e => {
    if (e.target.id === 'fPw') {
      e.preventDefault(); const f = e.target; let u = f.u.value.trim().toLowerCase(); const p = f.p.value;
      if (!u || !p) return say('צריך למלא שם משתמש וסיסמה.', 1);
      if (!u.includes('@')) u = u + '@' + DOMAIN;
      f.querySelector('button').disabled = true; say('נכנס…');
      const { error } = await SB.auth.signInWithPassword({ email: u, password: p });
      f.querySelector('button') && (f.querySelector('button').disabled = false);
      if (error) say(/invalid/i.test(error.message) ? 'שם המשתמש או הסיסמה לא נכונים.' : /confirm/i.test(error.message) ? 'המייל עוד לא אומת. פתח את המייל ולחץ על הקישור.' : 'הכניסה לא הצליחה. נסה שוב בעוד רגע.', 1);
    }
    if (e.target.id === 'fLink') {
      e.preventDefault(); const f = e.target; const em = f.e.value.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(em)) return say('כתובת המייל לא תקינה.', 1);
      f.querySelector('button').disabled = true; say('בודק…');
      const { data: ok, error: e1 } = await SB.rpc('can_login', { addr: em });
      if (e1) { f.querySelector('button').disabled = false; return say('אין חיבור לשרת כרגע. נסה שוב.', 1); }
      if (!ok) { f.querySelector('button').disabled = false; return say('המייל הזה לא רשום במערכת. בקש מבעל הדירה לרשום אותו, או היכנס עם שם משתמש וסיסמה.', 1); }
      const { error } = await SB.auth.signInWithOtp({ email: em, options: { shouldCreateUser: true, emailRedirectTo: home } });
      f.querySelector('button').disabled = false;
      if (error) say(/rate|limit|seconds/i.test(error.message) ? 'נשלחו יותר מדי קישורים. נסה שוב בעוד כמה דקות.' : 'לא הצלחנו לשלוח מייל כרגע. אפשר להיכנס עם שם משתמש וסיסמה.', 1);
      else say('שלחנו קישור כניסה למייל ' + em + '. פתח את המייל ולחץ על הקישור. אם לא הגיע, בדוק בתיקיית הספאם.');
    }
  });

  /* ---------- after login ---------- */
  let entered = false;
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?v=' + (window.APP_V || 1); s.onload = res; s.onerror = rej; document.body.appendChild(s); });
  async function enter(session) {
    if (entered) return; entered = true;
    $('#gate').innerHTML = '<div class="stack" style="max-width:640px;margin:60px auto;padding:16px"><div class="sk"></div><div class="sk"></div></div>';
    const { data: admin, error } = await SB.rpc('is_admin');
    if (error) { entered = false; return showLogin('אין חיבור לשרת כרגע. רענן את הדף.', 'err'); }
    window.ME = { email: session.user.email, id: session.user.id, admin: admin === true, username: (session.user.email || '').endsWith('@' + DOMAIN) ? session.user.email.split('@')[0] : '' };
    if (admin) { document.body.className = 'is-admin'; $('#gate').hidden = true; $('#gate').innerHTML = ''; await load('app.js'); return; }
    const { data: rows } = await SB.from('portal').select('email').limit(1);
    if (!rows || !rows.length) { document.body.className = 'is-login'; $('#gate').innerHTML = `<section class="card" style="max-width:560px;margin:60px auto;text-align:center;display:grid;gap:14px"><h2>החשבון עוד לא משויך לדירה</h2><p class="muted" style="margin:0">נכנסת עם <span class="ltr">${esc(session.user.email)}</span>, אבל הכתובת הזו לא רשומה אצל בעל הדירה. בקש ממנו לרשום אותה בכרטיס הדייר שלך.</p><div><button class="btn" onclick="logout()">יציאה</button></div></section>`; return; }
    document.body.className = 'is-tenant'; $('#gate').hidden = true; $('#gate').innerHTML = ''; await load('portal.js');
  }
  window.logout = async () => { await SB.auth.signOut(); location.replace(home); };

  SB.auth.onAuthStateChange((ev, session) => {
    if (ev === 'SIGNED_IN' && session) enter(session);
    if (ev === 'SIGNED_OUT' && entered) location.replace(home);
  });
  (async () => {
    const hashErr = new URLSearchParams(location.hash.slice(1)).get('error_description');
    const { data } = await SB.auth.getSession();
    if (data.session) { if (/access_token|type=/.test(location.hash)) history.replaceState(null, '', home); enter(data.session); }
    else showLogin(hashErr ? 'הקישור פג או כבר נוצל. בקש קישור חדש.' : '', hashErr ? 'err' : '');
  })();
})();
