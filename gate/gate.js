/* Opening this page opens the gate. See app/gate_listener.py for the other half.

   When it opens the gate by itself:
     #SECRET         the link, opened
     ?go             the home screen button, tapped (the secret is remembered on the phone)
     coming back     the home screen button, tapped while the app was still in the background:
                     phones show it again without loading it. Unlocking the phone with the app
                     in front looks just the same, so this one counts down 2 seconds first.
   When it waits for a tap:
     #SECRET.setup   the setup link, so putting it on a phone doesn't open the gate
     in the browser, not the installed app: a reload, Back, or a tab brought back
   By itself it never sends within 30 seconds of the last one: a second press shuts the gate.
   The part after # is never sent to the web site. */
(() => {
  const PLACES = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
  const LABEL = { idle: 'Open gate', soon: 'Tap to stop', working: 'Opening', opened: 'Open', already: 'Open', unsure: 'Check gate', failed: 'Try again', locked: 'Locked' };
  const $ = id => document.getElementById(id), body = document.body;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const store = (box, k, v) => { try { return v === undefined ? box().getItem(k) : box().setItem(k, v); } catch (e) { return null; } };
  const local = () => localStorage, session = () => sessionStorage;

  // ------------------------------------------------ the secret, and why we were opened
  const link = /^#([A-Za-z0-9]{30})(\.setup)?$/.exec(location.hash);
  const icon = new URLSearchParams(location.search).has('go');
  const secret = link ? link[1] : store(local, 'gate-secret');
  const how = (performance.getEntriesByType('navigation')[0] || {}).type;
  const again = how === 'reload' || how === 'back_forward' || document.wasDiscarded === true
    || (apple && !installed && store(session, 'gate-used') === '1');
  const auto = !!secret && !again && (icon || !!(link && !link[2]));
  const back = !!secret && installed && !auto && !(link && link[2]);      // the phone brought the app back
  if (link) store(local, 'gate-secret', link[1]);
  // Take the secret out of the address bar. An iPhone's home screen button is a copy
  // of the address, with nothing remembered, so there it has to stay.
  if (apple) { if (link && link[2]) history.replaceState(null, '', location.pathname + '#' + secret); }
  else if (link || icon) history.replaceState(null, '', location.pathname);

  // ------------------------------------------------ mailboxes and encryption, made from the secret
  let box = null;
  async function makeBox() {
    if (box) return box;
    const base = await crypto.subtle.importKey('raw', enc.encode(secret), 'HKDF', false, ['deriveBits']);
    const derive = info => crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('gate-button v1'), info: enc.encode(info) }, base, 256);
    const name = async way => 'g' + [...new Uint8Array(await derive(way)).slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join('');
    const key = await crypto.subtle.importKey('raw', await derive('key'), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return box = { key, home: await name('to-home'), phone: await name('to-phone') };
  }
  async function lock(data) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode('to-home') }, box.key, enc.encode(JSON.stringify(data))));
    return btoa(String.fromCharCode(...iv, ...ct)).replace(/\+/g, '-').replace(/\//g, '_');
  }
  async function unlock(text) {
    try {
      const raw = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12), additionalData: enc.encode('to-phone') }, box.key, raw.slice(12))));
    } catch (e) { return null; }
  }

  // ------------------------------------------------ just enough MQTT: connect, listen to one mailbox, post to another
  function connect(place, mailbox, ready, got) {
    const ws = new WebSocket(place, 'mqtt');
    ws.binaryType = 'arraybuffer';
    let held = new Uint8Array(0);
    const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const packet = (type, bytes) => {
      const size = []; let n = bytes.length;
      do { size.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n);
      if (ws.readyState !== 1) throw new Error('not connected');
      ws.send(new Uint8Array([type, ...size, ...bytes]));
    };
    const me = { post: (to, text) => packet(0x30, [...str(to), ...enc.encode(text)]), close: () => ws.close() };
    ws.onopen = () => packet(0x10, [...str('MQTT'), 4, 2, 0, 240, ...str('g' + crypto.randomUUID().replace(/-/g, '').slice(0, 20))]);
    ws.onmessage = e => {
      const more = new Uint8Array(e.data), all = new Uint8Array(held.length + more.length);
      all.set(held); all.set(more, held.length); held = all;
      for (;;) {
        let size = 0, at = 1, shift = 0, whole = false;
        while (at < held.length && at < 5) { const b = held[at++]; size += (b & 127) << shift; shift += 7; if (b < 128) { whole = true; break; } }
        if (!whole || held.length < at + size) return;
        const type = held[0] >> 4, part = held.slice(at, at + size);
        held = held.slice(at + size);
        if (type === 2 && part[1] === 0) packet(0x82, [0, 1, ...str(mailbox), 0]);
        else if (type === 9 && part[2] < 128) ready(me);
        else if (type === 3) got(me, dec.decode(part.slice(2 + (part[0] << 8 | part[1]))));
      }
    };
    return me;
  }

  // ------------------------------------------------ what the page shows
  let resetTimer = 0;
  function show(state, text) {
    clearTimeout(resetTimer);
    body.dataset.state = state;
    $('label').textContent = LABEL[state];
    $('say').textContent = text || '';
    // "unsure" stays locked as long as home holds off, so nobody pulses a moving gate
    $('go').disabled = state === 'working' || state === 'unsure' || state === 'locked';
    if (state === 'opened' || state === 'already') resetTimer = setTimeout(() => show('idle'), 15000);
    if (state === 'unsure') resetTimer = setTimeout(() => show('idle', text), 21000);
  }

  // ------------------------------------------------ one opening: hello, ticket, open, watch
  let busy = false;
  async function openGate() {
    if (busy) return;
    busy = true;
    store(session, 'gate-used', '1');
    show('working', 'Calling home');
    const id = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(12)))).replace(/\+/g, '-').replace(/\//g, '_');
    let lines = [], asked = false, timer = 0, over = false;

    const end = (state, text) => {
      if (over) return;
      if (asked && state === 'failed') store(local, 'gate-told', '0');
      over = true; busy = false;
      clearTimeout(timer);
      lines.forEach(l => l.close());
      show(state, text);
    };
    // Before "open" goes out nothing can have moved; after it, only the gate itself can say.
    const patience = ms => {
      clearTimeout(timer);
      timer = setTimeout(() => asked ? end('unsure', 'Lost touch with home. Check the gate before you press again.')
        : end('failed', 'No answer from home. The gate was not touched.'), ms);
    };

    patience(12000);
    try {
      const b = await makeBox();
      const hello = await lock({ t: 'hello', id });
      if (over) return;
      const got = async (line, text) => {
        const m = await unlock(text);
        if (!m || over) return;
        if (m.t === 'ready' && m.id === id && !asked) {
          asked = true; store(local, 'gate-told', String(Date.now()));      // whichever service answers first carries the one "open"
          patience(15000);
          try { line.post(b.home, await lock({ t: 'open', id, ticket: m.ticket })); }
          catch (x) { end('unsure', "Couldn't tell if that got through. Check the gate before you press again."); }
        } else if (m.t === 'state' && Array.isArray(m.ids) && m.ids.includes(id)) {
          if (m.state === 'working') { show('working', m.text); patience(120000); }
          else if (LABEL[m.state]) end(m.state, m.text);
        }
      };
      for (const place of PLACES) lines.push(connect(place, b.phone, line => line.post(b.home, hello), got));
    } catch (e) { end('failed', "This phone couldn't call home. The gate was not touched."); }
  }

  // ------------------------------------------------ opening by itself
  const justTold = () => Math.abs(Date.now() - (Number(store(local, 'gate-told')) || 0)) < 30000;
  const openItself = () => justTold() ? show('already', 'It was only just opened, so nothing was sent.') : openGate();
  let soon = 0;
  const stopSoon = text => { clearInterval(soon); soon = 0; show('idle', text); };
  function cameBack() {
    if (busy || soon) return;
    if (justTold()) return openItself();
    let left = 2;
    show('soon', 'Opening the gate in ' + left);
    soon = setInterval(() => {
      if (--left) return void ($('say').textContent = 'Opening the gate in ' + left);
      clearInterval(soon); soon = 0;
      openItself();
    }, 1000);
  }

  $('go').addEventListener('click', () => {
    if (navigator.vibrate) navigator.vibrate(30);
    if (soon) stopSoon('Stopped. The gate was not touched.'); else openGate();
  });

  if (!secret) return show('locked', 'Open your own gate link on this phone first.');
  show('idle');
  if (auto) openItself();
  else if (back && document.visibilityState === 'visible') cameBack();
  if (installed) document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') cameBack();
    else if (soon) stopSoon();
  });
  // The link opened again in a tab that already has this page: the browser doesn't reload for that.
  addEventListener('hashchange', () => {
    if (location.hash !== '#' + secret) return location.hash ? location.reload() : undefined;
    if (!apple) history.replaceState(null, '', location.pathname);
    openGate();
  });

  // ------------------------------------------------ putting it on the phone
  if (installed) return;
  if (apple) {
    $('hint').textContent = 'To keep it as a button: tap Share, then Add to Home Screen.';
    $('hint').hidden = false;
    return;
  }
  $('hint').textContent = 'To keep it as a button: open the browser menu, then Add to Home screen or Install.';
  $('hint').hidden = false;
  let offer = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; $('install').hidden = false; $('hint').hidden = true; });
  addEventListener('appinstalled', () => { $('install').hidden = true; $('hint').hidden = true; });
  $('install').addEventListener('click', async () => {
    if (!offer) return;
    offer.prompt(); await offer.userChoice; offer = null; $('install').hidden = true;
  });
  // Added here, not in the page, because an iPhone would use its start address and lose the secret.
  const m = document.createElement('link');
  m.rel = 'manifest'; m.href = 'app.webmanifest';
  document.head.append(m);
})();
