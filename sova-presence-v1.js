/* SOVA58: anonymous, live and transient portal presence; no database writes or cookies. */
(function () {
  'use strict';
  if (window.__sovaPresenceV1 || window.top !== window.self || !window.WebSocket) return;
  window.__sovaPresenceV1 = true;
  const book = /^\/tayna-severa\/(?:index\.html)?$/.test(location.pathname) &&
    !!document.currentScript?.hasAttribute('data-sova-book-presence');
  const page = book ? 'tayna-severa.html' : location.pathname === '/' ? 'index.html' : location.pathname.split('/').pop();
  if (!/^[a-z0-9][a-z0-9_-]*\.html$/i.test(page) || ['404.html','sova-mail.html','mails.html'].includes(page) || /(?:admin|private|(?:-|_)test|(?:-|_)preview)/i.test(page)) return;
  if (!book && location.pathname !== '/' && location.pathname !== '/' + page) return;
  const key = "sb_publishable_kKhGd7WFa3vHM5uia5AE0Q_ZDN3XbXU";
  const endpoint = "wss://xksqvorezdcjaparkogk.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=" + encodeURIComponent(key);
  const topic = book ? 'realtime:sova58-tayna-severa-presence-v1' : 'realtime:sova58-portal-presence-v1';
  const makeClient = () => crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
  // Anonymous per-browser lease, shared across same-origin tabs. No cookie, account,
  // fingerprint, or permanent analytics identifier; replace after 15 min inactivity.
  // Leave the separate book readership and its tracking rules untouched.
  const browserKey = 'sova.portal.presence.browser.v2';
  const leaseMs = 15 * 60 * 1000;
  const exclusionKey = 'sova.portal.presence.exclude-this-browser.v1';
  let excluded = false;
  function readExcluded() {
    if (book) return false;
    try { return localStorage.getItem(exclusionKey) === 'yes'; } catch (_) { return excluded; }
  }
  function applyPrivateLink() {
    if (book) return false;
    const hash = location.hash;
    if (hash !== '#sova-exclude-this-browser' && hash !== '#sova-include-this-browser') return false;
    const before = excluded;
    excluded = hash === '#sova-exclude-this-browser';
    try {
      if (excluded) localStorage.setItem(exclusionKey, 'yes');
      else localStorage.removeItem(exclusionKey);
    } catch (_) {}
    // Drop the command from the address so normal sharing and navigation stay unchanged.
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (_) {}
    return before !== excluded;
  }
  excluded = readExcluded();
  applyPrivateLink();
  let client = makeClient();
  function renewBrowserIdentity() {
    if (book || excluded) return client;
    try {
      const now = Date.now();
      let record;
      try { record = JSON.parse(localStorage.getItem(browserKey) || 'null'); } catch (_) {}
      if (record && typeof record.id === 'string' && /^[a-f0-9-]{32,36}$/i.test(record.id) &&
          Number.isFinite(record.until) && record.until > now) client = record.id;
      else client = makeClient();
      localStorage.setItem(browserKey, JSON.stringify({id:client,until:now+leaseMs}));
    } catch (_) { /* browsers blocking local storage fall back to an in-memory key */ }
    return client;
  }
  // Send only a broad device class, never the user-agent or screen details.
  function deviceClass() {
    const ua = navigator.userAgent || '';
    if (/iPad|Tablet|PlayBook|Kindle|Silk|Nexus 7|Nexus 9|SM-T|SM-X/i.test(ua) ||
        (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ||
        (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
    if (navigator.userAgentData?.mobile || /iPhone|iPod|Android|Windows Phone|Mobile|BlackBerry|Opera Mini/i.test(ua)) return 'phone';
    return 'computer';
  }
  const device = deviceClass();
  let socket, timer, watchdog, beatTimer, retry = 0, seq = 0, joinRef, trackRef, lastBeat;
  let state = new Map(), pending = [], synced = false, tracking = false, stopped = false;
  let panel, allText, pageText, dot, devices, phoneText, computerText, tabletText, unknownText;
  let reader, cover, coverAnchor, bookView;
  function wantsTracking() { return book ? bookView === 'reader' : !excluded; }
  function ready() { return synced && (!wantsTracking() || (tracking && state.has(client))); }
  function syncBookView() {
    const nextView = !reader.hidden ? 'reader' : !cover.hidden ? 'cover' : null;
    if (nextView === bookView) return;
    bookView = nextView;
    disconnect();
    if (bookView === 'reader') reader.prepend(panel);
    else if (bookView === 'cover') coverAnchor.after(panel);
    else { panel.hidden = true; return; }
    panel.hidden = true;
    connect();
  }

  function mount() {
    const main = document.querySelector('main#appMain') || (page === 'creative-fantom456.html' ? document.querySelector('main.wrap') : null);
    if (book) {
      reader = document.getElementById('reader');
      cover = document.getElementById('oblozhka');
      coverAnchor = document.querySelector('#oblozhka .cover-cta');
      if (!reader || !cover || !coverAnchor) return;
    } else if (!main) return;
    if (document.getElementById('sova-online-v1')) return;
    const style = document.createElement('style');
    style.textContent = '#sova-online-v1{box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;width:fit-content;max-width:100%;margin:5px 0 12px;padding:7px 12px;border:1px solid rgba(111,153,132,.35);border-radius:8px;background:rgba(37,76,57,.15);color:inherit;font:500 12px/1.35 system-ui,sans-serif;letter-spacing:normal;grid-column:1/-1}#sova-online-v1[hidden]{display:none!important}#sova-online-v1 .sova-presence-label{display:inline-flex;align-items:center;gap:7px}#sova-online-v1 .sova-presence-dot{width:7px;height:7px;border-radius:50%;flex:none;background:#8b9b90}#sova-online-v1[data-live="yes"] .sova-presence-dot{background:#49bd83;box-shadow:0 0 5px #49bd8370}#sova-online-v1 .sova-presence-page{border-left:1px solid rgba(111,153,132,.45);padding-left:12px}#sova-online-v1 .sova-presence-page[hidden]{display:none!important}@media(max-width:480px){#sova-online-v1{gap:4px 10px;padding:6px 9px;margin-bottom:8px;font-size:11px}#sova-online-v1 .sova-presence-page{padding-left:9px}}';
    style.textContent += '#sova-online-v1 .sova-presence-devices{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 11px;border-left:1px solid rgba(111,153,132,.45);padding-left:12px}#sova-online-v1 .sova-presence-devices[hidden],#sova-online-v1 .sova-presence-devices [hidden]{display:none!important}#sova-online-v1 .sova-presence-devices span{white-space:nowrap}#sova-online-v1 .sova-presence-devices b{font-weight:700;font-variant-numeric:tabular-nums}@media(max-width:600px){#sova-online-v1 .sova-presence-devices{flex-basis:100%;border-left:0;padding-left:0;gap:4px 10px}}';
    if (book) style.textContent += '#oblozhka #sova-online-v1,#reader #sova-online-v1{justify-content:center;margin:10px auto 12px;max-width:100%;text-align:center;background:#152a34eb;color:#fff4db;border-color:#789389a6;text-shadow:none}#oblozhka #sova-online-v1{max-width:min(100%,26rem)}@media(max-width:600px){#sova-online-v1 .sova-presence-devices{justify-content:center}}.quiet #reader #sova-online-v1{display:none!important}@media print{#sova-online-v1{display:none!important}}';
    document.head.append(style);
    panel = document.createElement('div');
    panel.id = 'sova-online-v1';
    if (!book) panel.dataset.excluded = excluded ? 'yes' : 'no';
    panel.hidden = true;
    panel.title = book
      ? 'Считаются активные вкладки с открытым текстом сказки. Обложка не учитывается. Тип устройства определяется приблизительно. Без имён и cookies.'
      : 'Активные браузеры на портале. Все открытые страницы одного браузера считаются один раз. Временный анонимный номер хранится в браузере; без имён и cookies.';
    const label = document.createElement('span'); label.className = 'sova-presence-label';
    dot = document.createElement('i'); dot.className = 'sova-presence-dot'; dot.setAttribute('aria-hidden', 'true');
    allText = document.createElement('span');
    pageText = document.createElement('span'); pageText.className = 'sova-presence-page'; pageText.hidden = true;
    devices = document.createElement('span'); devices.className = 'sova-presence-devices'; devices.hidden = true;
    function deviceLabel(title) {
      const field = document.createElement('span');
      const value = document.createElement('b');
      field.append(document.createTextNode(title + ': '), value);
      devices.append(field);
      return value;
    }
    phoneText = deviceLabel('Телефон');
    computerText = deviceLabel('Компьютер');
    tabletText = deviceLabel('Планшет');
    unknownText = deviceLabel('Не определено');
    unknownText.parentElement.hidden = true;
    label.append(dot, allText); panel.append(label, pageText, devices);
    if (book) {
      const observer = new MutationObserver(syncBookView);
      observer.observe(reader, {attributes:true,attributeFilter:['hidden']});
      observer.observe(cover, {attributes:true,attributeFilter:['hidden']});
      syncBookView();
      return;
    }
    const anchor = main.querySelector(':scope > .site-search-v426') || main.querySelector(':scope > .portal-return');
    if (anchor) anchor.after(panel); else main.prepend(panel);
    connect();
  }
  function status() {
    if (!panel) return;
    panel.hidden = false;
    panel.dataset.live = 'no';
    allText.textContent = 'Онлайн: подключение…';
    pageText.hidden = true;
    devices.hidden = true;
  }
  function update() {
    if (!panel || !ready()) return;
    let total = 0, here = 0;
    const counts = {phone:0,computer:0,tablet:0,unknown:0};
    for (const metas of state.values()) {
      if (!metas.size) continue;
      const valid = Array.from(metas.values()).filter(m => typeof m.page === 'string' && /^[a-z0-9][a-z0-9_-]*\.html$/i.test(m.page));
      if (book && !valid.some(m => m.page === page)) continue;
      if (!valid.length) continue;
      total++;
      if (valid.some(m => m.page === page)) here++;
      // A presence key is counted once even when it has multiple connection refs.
      const known = (book ? valid.filter(m => m.page === page) : valid).map(m => m.device).filter(d => d === 'phone' || d === 'computer' || d === 'tablet');
      counts[known.at(-1) || 'unknown']++;
    }
    panel.hidden = false;
    panel.dataset.live = 'yes';
    allText.textContent = (book ? 'Сейчас читают: ' : 'Сейчас на портале: ') + total.toLocaleString('ru-RU');
    pageText.textContent = 'Эту страницу читают: ' + here.toLocaleString('ru-RU');
    pageText.hidden = book || page === 'index.html';
    phoneText.textContent = counts.phone.toLocaleString('ru-RU');
    computerText.textContent = counts.computer.toLocaleString('ru-RU');
    tabletText.textContent = counts.tablet.toLocaleString('ru-RU');
    unknownText.textContent = counts.unknown.toLocaleString('ru-RU');
    unknownText.parentElement.hidden = counts.unknown === 0;
    devices.hidden = false;
    retry = 0;
  }
  function add(entries) {
    for (const [id, value] of Object.entries(entries || {})) {
      if (!value || !Array.isArray(value.metas)) continue;
      const metas = state.get(id) || new Map();
      for (const m of value.metas) if (m && typeof m.phx_ref === 'string') metas.set(m.phx_ref, m);
      if (metas.size) state.set(id, metas);
    }
  }
  function diff(p) {
    add(p.joins);
    for (const [id, value] of Object.entries(p.leaves || {})) {
      const metas = state.get(id);
      if (!metas || !value || !Array.isArray(value.metas)) continue;
      for (const m of value.metas) if (m && typeof m.phx_ref === 'string') metas.delete(m.phx_ref);
      if (!metas.size) state.delete(id);
    }
  }
  function send(ws, event, payload, ref, dest = topic, jr = joinRef) {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({topic:dest,event,payload,ref,join_ref:jr}));
  }
  function next() { return String(++seq); }
  function clear() { clearTimeout(timer); clearTimeout(watchdog); clearInterval(beatTimer); timer = watchdog = beatTimer = null; }
  function eligible() { return !stopped && (!book || !!bookView) && document.visibilityState === 'visible' && navigator.onLine !== false; }
  function disconnect() {
    const ws = socket; socket = null; clear();
    state.clear(); pending = []; synced = tracking = false;
    if (ws && ws.readyState < WebSocket.CLOSING) { try { ws.close(); } catch (_) {} }
  }
  function fail(ws) {
    if (socket !== ws) return;
    disconnect();
    if (panel) { panel.hidden = false; panel.dataset.live = 'no'; allText.textContent = 'Онлайн: временно недоступно'; pageText.hidden = true; devices.hidden = true; }
    if (eligible()) timer = setTimeout(connect, Math.min(60000, 2000 * 2 ** Math.min(retry++, 5)) + Math.random()*1000);
  }
  function connect() {
    if (!panel || !eligible() || socket) return;
    renewBrowserIdentity();
    clearTimeout(timer); timer = null; status();
    let ws;
    try { ws = new WebSocket(endpoint); } catch (_) { allText.textContent = 'Онлайн: временно недоступно'; return; }
    socket = ws; state = new Map(); pending = []; synced = tracking = false; lastBeat = null;
    watchdog = setTimeout(() => fail(ws), 18000);
    ws.onopen = () => {
      if (socket !== ws) return;
      joinRef = next();
      send(ws, 'phx_join', {config:{broadcast:{ack:false,self:false},presence:{enabled:true,key:client},postgres_changes:[],private:false}}, joinRef);
      beatTimer = setInterval(() => {
        if (socket !== ws) return;
        const previous = client;
        renewBrowserIdentity();
        if (previous !== client) { disconnect(); connect(); return; }
        if (lastBeat) { fail(ws); return; }
        lastBeat = next(); send(ws, 'heartbeat', {}, lastBeat, 'phoenix', null);
      }, 20000);
    };
    ws.onmessage = e => {
      if (socket !== ws) return;
      let m; try { m = JSON.parse(e.data); } catch (_) { return; }
      if (!m || typeof m !== 'object') return;
      const p = m.payload || {};
      if (m.topic === 'phoenix' && m.event === 'phx_reply' && m.ref === lastBeat) { lastBeat = null; return; }
      if (m.topic !== topic) return;
      if (m.event === 'phx_error' || m.event === 'phx_close') { fail(ws); return; }
      if (m.event === 'phx_reply' && m.ref === joinRef) {
        if (p.status !== 'ok') { fail(ws); return; }
        if (wantsTracking()) {
          trackRef = next();
          send(ws, 'presence', {type:'presence',event:'track',payload:{page,device}}, trackRef);
        }
      } else if (m.event === 'phx_reply' && m.ref === trackRef) {
        if (p.status !== 'ok') { fail(ws); return; }
        tracking = true;
      } else if (m.event === 'presence_state') {
        state = new Map(); add(p); synced = true; pending.forEach(diff); pending = [];
      } else if (m.event === 'presence_diff') {
        if (synced) diff(p); else pending.push(p);
      }
      if (ready()) { clearTimeout(watchdog); update(); }
    };
    ws.onerror = () => fail(ws);
    ws.onclose = () => fail(ws);
  }
  // Resolve the rare case of two tabs starting at exactly the same instant.
  window.addEventListener('storage', e => {
    if (!book && e.key === exclusionKey) {
      const nextExcluded = readExcluded();
      if (nextExcluded !== excluded) {
        excluded = nextExcluded;
        if (panel) panel.dataset.excluded = excluded ? 'yes' : 'no';
        disconnect(); connect();
      }
      return;
    }
    if (book || excluded || e.key !== browserKey || !eligible()) return;
    let record;
    try { record = JSON.parse(e.newValue || 'null'); } catch (_) {}
    if (record && typeof record.id === 'string' && /^[a-f0-9-]{32,36}$/i.test(record.id) &&
        Number.isFinite(record.until) && record.until > Date.now() && record.id !== client) {
      disconnect(); client = record.id; connect();
    }
  });
  window.addEventListener('hashchange', () => {
    if (applyPrivateLink()) {
      if (panel) panel.dataset.excluded = excluded ? 'yes' : 'no';
      disconnect(); connect();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (eligible()) connect(); else { disconnect(); if (panel) panel.hidden = true; }
  });
  window.addEventListener('offline', () => { disconnect(); if (panel && (!book || bookView)) { panel.hidden = false; panel.dataset.live = 'no'; allText.textContent = 'Онлайн: нет связи'; pageText.hidden = true; devices.hidden = true; } });
  window.addEventListener('online', connect);
  window.addEventListener('pagehide', () => { stopped = true; disconnect(); });
  window.addEventListener('pageshow', () => { stopped = false; connect(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true}); else mount();
})();
