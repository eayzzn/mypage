/* Bettery web kit core: symbol sprite, language, one animation loop, the battery glyph and the
   shared demo state. Glyph rebuilt from BatteryIconRenderer (tray), DynamicBatteryIconView (hero),
   AppDelegate.startAnimation (plug-in sweep) and ChargingAnimationClock (shared phase). Dark only.
   Needs window.BKLogic (logic.js) loaded first. */
(function () {
  'use strict';

  const L = window.BKLogic;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- SF Symbol look-alikes, drawn on a 24 grid ---------- */
  function gearPath() {
    const pts = [], N = 8, ro = 10.2, rr = 7.9;
    for (let i = 0; i < N; i++) {
      const c = i * 360 / N - 90;
      for (const [a, r] of [[-14, rr], [-8, ro], [8, ro], [14, rr]]) {
        const rad = (c + a) * Math.PI / 180;
        pts.push([12 + r * Math.cos(rad), 12 + r * Math.sin(rad)]);
      }
    }
    const h = 3.6;
    return 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z' +
      `M${12 + h} 12A${h} ${h} 0 1 0 ${12 - h} 12A${h} ${h} 0 1 0 ${12 + h} 12Z`;
  }
  // battery.N percent: outline + tip from batt100, fill width by level
  const batt = w => '<rect x="2.3" y="7" width="17.2" height="10" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/>' +
    `<rect x="4.4" y="9.1" width="${w}" height="5.8" rx="1.3" fill="currentColor"/>` +
    '<path fill="currentColor" d="M20.7 10.1h.4a1 1 0 0 1 1 1v1.8a1 1 0 0 1-1 1h-.4z"/>';
  // gauge.with.dots.needle: hub below centre, dots on the upper arc except where the needle points
  function gauge(needleDeg) {
    const hx = 12, hy = 13.6, at = (r, d) => [hx + r * Math.cos(d * Math.PI / 180), hy + r * Math.sin(d * Math.PI / 180)].map(n => n.toFixed(2));
    const dots = [-180, -135, -90, -45, 0].filter(d => Math.abs(d - needleDeg) > 30)
      .map(d => { const [x, y] = at(6.2, d); return `<circle cx="${x}" cy="${y}" r="1.05"/>`; }).join('');
    const [nx, ny] = at(6.6, needleDeg);
    return '<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
      `<g fill="currentColor">${dots}<circle cx="${hx}" cy="${hy}" r="2"/></g>` +
      `<path d="M${hx} ${hy}L${nx} ${ny}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
  }
  // slider.horizontal.3: three tracks, each broken around an open knob
  function sliders() {
    return '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
      [[6, 15.5], [12, 8], [18, 13]].map(([y, k]) =>
        `<path d="M3.2 ${y}H${k - 3.3}M${k + 3.3} ${y}H20.8"/><circle cx="${k}" cy="${y}" r="2.3"/>`).join('') + '</g>';
  }
  const SYMBOLS = {
    gear: `<path d="${gearPath()}" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill-rule="evenodd"/>`,
    power: '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v8.2"/><path d="M7.1 6.2a7.6 7.6 0 1 0 9.8 0"/></g>',
    xmark: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    minus: '<path d="M4.5 12h15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    plus: '<path d="M12 4.5v15M4.5 12h15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    check: '<path d="M5 12.6l4.4 4.5L19 7.3" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
    bolt: '<path fill="currentColor" d="M13.6 2.2 5.4 13.1c-.3.4 0 .9.5.9h5.2l-1.6 7.4c-.1.6.6.9 1 .4l8.2-10.9c.3-.4 0-.9-.5-.9h-5.2l1.6-7.4c.1-.6-.6-.9-1-.4z"/>',
    leaf: '<path fill="currentColor" d="M20.9 3.3c-.3-.2-.7-.2-1.1-.2C10.7 3.6 4.7 7.5 4.7 13.7c0 1.6.4 3.1 1.2 4.3-.8.9-1.5 1.9-2 2.9a.9.9 0 0 0 1.6.8c.4-.8 1-1.6 1.6-2.4 1.2 1 2.8 1.5 4.6 1.5 6.3 0 9.3-5.6 9.6-16.6 0-.4-.1-.7-.4-.9zM8.4 17.1c2-2.6 4.6-4.8 7.6-6.4.4-.2.6-.7.4-1.2-.2-.4-.8-.6-1.2-.4-3.2 1.7-6 4-8.1 6.8-.3-.7-.5-1.4-.5-2.2 0-1.1.3-2.2.8-3.1"/>',
    warn: '<path fill="currentColor" fill-rule="evenodd" d="M10.3 3.6a2 2 0 0 1 3.4 0l8.3 14.4a2 2 0 0 1-1.7 3H3.7a2 2 0 0 1-1.7-3zM12 8.2a1.05 1.05 0 0 0-1.05 1.1l.27 5.3a.78.78 0 0 0 1.56 0l.27-5.3A1.05 1.05 0 0 0 12 8.2zm0 8.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>',
    plug: '<g fill="currentColor"><rect x="8.3" y="2.2" width="2" height="5.6" rx="1"/><rect x="13.7" y="2.2" width="2" height="5.6" rx="1"/>' +
      '<path d="M6.6 7h10.8a1 1 0 0 1 1 1v2.6a6.4 6.4 0 0 1-4.7 6.17v4.13a1.1 1.1 0 0 1-1.1 1.1h-1.2a1.1 1.1 0 0 1-1.1-1.1v-4.13A6.4 6.4 0 0 1 5.6 10.6V8a1 1 0 0 1 1-1z"/></g>',
    clock: '<path fill="currentColor" fill-rule="evenodd" d="M12 2.4a9.6 9.6 0 1 1 0 19.2 9.6 9.6 0 0 1 0-19.2zM11.05 6.4v6.3c0 .52.43.95.95.95h4.6a.95.95 0 0 0 0-1.9h-3.65V6.4a.95.95 0 0 0-1.9 0z"/>',
    heart: '<path fill="currentColor" d="M12 20.7c-.3 0-.6-.1-.8-.3C7.3 17.6 2.8 14 2.8 9.5 2.8 6.6 5 4.3 7.9 4.3c1.7 0 3.2.8 4.1 2.2.9-1.4 2.4-2.2 4.1-2.2 2.9 0 5.1 2.3 5.1 5.2 0 4.5-4.5 8.1-8.4 10.9-.2.2-.5.3-.8.3z"/>',
    cycle: '<g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4.9 12.2a7.1 7.1 0 0 1 12.2-5"/><path d="M19.1 11.8a7.1 7.1 0 0 1-12.2 5"/></g><path fill="currentColor" stroke="currentColor" stroke-width=".9" stroke-linejoin="round" d="M19.5 3.6v5.6h-5.6z"/><path fill="currentColor" stroke="currentColor" stroke-width=".9" stroke-linejoin="round" d="M4.5 20.4v-5.6h5.6z"/>',
    thermo: '<path d="M9.7 13.4V5.1a2.3 2.3 0 0 1 4.6 0v8.3a4.3 4.3 0 1 1-4.6 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="16.9" r="2.1" fill="currentColor"/><path d="M12 9.6v7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    batt25: batt(3.4),
    batt75: batt(9.75),
    batt100: batt(13),
    gauge50: gauge(-90),
    gauge100: gauge(0),
    globe: '<g fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.4 9h17.2M3.4 15h17.2"/></g>',
    loginarrow: '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.1" stroke-width="1.8"/><path d="M7.4 12H16M12.6 8.4l3.7 3.6-3.7 3.6" stroke-width="2"/></g>',
    pin: '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 3h5.6a.9.9 0 0 1 0 1.8h-.5v4.6l3 2.9v1.6H6.7v-1.6l3-2.9V4.8h-.5a.9.9 0 0 1 0-1.8z"/><path d="M12 13.9v7.3"/></g>',
    halfcircle: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18z"/>',
    sliders: sliders(),
    info: '<circle cx="12" cy="12" r="9.1" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="7.9" r="1.25" fill="currentColor"/><path d="M12 11.1v6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    bell: '<path fill="currentColor" d="M12 2.6c-.75 0-1.3.55-1.3 1.25v.55C7.9 5.05 6.2 7.5 6.2 10.4v4.1l-1.6 2.1c-.45.6-.03 1.4.72 1.4h13.36c.75 0 1.17-.8.72-1.4l-1.6-2.1v-4.1c0-2.9-1.7-5.35-4.5-6v-.55c0-.7-.55-1.25-1.3-1.25zM9.6 19.2a2.4 2.4 0 0 0 4.8 0z"/>',
    lock: '<path d="M8 10.6V7.7a4 4 0 0 1 8 0v2.9" fill="none" stroke="currentColor" stroke-width="2.1"/><rect x="5.5" y="10" width="13" height="11" rx="2.3" fill="currentColor"/>',
    menubar: '<rect x="2.6" y="4.6" width="18.8" height="14.8" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path fill="currentColor" d="M2.6 8.9V7.4a2.8 2.8 0 0 1 2.8-2.8h13.2a2.8 2.8 0 0 1 2.8 2.8v1.5z"/>',
    checkcircle: '<circle cx="12" cy="12" r="10" fill="currentColor" mask="url(#bk-mask-checkcircle)"/>',
    sparkles: '<path fill="currentColor" d="M10 3.5l1.6 4.4 4.4 1.6-4.4 1.6L10 15.5l-1.6-4.4L4 9.5l4.4-1.6zM17.5 13l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/>',
    dock: '<rect x="2.6" y="4" width="18.8" height="16" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="5.6" y="15" width="12.8" height="2.6" rx="1.3" fill="currentColor"/>',
    layers: '<path fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" d="M12 3.4l7.8 4.2-7.8 4.2-7.8-4.2z"/><path d="M4.2 12l7.8 4.2 7.8-4.2M4.2 16.2l7.8 4.2 7.8-4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    chevrons: '<path d="M8 9.2l4-3.8 4 3.8M8 14.8l4 3.8 4-3.8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    // the neighbours of Bettery's icon in the page's menu bar: wifi and switch.2 (Control Centre)
    wifi: '<g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M3 9.7a12.8 12.8 0 0 1 18 0"/><path d="M6.3 13.2a8.1 8.1 0 0 1 11.4 0"/><path d="M9.5 16.6a3.6 3.6 0 0 1 5 0"/></g><circle cx="12" cy="19.5" r="1.35" fill="currentColor"/>',
    controls: '<rect x="2.6" y="4.2" width="18.8" height="7" rx="3.5" fill="currentColor"/><circle cx="17.9" cy="7.7" r="2.1" fill="#000" fill-opacity=".55"/>' +
      '<rect x="3.45" y="13.65" width="17.1" height="5.3" rx="2.65" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="6.1" cy="16.3" r="1.5" fill="currentColor"/>',
  };
  // masks used by symbols (knocked-out check in checkmark.circle.fill)
  const MASKS = '<mask id="bk-mask-checkcircle" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">' +
    '<rect width="24" height="24" fill="#fff"/><path d="M7.4 12.4l3.1 3.1 6.1-6.3" fill="none" stroke="#000" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></mask>';
  function injectSprite() {
    if (document.getElementById('bk-sprite')) return;
    const s = document.createElementNS(SVGNS, 'svg');
    s.id = 'bk-sprite'; s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    s.innerHTML = '<defs>' + MASKS + Object.entries(SYMBOLS).map(([k, v]) => `<symbol id="bk-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('') + '</defs>';
    document.body.prepend(s);
  }
  const icon = id => `<svg class="bk-i" viewBox="0 0 24 24" aria-hidden="true" shape-rendering="geometricPrecision"><use href="#bk-${id}"/></svg>`;

  /* ---------- language: German browsers get DE, everyone else EN ---------- */
  function detectLang() {
    try { const s = localStorage.getItem('bettery-lang'); if (s === 'de' || s === 'en') return s; } catch (e) { }
    const l = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
    return l.startsWith('de') ? 'de' : 'en';
  }
  let DICT = { de: {}, en: {} };
  const BK = { icon, reduced, lang: detectLang() };
  BK.t = k => { const d = DICT[BK.lang]; return d && d[k] !== undefined ? d[k] : k; };
  BK.app = k => L.t(k, BK.lang);
  BK.setLang = function (l, remember) {
    BK.lang = l;
    document.documentElement.lang = l;
    if (remember) { try { localStorage.setItem('bettery-lang', l); } catch (e) { } }
    const d = DICT[l] || {};
    document.querySelectorAll('[data-i18n]').forEach(el => { const v = d[el.dataset.i18n]; if (v !== undefined) el.innerHTML = v; });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { const v = d[el.dataset.i18nAria]; if (v !== undefined) el.setAttribute('aria-label', v); });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    if (d._title) document.title = d._title;
    if (d._desc) { const m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute('content', d._desc); }
    document.dispatchEvent(new CustomEvent('bk-lang', { detail: l }));
  };

  /* ---------- shared demo state ---------- */
  BK.store = (function () {
    const s = L.initialState(Math.random);
    const subs = new Set();
    return {
      get: () => Object.assign({}, s),
      set(patch) {
        const next = Object.assign({}, s, patch);
        if ('limit' in patch && !('level' in patch)) Object.assign(next, L.withLimit(s, next.limit));
        if ('level' in patch || 'limit' in patch) Object.assign(next, L.derive(next));
        const changed = Object.keys(next).filter(k => next[k] !== s[k]);
        if (!changed.length) return;
        for (const k of changed) s[k] = next[k];
        for (const fn of [...subs]) fn(Object.assign({}, s), changed);
      },
      subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    };
  })();
  BK.scenario = name => BK.store.set(L.scenario(name, BK.store.get()));
  BK.currentScenario = () => L.scenarioOf(BK.store.get());

  /* ---------- one animation loop for everything that moves ---------- */
  // Only glyphs that are on screen and animating tick; the loop stops when none is left.
  const movers = new Set();
  let raf = 0;
  function frame(now) {
    raf = 0;
    let live = false;
    for (const m of movers) {
      if (!m.alive()) { m.dispose(); continue; }
      if (m.live && m.active()) { m.draw(now); if (m.live) live = true; }
    }
    if (live) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  // Reduced motion changes what moves, the language changes the aria-labels.
  function refreshAll() { const now = performance.now(); for (const m of movers) m.refresh(now); }
  reduced.addEventListener('change', refreshAll);
  document.addEventListener('bk-lang', refreshAll);
  // On screen and rendered: a glyph in a hidden pane or scrolled away does not tick.
  const io = window.IntersectionObserver ? new IntersectionObserver(es => {
    const now = performance.now();
    for (const e of es) {
      const m = e.target.bkGlyph;
      if (!m) continue;
      m.inView = e.isIntersecting;
      if (m.inView) m.refresh(now);
    }
  }) : null;
  // Writes an attribute only when its value changed.
  function put(el, k, v) {
    const c = el.bkc || (el.bkc = {});
    if (c[k] !== v) { c[k] = v; el.setAttribute(k, v); }
  }
  // ChargingAnimationClock: one shared phase, so every glyph on the page shows the same frame.
  const CLOCK0 = performance.now();
  const secs = now => (now - CLOCK0) / 1000;
  const phase = (now, period) => (secs(now) % period) / period;
  // ChargingAnimationStyle.fillFactor
  const fillFactor = (anim, p) => anim === 'bounce' ? (1 - Math.cos(p * Math.PI * 2)) / 2 : anim === 'refill' ? p : 0;

  /* ---------- glyph ---------- */
  // Colours from BatteryIconRenderer / DynamicBatteryIconView (dark appearance).
  const G = {
    green: '#33c759',        // 0.20 / 0.78 / 0.35
    yellow: '#ffcc00',       // 1.0 / 0.8 / 0.0
    red: '#ff453a',          // systemRed, dark
    fill: '#e6e6e6',         // 0.9 grey
    track: '#9e9e9e',        // white 0.62
    tip: 'rgba(255,255,255,.55)',
  };
  const BODY_W = 26;
  // Tray: BatteryIconRenderer (tip 27.5/9, 1.75×4, r 1.1). Hero: DynamicBatteryIconView (tip 26.75/8.5, 1.75×5, r .95).
  // The viewBox is widened on the left so the battery body, not body + tip, sits in the middle.
  const TIPS = { tray: { x: 27.5, y: 9, w: 1.75, h: 4, r: 1.1 }, hero: { x: 26.75, y: 8.5, w: 1.75, h: 5, r: 0.95 } };
  const tipD = ({ x, y, w, h, r }) => `M${x} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x}Z`;
  // Both variants follow the menu bar settings, like DynamicBatteryIconView does.
  const fromState = s => ({ level: s.level, charging: s.source === 'charging', low: s.mode === 'lowPower', style: s.iconStyle, anim: s.chargeAnim });
  let gid = 0;

  function Glyph(host, opts) {
    const o = this.o = Object.assign({
      level: 76, charging: false, low: false, style: 'level', anim: 'bounce',
      number: true, variant: 'tray', crop: false, follow: false, still: false,
    }, opts);
    const tray = o.variant !== 'hero';
    if (o.follow) Object.assign(o, fromState(BK.store.get()));
    const n = ++gid, tip = TIPS[tray ? 'tray' : 'hero'], half = tip.x + tip.w - 13.5;
    const vb = o.crop ? `${13.5 - half} 4.5 ${half * 2} 13` : `${13.5 - half} 0 ${half * 2} 22`;
    host.innerHTML = `<svg class="bk-glyph" viewBox="${vb}" shape-rendering="geometricPrecision" role="img">
      <defs><clipPath id="bkc${n}"><rect x=".5" y="4.5" width="26" height="13" rx="4"/></clipPath>
      <linearGradient id="bks${n}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset=".65" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
      <path class="tip" d="${tipD(tip)}" fill="${G.tip}"/>
      <rect class="trk" x=".5" y="4.5" width="26" height="13" rx="4"/>
      <g clip-path="url(#bkc${n})"><rect class="fa" x=".5" y="4.5" height="13" width="0"/><rect class="fb" x=".5" y="4.5" height="13" width="0"/>
      <svg class="shc" x=".5" y="4.5" height="13" width="0" overflow="hidden"><rect class="sh" y="0" height="13" width="0" fill="url(#bks${n})"/></svg></g>
      <text class="num" x="13.5" y="14.85" text-anchor="middle"></text></svg>`;
    const q = s => host.querySelector(s);
    this.svg = q('svg'); this.trk = q('.trk'); this.fa = q('.fa'); this.fb = q('.fb'); this.shc = q('.shc'); this.sh = q('.sh'); this.num = q('.num');
    this.tray = tray; this.sweep = null; this.seen = false;
    // inView: reported by the observer; live: the last frame was animated
    this.inView = !io; this.live = false; this.text = null; this.shown = null;
    if (o.follow) this.unsub = BK.store.subscribe(s => this.set(fromState(s)));
    movers.add(this);
    this.svg.bkGlyph = this;
    if (io) io.observe(this.svg);
    this.refresh(performance.now());
  }
  // Removed once it was in the page and has left it; a glyph built off-page keeps working.
  Glyph.prototype.alive = function () {
    if (this.svg.isConnected) this.seen = true;
    return !this.seen || this.svg.isConnected;
  };
  Glyph.prototype.dispose = function () {
    movers.delete(this);
    if (io) io.unobserve(this.svg);
    if (this.unsub) this.unsub();
  };
  // paused: the caller knows the glyph is not rendered (e.g. a closed popup).
  Glyph.prototype.active = function () { return this.inView && !this.o.paused; };
  // Draws now, also off screen, so the glyph is right the moment it shows; ticks only while active.
  Glyph.prototype.refresh = function (now) {
    this.draw(now);
    if (this.live && this.active()) kick();
  };
  Glyph.prototype.set = function (p) {
    const o = this.o, was = o.charging;
    let changed = false;
    for (const k in p) if (o[k] !== p[k]) { o[k] = p[k]; changed = true; }
    if (!changed) return;
    // Plug in / unplug: colour sweep across the fill, tray only, not in Low Power Mode (AppDelegate.startAnimation).
    if (this.tray && o.charging !== was && !o.low && !o.still && !reduced.matches && this.active()) this.sweep = { t0: performance.now(), on: o.charging };
    this.refresh(performance.now());
  };
  // Low Power beats critical, critical beats charging.
  Glyph.prototype.fillColor = function () {
    const o = this.o;
    if (o.low) return G.yellow;
    if (o.level <= 20) return G.red;
    if (o.charging) return G.green;
    return G.fill;
  };
  Glyph.prototype.draw = function (now) {
    // still: Swift's animationEnabled: false; colours and level still update.
    const o = this.o, still = o.still || reduced.matches, solid = o.style === 'filled';
    let live = false, level = o.level;
    // ChargingAnimationClock: shared 3 s phase from the current level up to 100. The tray renders whole percents.
    if (o.charging && o.anim !== 'off' && o.level < 100 && !solid && !still && !this.sweep) {
      live = true;
      level = o.level + fillFactor(o.anim, phase(now, 3)) * (100 - o.level);
      if (this.tray) level = Math.floor(level);
    }
    put(this.trk, 'fill', solid ? 'none' : G.track);
    const fw = solid ? BODY_W : BODY_W * Math.max(0, Math.min(100, level)) / 100;
    // Hero only: critical fill pulses, opacity 0.45…1.0 over 2 s.
    let opacity = 1;
    if (!this.tray && !o.low && o.level <= 20 && !still) {
      live = true;
      opacity = 0.725 + 0.275 * Math.sin(secs(now) * Math.PI * 2 / 2);
    }
    let sw = this.sweep;
    if (sw && (o.low || still)) sw = this.sweep = null;
    if (sw) {
      const pr = Math.max(0, (now - sw.t0) / 300);   // a frame can be stamped before set() ran
      if (pr >= 1) sw = this.sweep = null; else {
        live = true;
        // charging: green grows from the left; unplugging: green shrinks back to the left
        const pos = fw * (sw.on ? pr : 1 - pr);
        put(this.fa, 'width', pos.toFixed(3)); put(this.fa, 'fill', G.green); put(this.fa, 'fill-opacity', '1');
        put(this.fb, 'x', (0.5 + pos).toFixed(3)); put(this.fb, 'width', Math.max(0, fw - pos).toFixed(3)); put(this.fb, 'fill', G.fill);
      }
    }
    if (!sw) {
      put(this.fa, 'width', fw.toFixed(3)); put(this.fa, 'fill', this.fillColor()); put(this.fa, 'fill-opacity', opacity.toFixed(3));
      put(this.fb, 'width', '0');
    }
    // Hero only: eco shimmer in Low Power Mode while not charging, right to left over the fill, 3.2 s.
    if (!this.tray && o.low && !o.charging && fw > 0 && !still) {
      live = true;
      const p = phase(now, 3.2), bw = Math.max(fw * 0.38, 4), x = fw - p * (fw + bw);
      put(this.shc, 'width', fw.toFixed(3));
      put(this.sh, 'x', x.toFixed(3)); put(this.sh, 'width', bw.toFixed(3));
    } else put(this.shc, 'width', '0');
    // Digits only: the app's hero adds "%", but every hero in the app hides its number, and "100%" would overflow the body.
    const pct = Math.round(o.level);
    if (this.shown !== o.number) { this.shown = o.number; this.num.style.display = o.number ? '' : 'none'; }
    if (this.text !== String(pct)) { this.text = String(pct); this.num.textContent = this.text; }
    put(this.svg, 'aria-label', L.percent(pct, BK.lang));
    this.live = live;
    return live;
  };
  BK.glyph = (host, opts) => {
    const g = new Glyph(host, opts || {});
    return { set: p => g.set(p) };
  };

  /* ---------- CSS ---------- */
  const css = `
  .bk-i{display:block;width:100%;height:100%}
  .bk-glyph{display:block;width:100%;height:auto;overflow:visible}
  .bk-glyph .sh{mix-blend-mode:plus-lighter}
  .bk-glyph .num{font:700 11px "SF Pro Rounded",ui-rounded,-apple-system,BlinkMacSystemFont,system-ui,sans-serif;font-variant-numeric:tabular-nums;fill:#000}`;

  BK.init = function (dict) {
    DICT = dict || { de: {}, en: {} };
    if (!document.getElementById('bk-kit-css')) {
      const st = document.createElement('style'); st.id = 'bk-kit-css'; st.textContent = css; document.head.appendChild(st);
    }
    injectSprite();
    document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) BK.setLang(b.dataset.lang, true); });
    BK.setLang(BK.lang, false);
  };
  window.BK = BK;
})();
