/* Bettery popup: speech bubble made of glass with toolbar, hero, energy mode picker and metric
   tiles; the charge limit tile can be set in place. Rebuilt from APP/Views/Panel/* and
   APP/Views/DesignSystem/Components/{MetricTile,SegmentedModePicker,CircleIconButton,
   CardBackground}.swift. Dark only.
   Needs logic.js and kit.js loaded first. */
(function () {
  'use strict';

  const L = window.BKLogic;
  const BK = window.BK;
  const SVGNS = 'http://www.w3.org/2000/svg';

  // BetteryUI.Popup
  const POP = { width: 320, radius: 26, arrowW: 22, arrowH: 10, tipR: 3, baseR: 4 };
  const ARROW_MIN = POP.radius + 15;   // corner radius + half arrow + flare
  const BUSY_MS = 650;                 // PowerModeController.isChanging, approximated
  const QUIT_RESET_MS = 3000;          // PanelToolbarView.scheduleReset
  // EnergyMode.allCases with symbol and title key
  const MODES = [
    { mode: 'automatic', key: 'mode_automatic', symbol: 'gauge50' },
    { mode: 'lowPower', key: 'mode_low_power', symbol: 'leaf' },
    { mode: 'highPower', key: 'mode_high_power', symbol: 'gauge100' },
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // Text change: short fade instead of SwiftUI's numericText / interpolate.
  // Numbers only animate away from a real value (MetricTileContent.isPlaceholder).
  function setText(el, text, animate, numeric) {
    const old = el.textContent;
    if (old === text) return;
    el.textContent = text;
    if (!animate || !old || BK.reduced.matches || !el.isConnected) return;
    if (numeric && !/\d/.test(old)) return;
    el.animate([{ opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0)' }],
      { duration: 300, easing: 'cubic-bezier(.25,.1,.25,1)' });
  }

  /* ---------- speech bubble path (PopupBubbleShape) ---------- */
  // Continuous corner as UIBezierPath draws it. Points are (a, b) in radii:
  // a back along the incoming edge, b along the outgoing edge, from the corner.
  const EDGE = 1.52866483;
  const CORNER = [
    ['C', [1.08849323, 0], [0.86840689, 0.02279013], [0.66993427, 0.06549600]],
    ['L', [0.63149399, 0.07491100]],
    ['C', [0.37282392, 0.16905899], [0.16906013, 0.37282401], [0.07491176, 0.63149399]],
    ['C', [0.02279124, 0.86840701], [0, 1.08849299], [0, EDGE]],
  ];
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  function splitCubic(p0, p1, p2, p3, t) {
    const a = lerp(p0, p1, t), b = lerp(p1, p2, t), c = lerp(p2, p3, t);
    const d = lerp(a, b, t), e = lerp(b, c, t), m = lerp(d, e, t);
    return [[p0, a, d, m], [m, e, c, p3]];
  }
  // t where x(t) = x on a cubic whose x grows with t
  function tAtX(p, x) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 32; i++) {
      const t = (lo + hi) / 2;
      if (splitCubic(p[0], p[1], p[2], p[3], t)[0][3][0] < x) lo = t; else hi = t;
    }
    return (lo + hi) / 2;
  }
  // CGPath.addArc(tangent1End:tangent2End:radius:) as a line plus an SVG arc
  function arcTo(from, corner, to, r) {
    const n = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
    const v1 = n(from, corner), v2 = n(to, corner);
    const theta = Math.acos(clamp(v1[0] * v2[0] + v1[1] * v2[1], -1, 1));
    const d = r / Math.tan(theta / 2);
    const t1 = [corner[0] + v1[0] * d, corner[1] + v1[1] * d];
    const t2 = [corner[0] + v2[0] * d, corner[1] + v2[1] * d];
    const turn = (corner[0] - from[0]) * (to[1] - corner[1]) - (corner[1] - from[1]) * (to[0] - corner[0]);
    return { t1, t2, r, sweep: turn > 0 ? 1 : 0 };
  }

  function bubblePath(w, h, ax) {
    const top = POP.arrowH, half = POP.arrowW / 2;
    const r = Math.min(POP.radius, w / 2 / EDGE, (h - top) / 2 / EDGE);
    const f = n => String(Math.round(n * 100) / 100);
    const pt = p => f(p[0]) + ' ' + f(p[1]);
    // corner point K, incoming direction u, outgoing direction v (clockwise)
    const C = {
      tl: [[0, top], [0, -1], [1, 0]], tr: [[w, top], [1, 0], [0, 1]],
      br: [[w, h], [0, 1], [-1, 0]], bl: [[0, h], [-1, 0], [0, -1]],
    };
    const map = (name, [a, b]) => { const [K, u, v] = C[name]; return [K[0] - a * r * u[0] + b * r * v[0], K[1] - a * r * u[1] + b * r * v[1]]; };
    const corner = name => {
      let p = map(name, [EDGE, 0]);
      return CORNER.map(([cmd, ...pts]) => {
        const abs = pts.map(q => map(name, q));
        const seg = { cmd, from: p, pts: abs };
        p = abs[abs.length - 1];
        return seg;
      });
    };
    const segD = s => s.cmd + s.pts.map(pt).join(' ');

    // arrow: concave flare, round tip, concave flare
    const a1 = arcTo([ax - half - POP.baseR, top], [ax - half, top], [ax, 0], POP.baseR);
    const a2 = arcTo([ax - half, top], [ax, 0], [ax + half, top], POP.tipR);
    const a3 = arcTo([ax, 0], [ax + half, top], [ax + half + POP.baseR, top], POP.baseR);
    const arc = a => `A${f(a.r)} ${f(a.r)} 0 0 ${a.sweep} ${pt(a.t2)}`;

    const tl = corner('tl'), tr = corner('tr');
    let d = 'M' + pt(tl[0].from) + tl.slice(0, 3).map(segD).join('');
    // Where the flare reaches into a top corner, cut the corner curve there (a true union).
    const last = tl[3], lastP = [last.from, ...last.pts];
    if (a1.t1[0] < lastP[3][0]) {
      const part = splitCubic(...lastP, tAtX(lastP, a1.t1[0]))[0];
      d += 'C' + part.slice(1).map(pt).join(' ');
    } else d += segD(last);
    d += 'L' + pt(a1.t1) + arc(a1) + 'L' + pt(a2.t1) + arc(a2) + 'L' + pt(a3.t1) + arc(a3);
    const first = tr[0], firstP = [first.from, ...first.pts];
    if (a3.t2[0] > firstP[0][0]) {
      const part = splitCubic(...firstP, tAtX(firstP, a3.t2[0]))[1];
      d += 'L' + pt(part[0]) + 'C' + part.slice(1).map(pt).join(' ');
    } else d += 'L' + pt(firstP[0]) + segD(first);
    d += tr.slice(1).map(segD).join('');
    for (const name of ['br', 'bl']) {
      const segs = corner(name);
      d += 'L' + pt(segs[0].from) + segs.map(segD).join('');
    }
    return d + 'Z';
  }

  /* ---------- metric tile (MetricTile) ---------- */
  function tileAria(tile) {
    return tile.label + ', ' + (tile.unit ? tile.value + ' ' + tile.unit : tile.value);
  }
  // Spans inside, so the same content is valid in a <button> (the charge limit tile).
  function tileInner(tile) {
    return `<span class="bk-tile-head" aria-hidden="true"><span class="bk-tile-sym" style="color:${esc(tile.tint)}">${BK.icon(tile.symbol)}</span>` +
      `<span class="bk-tile-label">${esc(tile.label)}</span></span>` +
      `<span class="bk-tile-val" aria-hidden="true"><span class="bk-tile-v">${esc(tile.value)}</span>` +
      `<span class="bk-tile-u"${tile.unit ? '' : ' hidden'}>${esc(tile.unit || '')}</span></span>`;
  }
  function tileHTML(tile) {
    return `<div class="bk-tile" role="group" data-kind="${esc(tile.kind)}" aria-label="${esc(tileAria(tile))}">${tileInner(tile)}</div>`;
  }
  // In-place update, so values can fade like numericText.
  function updateTile(el, tile, animate) {
    if (el.dataset.kind !== tile.kind) {
      el.dataset.kind = tile.kind;
      const sym = el.querySelector('.bk-tile-sym');
      sym.innerHTML = BK.icon(tile.symbol);
      sym.style.color = tile.tint;
    }
    el.setAttribute('aria-label', tileAria(tile));
    setText(el.querySelector('.bk-tile-label'), tile.label, false);
    setText(el.querySelector('.bk-tile-v'), tile.value, animate, true);
    const u = el.querySelector('.bk-tile-u');
    u.hidden = !tile.unit;
    setText(u, tile.unit || '', false);
  }

  /* ---------- charge limit tile (ChargeLimitTile) ---------- */
  // A click on the tile toggles the edit mode; − / + set the next step right away
  // (ChargeLimitSteps). The step buttons lie beside the tile button, not inside it.
  function limitTileHTML(tile) {
    const step = (dir, symbol) => `<button type="button" class="bk-step" data-bk-step="${dir}">${BK.icon(symbol)}</button>`;
    return `<div class="bk-tile-adj"><button type="button" class="bk-tile bk-tile-btn" data-kind="${esc(tile.kind)}" aria-expanded="false" ` +
      `aria-label="${esc(tileAria(tile))}">${tileInner(tile)}</button>` +
      `<div class="bk-steps">${step('lower', 'minus')}${step('raise', 'plus')}</div></div>`;
  }
  function limitTile(wrap) {
    const btn = wrap.querySelector('.bk-tile-btn'), steps = wrap.querySelector('.bk-steps');
    const lower = steps.querySelector('[data-bk-step="lower"]'), raise = steps.querySelector('[data-bk-step="raise"]');
    const next = dir => { const limit = BK.store.get().limit; return dir === 'lower' ? L.limitLower(limit) : L.limitHigher(limit); };
    let editing = false;

    function setEditing(on, refocus = true) {
      on = !!on;
      if (on === editing) return;
      // The step buttons become unreachable; keep keyboard focus on the tile.
      const hadFocus = steps.contains(document.activeElement);
      editing = on;
      wrap.toggleAttribute('data-editing', on);
      btn.setAttribute('aria-expanded', String(on));
      if (!on && hadFocus && refocus) btn.focus();
    }
    btn.addEventListener('click', () => setEditing(!editing));
    // Clicks beside the buttons end here, so they do not leave the edit mode.
    steps.addEventListener('click', e => {
      const b = e.target.closest('.bk-step');
      const limit = b ? next(b.dataset.bkStep) : null;
      if (limit !== null) BK.store.set({ limit });
    });

    function update(tile, animate) {
      updateTile(btn, tile, animate);
      for (const [b, key] of [[lower, 'tile_limit_lower'], [raise, 'tile_limit_raise']]) {
        b.setAttribute('aria-label', BK.app(key));
        b.title = BK.app(key);
        // aria-disabled instead of disabled: the focused button keeps the focus at the last step
        if (next(b.dataset.bkStep) === null) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
      }
    }
    return { setEditing, update };
  }

  /* ---------- energy mode picker (SegmentedModePicker + EnergyModeSection) ---------- */
  // One busy state for all pickers, like PowerModeController.isChanging.
  const pickers = new Set();
  let busy = false, busyTimer = 0;
  function setBusy(on) {
    busy = on;
    for (const p of pickers) p.renderBusy();
  }
  function selectMode(mode) {
    if (busy || BK.store.get().mode === mode) return false;
    BK.store.set({ mode });
    setBusy(true);
    clearTimeout(busyTimer);
    busyTimer = setTimeout(() => setBusy(false), BUSY_MS);
    return true;
  }

  function modePicker(host, opts) {
    const size = opts && opts.size === 'large' ? 'large' : 'regular';
    const el = document.createElement('div');
    el.className = 'bk-mp bk-mp--' + size;
    el.setAttribute('role', 'radiogroup');
    el.innerHTML = '<span class="bk-mp-pill" aria-hidden="true"></span>' + MODES.map(m =>
      `<button type="button" class="bk-mp-seg" role="radio" data-bk-mode="${m.mode}">` +
      `<span class="bk-mp-sym" aria-hidden="true">${BK.icon(m.symbol)}</span><span class="bk-mp-t"></span></button>`).join('');
    const pill = el.querySelector('.bk-mp-pill');
    const segs = [...el.querySelectorAll('.bk-mp-seg')];
    let index = -1;

    function render() {
      const s = BK.store.get();
      const i = Math.max(0, MODES.findIndex(m => m.mode === s.mode));
      el.setAttribute('aria-label', BK.app('section_energy_mode'));
      segs.forEach((seg, k) => {
        seg.setAttribute('aria-checked', String(k === i));
        seg.tabIndex = k === i ? 0 : -1;
        seg.querySelector('.bk-mp-t').textContent = BK.app(MODES[k].key);
      });
      if (i !== index) {
        const moved = index !== -1;
        index = i;
        el.style.setProperty('--bk-i', i);
        pill.dataset.bkMode = MODES[i].mode;
        // Reduce Motion: the pill does not slide, it fades in on the new segment.
        if (moved && BK.reduced.matches && pill.isConnected) pill.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-in-out' });
      }
    }
    const api = {
      renderBusy() {
        el.toggleAttribute('data-busy', busy);
        segs.forEach(seg => {
          if (busy && seg.getAttribute('aria-checked') !== 'true') seg.setAttribute('aria-disabled', 'true');
          else seg.removeAttribute('aria-disabled');
        });
      },
    };

    el.addEventListener('click', e => {
      const seg = e.target.closest('.bk-mp-seg');
      if (seg) selectMode(seg.dataset.bkMode);
    });
    el.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? MODES.length - 1 : step ? (index + step + MODES.length) % MODES.length : -1;
      if (to < 0 || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      if (selectMode(MODES[to].mode)) segs[to].focus();
    });

    pickers.add(api);
    BK.store.subscribe((s, changed) => { if (changed.includes('mode')) render(); });
    document.addEventListener('bk-lang', render);
    render();
    api.renderBusy();
    host.replaceChildren(el);
    return { el };
  }

  /* ---------- popup ---------- */
  let pid = 0;
  function popup(host, opts) {
    const o = Object.assign({ arrowX: POP.width / 2, open: true, onSettings: null, onQuit: null }, opts);
    const n = ++pid;
    const root = document.createElement('div');
    root.className = 'bk-pop';
    root.innerHTML = `
      <svg class="bk-pop-shadow" aria-hidden="true" focusable="false">
        <defs><filter id="bkps${n}" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="25"/><feOffset dy="18"/></filter>
        <mask id="bkpm${n}" maskUnits="userSpaceOnUse"><rect fill="#fff"/><path class="bk-pop-d" fill="#000"/></mask></defs>
        <g mask="url(#bkpm${n})"><path class="bk-pop-d" fill="#000" fill-opacity=".45" filter="url(#bkps${n})"/></g>
      </svg>
      <div class="bk-pop-glass"></div>
      <svg class="bk-pop-rim" aria-hidden="true" focusable="false">
        <defs><clipPath id="bkpc${n}"><path class="bk-pop-d"/></clipPath>
        <linearGradient id="bkpg${n}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".22" stop-color="#fff" stop-opacity=".16"/>
          <stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset=".85" stop-color="#fff" stop-opacity=".12"/>
          <stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
        <filter id="bkpf${n}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter></defs>
        <g clip-path="url(#bkpc${n})">
          <path class="bk-pop-d bk-rim-glow" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="10" filter="url(#bkpf${n})"/>
          <path class="bk-pop-d bk-rim-lit" fill="none" stroke="url(#bkpg${n})" stroke-width="1.6"/>
          <path class="bk-pop-d bk-rim-flat" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
        </g>
      </svg>
      <div class="bk-pop-body">
        <div class="bk-pop-bar">
          <button type="button" class="bk-cbtn" data-bk-act="settings">${BK.icon('gear')}</button>
          <div class="bk-quit">
            <button type="button" class="bk-cbtn bk-quit-power" data-bk-act="power">${BK.icon('power')}</button>
            <div class="bk-quit-confirm">
              <button type="button" class="bk-quit-go" data-bk-act="quit"></button>
              <button type="button" class="bk-cbtn" data-bk-act="cancel">${BK.icon('xmark')}</button>
            </div>
          </div>
        </div>
        <div class="bk-pop-main">
          <div class="bk-hero" role="img">
            <div class="bk-hero-glyph"></div>
            <div class="bk-hero-pct" aria-hidden="true"><span class="bk-hero-v"></span><span class="bk-hero-u">%</span></div>
            <div class="bk-hero-status" aria-hidden="true"><span class="bk-hero-sym"></span><span class="bk-hero-text"></span></div>
          </div>
          <div class="bk-energy">
            <div class="bk-sec-title"></div>
            <div class="bk-mp-host"></div>
          </div>
          <div class="bk-tiles"></div>
        </div>
      </div>`;
    const q = s => root.querySelector(s);
    const paths = [...root.querySelectorAll('.bk-pop-d')];
    const glass = q('.bk-pop-glass'), body = q('.bk-pop-body'), shadow = q('.bk-pop-shadow'), rim = q('.bk-pop-rim');
    const bar = q('.bk-pop-bar');
    const btn = act => q(`[data-bk-act="${act}"]`);
    const heroV = q('.bk-hero-v'), heroSym = q('.bk-hero-sym'), heroText = q('.bk-hero-text'), hero = q('.bk-hero');
    const tilesEl = q('.bk-tiles');

    // Built once; the glyph and the picker keep their hosts for the popup's lifetime.
    const heroGlyph = BK.glyph(q('.bk-hero-glyph'), { variant: 'hero', number: false, follow: true, paused: !o.open });
    modePicker(q('.bk-mp-host'), { size: 'regular' });
    tilesEl.innerHTML = L.tiles(BK.store.get(), BK.lang).map(t => t.kind === 'chargeLimit' ? limitTileHTML(t) : tileHTML(t)).join('');
    const tileEls = [...tilesEl.children];
    const limit = limitTile(q('.bk-tile-adj'));

    /* shape */
    let arrowX = o.arrowX, w = POP.width, h = 0;
    const clampArrow = x => clamp(x, ARROW_MIN, w - ARROW_MIN);
    function drawShape() {
      if (!h) return;
      const d = bubblePath(w, h, clampArrow(arrowX));
      for (const p of paths) p.setAttribute('d', d);
      // Glass: a mask, because Chrome does not clip backdrop-filter with clip-path: path().
      const mask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${SVGNS}" width="${w}" height="${h}"><path d="${d}"/></svg>`)}")`;
      glass.style.webkitMaskImage = mask;
      glass.style.maskImage = mask;
      // Content: clip-path, so clicks beside the arrow and in the corners fall through.
      body.style.clipPath = `path('${d}')`;
      for (const svg of [shadow, rim]) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
      const region = { x: -90, y: -90, width: w + 180, height: h + 200 };
      for (const node of [q(`#bkps${n}`), q(`#bkpm${n}`), q(`#bkpm${n} rect`)]) {
        for (const k in region) node.setAttribute(k, region[k]);
      }
      root.style.setProperty('--bk-ax', clampArrow(arrowX) + 'px');
    }
    function measure() {
      const nw = root.offsetWidth, nh = root.offsetHeight;
      if (!nw || !nh || (nw === w && nh === h)) return;
      w = nw; h = nh;
      drawShape();
    }
    if (window.ResizeObserver) new ResizeObserver(measure).observe(root);

    /* quit confirmation (PanelToolbarView) */
    let confirming = false, quitTimer = 0;
    function setConfirm(on, focusAfter) {
      clearTimeout(quitTimer);
      const hadFocus = bar.querySelector('.bk-quit').contains(document.activeElement);
      confirming = on;
      bar.toggleAttribute('data-confirm', on);
      if (on) quitTimer = setTimeout(() => setConfirm(false, true), QUIT_RESET_MS);
      // Keep keyboard focus on the visible control.
      if (hadFocus && focusAfter) (on ? btn('cancel') : btn('power')).focus();
    }
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-bk-act]');
      if (!b) return;
      switch (b.dataset.bkAct) {
        case 'settings': if (o.onSettings) o.onSettings(); break;
        case 'power': setConfirm(true, true); break;
        case 'cancel': setConfirm(false, true); break;
        case 'quit': setConfirm(false, false); if (o.onQuit) o.onQuit(); break;
      }
    });

    /* content */
    let open = !!o.open;
    function render(animate) {
      const s = BK.store.get(), lang = BK.lang;
      const st = L.status(s), line = L.statusLine(st, lang);
      const fade = animate && open;
      root.dataset.style = s.popupStyle;

      const label = (b, key) => { b.setAttribute('aria-label', BK.app(key)); b.title = BK.app(key); };
      label(btn('settings'), 'settings');
      label(btn('power'), 'quit_app');
      label(btn('cancel'), 'cancel');
      btn('quit').setAttribute('aria-label', BK.app('quit_app'));
      btn('quit').textContent = BK.app('quit_confirm_short');

      const pct = Math.round(s.level);
      setText(heroV, String(pct), fade, true);
      const sym = L.accentSymbol(st.accent);
      if (heroSym.dataset.sym !== String(sym)) {
        heroSym.dataset.sym = String(sym);
        heroSym.innerHTML = sym ? BK.icon(sym) : '';
        heroSym.hidden = !sym;
        if (fade && sym && !BK.reduced.matches) heroSym.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.25,1,.5,1)' });
      }
      heroSym.style.color = L.accentTint(st.accent) || '';
      setText(heroText, line, fade, false);
      hero.setAttribute('aria-label', BK.app('hero_accessibility').replace('%d', pct).replace('%@', line));

      q('.bk-sec-title').textContent = BK.app('section_energy_mode');
      L.tiles(s, lang).forEach((tile, i) => {
        if (tile.kind === 'chargeLimit') limit.update(tile, fade); else updateTile(tileEls[i], tile, fade);
      });
    }

    function setArrowX(px) {
      if (+px === arrowX) return;
      arrowX = +px;
      drawShape();
    }
    function setOpen(next, animate = true) {
      next = !!next;
      if (!animate) root.classList.add('bk-pop--instant');
      open = next;
      root.dataset.open = String(next);
      root.inert = !next;
      root.setAttribute('aria-hidden', String(!next));
      // closed means visibility: hidden, which the glyph's observer cannot see
      heroGlyph.set({ paused: !next });
      // The next time the popup opens, the limit tile is at rest again.
      if (!next) { setConfirm(false, false); limit.setEditing(false, false); }
      if (!animate) { void root.offsetWidth; root.classList.remove('bk-pop--instant'); }
    }

    BK.store.subscribe(() => render(true));
    document.addEventListener('bk-lang', () => render(false));
    render(false);
    setOpen(open, false);
    host.appendChild(root);
    measure();
    root.style.setProperty('--bk-ax', clampArrow(arrowX) + 'px');

    return { el: root, setArrowX, setOpen, isOpen: () => open };
  }

  /* ---------- CSS ---------- */
  const FONT = '-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,"Segoe UI",Roboto,sans-serif';
  const SNAPPY = 'cubic-bezier(.3,1.15,.5,1)';   // .snappy(duration: .25), slight overshoot
  const SMOOTH = 'cubic-bezier(.25,.1,.25,1)';   // .smooth
  const css = `
  .bk-pop,.bk-mp,.bk-tile{--bk-1:rgba(255,255,255,.85);--bk-2:rgba(255,255,255,.55);--bk-3:rgba(255,255,255,.25);
    --bk-q:rgba(255,255,255,.07);--bk-t:rgba(255,255,255,.10);--bk-s:rgba(255,255,255,.16);
    font-family:${FONT};-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;color:var(--bk-1);text-align:left}
  .bk-pop *,.bk-mp *,.bk-tile *{box-sizing:border-box}

  /* surface */
  .bk-pop{position:relative;width:${POP.width}px;font-size:13px;line-height:16px;pointer-events:none;
    transform-origin:var(--bk-ax,50%) 0;transition:transform .25s cubic-bezier(.25,1,.5,1),visibility 0s}
  .bk-pop>*{transition:opacity .25s ease-out}
  .bk-pop[data-open="false"]{transform:scale(.9);visibility:hidden;
    transition:transform .15s ease-out,visibility 0s linear .15s}
  .bk-pop[data-open="false"]>*{opacity:0;transition:opacity .15s ease-out}
  .bk-pop--instant,.bk-pop--instant *{transition:none!important}
  .bk-pop-shadow,.bk-pop-rim{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
  .bk-pop-glass{position:absolute;inset:0;pointer-events:none;
    -webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;
    transition:opacity .25s ease-out,background-color .35s ${SMOOTH},backdrop-filter .35s ${SMOOTH},-webkit-backdrop-filter .35s ${SMOOTH}}
  .bk-pop[data-open="false"]>.bk-pop-glass{transition:opacity .15s ease-out,background-color .35s,backdrop-filter .35s,-webkit-backdrop-filter .35s}
  .bk-pop-rim path{transition:opacity .35s ${SMOOTH}}
  .bk-pop[data-style="frosted"] .bk-pop-glass{background-color:rgba(40,40,46,.62);
    -webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8)}
  .bk-pop[data-style="liquid"] .bk-pop-glass{background-color:rgba(40,40,46,.22);
    -webkit-backdrop-filter:blur(10px) saturate(1.6);backdrop-filter:blur(10px) saturate(1.6)}
  .bk-pop[data-style="classic"] .bk-pop-glass{background-color:#282828;
    -webkit-backdrop-filter:blur(0px) saturate(1);backdrop-filter:blur(0px) saturate(1)}
  .bk-pop .bk-rim-glow{opacity:0}.bk-pop .bk-rim-lit{opacity:0}.bk-pop .bk-rim-flat{opacity:0}
  .bk-pop[data-style="frosted"] .bk-rim-lit{opacity:.5}
  .bk-pop[data-style="frosted"] .bk-rim-flat{opacity:.35}
  .bk-pop[data-style="liquid"] .bk-rim-lit{opacity:1}
  .bk-pop[data-style="liquid"] .bk-rim-glow{opacity:1}
  .bk-pop[data-style="classic"] .bk-rim-flat{opacity:1}
  @supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
    .bk-pop[data-style] .bk-pop-glass{background-color:#282828}
    .bk-pop[data-style] .bk-rim-lit,.bk-pop[data-style] .bk-rim-glow{opacity:0}
    .bk-pop[data-style] .bk-rim-flat{opacity:1}}
  @media (prefers-reduced-transparency:reduce){
    .bk-pop[data-style] .bk-pop-glass{background-color:#282828;-webkit-backdrop-filter:none;backdrop-filter:none}
    .bk-pop[data-style] .bk-rim-lit,.bk-pop[data-style] .bk-rim-glow{opacity:0}
    .bk-pop[data-style] .bk-rim-flat{opacity:1}}

  /* content: toolbar inset 12, blocks 12 apart */
  .bk-pop-body{position:relative;padding:${POP.arrowH}px 0 12px;pointer-events:auto}
  .bk-pop-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 12px 0}
  .bk-pop-main{display:flex;flex-direction:column;gap:12px;padding:12px 12px 0}
  .bk-cbtn,.bk-quit-go,.bk-mp-seg,.bk-tile-btn,.bk-step{margin:0;font-family:inherit;line-height:normal;letter-spacing:normal;text-transform:none;
    -webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent}
  .bk-cbtn:focus-visible,.bk-quit-go:focus-visible,.bk-mp-seg:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}

  /* round glass buttons (CircleIconButton, .glass, large) */
  .bk-cbtn{width:36px;height:36px;flex:none;border:0;padding:0;border-radius:50%;display:grid;place-items:center;cursor:pointer;
    background:rgba(255,255,255,.09);color:var(--bk-1);
    box-shadow:inset 0 .5px 0 rgba(255,255,255,.3),inset 0 0 0 .5px rgba(255,255,255,.07),0 1px 3px rgba(0,0,0,.16);
    transition:background-color .2s ${SMOOTH},transform .25s ${SNAPPY}}
  .bk-cbtn .bk-i{width:16px;height:16px}
  .bk-cbtn[data-bk-act="settings"] .bk-i{width:17px;height:17px}
  .bk-cbtn[data-bk-act="cancel"] .bk-i{width:13px;height:13px}
  @media (hover:hover){.bk-cbtn:hover{background:rgba(255,255,255,.15)}.bk-quit-go:hover{filter:brightness(1.08)}}
  .bk-cbtn:active{background:rgba(255,255,255,.2);transform:scale(.94)}

  /* quit confirmation: red capsule + cancel, scale .9 from the trailing edge */
  .bk-quit{display:grid;justify-items:end;align-items:center}
  .bk-quit>*{grid-area:1/1;transform-origin:right center;
    transition:opacity .25s ${SNAPPY},transform .25s ${SNAPPY},visibility 0s}
  .bk-quit-confirm{display:flex;align-items:center;gap:8px}
  .bk-pop-bar:not([data-confirm]) .bk-quit-confirm,.bk-pop-bar[data-confirm] .bk-quit-power{
    opacity:0;transform:scale(.9);visibility:hidden;pointer-events:none;
    transition:opacity .25s ${SNAPPY},transform .25s ${SNAPPY},visibility 0s linear .25s}
  .bk-quit-go{height:36px;padding:0 16px;border:0;border-radius:18px;cursor:pointer;white-space:nowrap;
    font-size:13px;font-weight:500;color:#fff;background-color:rgba(255,69,58,.92);
    background-image:linear-gradient(rgba(255,255,255,.16),rgba(255,255,255,0) 60%);
    box-shadow:inset 0 .5px 0 rgba(255,255,255,.45),inset 0 0 0 .5px rgba(255,255,255,.12),0 1px 4px rgba(0,0,0,.22);
    transition:transform .25s ${SNAPPY}}
  .bk-quit-go:active{transform:scale(.96)}

  /* hero (PanelHeroView) */
  .bk-hero{display:flex;flex-direction:column;align-items:center;gap:8px}
  .bk-hero-glyph{width:104px;height:79px;display:grid;place-items:center}
  .bk-hero-pct{display:flex;align-items:baseline;gap:2px}
  .bk-hero-v{font-size:34px;line-height:41px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:.01em}
  .bk-hero-u{font-size:20px;line-height:24px;font-weight:500;color:var(--bk-2)}
  .bk-hero-status{display:flex;align-items:center;justify-content:center;gap:4px;max-width:100%;font-size:13px;line-height:16px;white-space:nowrap}
  .bk-hero-sym{width:15px;height:15px;flex:none}
  .bk-hero-sym:not([style*="color"]){color:var(--bk-2)}
  .bk-hero-text{color:var(--bk-2);overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}

  /* energy mode section */
  .bk-energy{display:flex;flex-direction:column;gap:8px}
  .bk-sec-title{padding:0 4px;font-size:12px;line-height:15px;font-weight:600;color:var(--bk-2)}

  /* segmented picker: track r14 pad 4, pill r10 */
  .bk-mp{--bk-pad:4px;--bk-i:0;position:relative;display:flex;padding:var(--bk-pad);border-radius:14px;background:var(--bk-q)}
  .bk-mp-pill{position:absolute;top:var(--bk-pad);bottom:var(--bk-pad);left:var(--bk-pad);width:calc((100% - 2 * var(--bk-pad)) / 3);
    border-radius:10px;transform:translateX(calc(var(--bk-i) * 100%));pointer-events:none;
    background-color:rgba(255,255,255,.25);background-image:linear-gradient(rgba(255,255,255,.12),rgba(255,255,255,0) 55%);
    box-shadow:inset 0 .5px 0 rgba(255,255,255,.4),inset 0 0 0 .5px rgba(255,255,255,.08),0 1px 3px rgba(0,0,0,.2);
    transition:transform .25s ${SNAPPY},background-color .25s ${SMOOTH}}
  /* mode colour at .85 under clear glass tinted with the same colour */
  .bk-mp-pill[data-bk-mode="lowPower"]{background-color:rgba(255,214,10,.85);--bk-tint:rgba(255,214,10,.5)}
  .bk-mp-pill[data-bk-mode="highPower"]{background-color:rgba(255,159,10,.85);--bk-tint:rgba(255,159,10,.5)}
  .bk-mp-pill[data-bk-mode="lowPower"],.bk-mp-pill[data-bk-mode="highPower"]{
    background-image:linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,0) 60%),linear-gradient(var(--bk-tint),var(--bk-tint));
    box-shadow:inset 0 .5px 0 rgba(255,255,255,.6),inset 0 0 0 .5px rgba(255,255,255,.18),0 1px 3px rgba(0,0,0,.22)}
  .bk-mp-seg{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;
    padding:8px 2px;border:0;border-radius:10px;background:transparent;box-shadow:none;cursor:pointer;color:var(--bk-2);
    transition:color .25s ${SMOOTH},opacity .25s ${SMOOTH},background-color .2s ${SMOOTH},transform .25s ${SNAPPY};
    -webkit-tap-highlight-color:transparent}
  .bk-mp-seg[aria-checked="true"]{color:var(--bk-1)}
  .bk-mp-pill[data-bk-mode="lowPower"]~.bk-mp-seg[aria-checked="true"],
  .bk-mp-pill[data-bk-mode="highPower"]~.bk-mp-seg[aria-checked="true"]{color:rgba(0,0,0,.85)}
  .bk-mp-seg:active{transform:scale(.96)}
  @media (hover:hover){.bk-mp-seg:not([aria-checked="true"]):not([aria-disabled]):hover{background-color:var(--bk-t)}}
  .bk-mp-seg[aria-disabled]{opacity:.5;cursor:default;pointer-events:none}
  .bk-mp-sym{width:17px;height:17px}
  .bk-mp-t{max-width:100%;font-size:11px;line-height:14px;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bk-mp-seg[aria-checked="true"] .bk-mp-t{font-weight:600}
  .bk-mp--large{--bk-pad:5px;border-radius:18px}
  .bk-mp--large .bk-mp-pill{border-radius:13px}
  .bk-mp--large .bk-mp-seg{padding:12px 4px;gap:4px;border-radius:13px}
  .bk-mp--large .bk-mp-sym{width:24px;height:24px}
  .bk-mp--large .bk-mp-t{font-size:14px;line-height:18px}
  @media (prefers-reduced-motion:reduce){
    .bk-pop,.bk-pop[data-open="false"]{transform:none}
    .bk-mp-pill{transition:background-color .2s ease-in-out}
    .bk-mp-seg,.bk-quit>*,.bk-cbtn,.bk-quit-go,.bk-tile-btn,.bk-steps{transform:none!important}}

  /* metric tiles (MetricGridView + MetricTile) */
  .bk-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .bk-tile{display:flex;flex-direction:column;gap:4px;min-width:0;padding:12px;border-radius:14px;background:var(--bk-q)}
  .bk-tile-head{display:flex;align-items:center;gap:4px;min-width:0}
  .bk-tile-sym{width:14px;height:14px;flex:none}
  .bk-tile-label{font-size:11px;line-height:14px;font-weight:500;color:var(--bk-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bk-tile-val{display:flex;align-items:baseline;gap:2px;min-width:0}
  .bk-tile-v{font-size:17px;line-height:22px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bk-tile-u{font-size:12px;line-height:15px;font-weight:500;color:var(--bk-2);white-space:nowrap}

  /* charge limit tile (ChargeLimitTile): a button; − / + lie over its lower right corner */
  .bk-tile-adj{position:relative;display:flex;min-width:0}
  .bk-tile-btn{flex:1 1 auto;width:100%;border:0;font-size:13px;line-height:16px;cursor:pointer;transition:transform .25s ${SNAPPY}}
  .bk-tile-btn:active{transform:scale(.98)}
  .bk-tile-btn:focus-visible{outline:2.5px solid #0a84ff;outline-offset:-2.5px}
  @media (hover:hover){.bk-tile-adj:hover .bk-tile-btn{background-image:linear-gradient(var(--bk-q),var(--bk-q))}}
  .bk-steps{position:absolute;right:0;bottom:0;display:flex;gap:4px;padding:12px;
    transition:opacity .25s ${SNAPPY},transform .25s ${SNAPPY},visibility 0s}
  .bk-tile-adj:not([data-editing]) .bk-steps{opacity:0;transform:scale(0);visibility:hidden;pointer-events:none;
    transition:opacity .25s ${SNAPPY},transform .25s ${SNAPPY},visibility 0s linear .25s}
  .bk-step{position:relative;width:24px;height:24px;flex:none;border:0;padding:0;border-radius:50%;display:grid;place-items:center;
    cursor:pointer;background:var(--bk-t);color:var(--bk-1)}
  .bk-step .bk-i{width:13px;height:13px}
  .bk-step:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}
  @media (hover:hover){.bk-step:not([aria-disabled]):hover{background:var(--bk-s)}}
  .bk-step[aria-disabled]{opacity:.35;cursor:default}
  /* touch: each button takes its half of the padded corner */
  @media (pointer:coarse){.bk-step::after{content:"";position:absolute;inset:-12px -2px}
    .bk-step[data-bk-step="lower"]::after{left:-12px}.bk-step[data-bk-step="raise"]::after{right:-12px}}`;

  if (!document.getElementById('bk-popup-css')) {
    const st = document.createElement('style');
    st.id = 'bk-popup-css';
    st.textContent = css;
    document.head.appendChild(st);
  }

  BK.popup = popup;
  BK.modePicker = modePicker;
  BK.tileHTML = tileHTML;
})();
