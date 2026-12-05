/* Bettery settings window, preview-tile pickers and notification banners. Rebuilt from
   APP/Views/Settings/* (root, sidebar, surface, groups, rows, tabs, thumbnails),
   APP/Views/DesignSystem/Components/{TilePicker,AppleBatteryIconButton,CardBackground}.swift
   and BetteryUI.Settings. Dark only. Needs logic.js and kit.js loaded first. */
(function () {
  'use strict';

  const L = window.BKLogic;
  const BK = window.BK;
  const SVGNS = 'http://www.w3.org/2000/svg';

  // BetteryUI.Settings
  const SET = { width: 700, height: 560, narrowBelow: 760 };
  // Bundle values (CFBundleName, MARKETING_VERSION, CURRENT_PROJECT_VERSION), not localised
  const APP_NAME = 'Bettery', VERSION = '1.0', BUILD = '1';
  // macOS shows this in the banner, it is not an app string
  const NOW = { de: 'jetzt', en: 'now' };

  // SettingsTab: chip colour (BetteryUI.Palette.tint(for: SettingsTab)) and symbol
  const TABS = [
    { id: 'general', key: 'settings_tab_general', sym: 'gear', tint: '#8e8e93' },
    { id: 'appearance', key: 'settings_tab_appearance', sym: 'halfcircle', tint: '#0a84ff' },
    { id: 'battery', key: 'settings_tab_battery', sym: 'batt100', tint: '#30d158' },
    { id: 'advanced', key: 'settings_tab_advanced', sym: 'sliders', tint: '#ff9f0a' },
    { id: 'about', key: 'settings_tab_about', sym: 'info', tint: '#bf5af2' },
  ];
  // AppearanceTab pickers
  const PICKERS = {
    popupStyle: { label: 'section_popup_style', options: [['frosted', 'panel_style_glass'], ['liquid', 'panel_style_clear'], ['classic', 'panel_style_classic']] },
    iconStyle: { label: 'section_menubar_icon', options: [['level', 'tray_icon_level'], ['filled', 'tray_icon_filled']] },
    chargeAnim: { label: 'section_charging_animation', options: [['off', 'charging_anim_off'], ['bounce', 'charging_anim_bounce'], ['refill', 'charging_anim_refill']] },
  };
  const LIMITS = [80, 85, 90, 95, 100];        // SettingsManager.systemChargeLimitOptions
  const THRESHOLDS = [10, 15, 20, 25, 30];     // NotificationPreferences.thresholdOptions

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let uid = 0;
  const nextId = p => 'bk-' + p + '-' + (++uid);

  // Texts marked with data-bk-t / data-bk-al are rewritten in place on a language change.
  function applyText(root) {
    root.querySelectorAll('[data-bk-t]').forEach(el => {
      const v = BK.app(el.dataset.bkT);
      if (el.textContent !== v) el.textContent = v;
    });
    root.querySelectorAll('[data-bk-al]').forEach(el => el.setAttribute('aria-label', BK.app(el.dataset.bkAl)));
  }

  /* ---------- app icon (the site's Bettery symbol, as in favicon.svg) ---------- */
  function appIcon() {
    const n = ++uid;
    return `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs><linearGradient id="bkai${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2c2e"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>
      <rect width="32" height="32" rx="7.5" fill="url(#bkai${n})"/>
      <rect x=".25" y=".25" width="31.5" height="31.5" rx="7.3" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width=".5"/>
      <rect x="3.5" y="10" width="22" height="12" rx="3.6" fill="#5c5c60"/>
      <rect x="3.5" y="10" width="16.5" height="12" rx="3.6" fill="#33c759"/>
      <rect x="16" y="10" width="4" height="12" fill="#33c759"/>
      <path d="M26.6 13.6h.7a1.2 1.2 0 0 1 1.2 1.2v2.4a1.2 1.2 0 0 1-1.2 1.2h-.7z" fill="#8e8e93"/></svg>`;
  }

  /* ---------- preview tiles (TilePicker + Thumbnails) ---------- */
  // PopupStyleThumbnail: 36×48 bubble, arrow 10×5 at x 18, corner 8, tip 1.2, base flares 4
  const MINI_D = 'M0 13A8 8 0 0 1 8 5H9Q13 5 14.8 3.2L17.2 .8Q18 0 18.8 .8L21.2 3.2Q23 5 27 5H28A8 8 0 0 1 36 13V40A8 8 0 0 1 28 48H8A8 8 0 0 1 0 40Z';
  // single quotes: the value sits inside a style="" attribute
  const MINI_MASK = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="${SVGNS}" width="36" height="48"><path d="${MINI_D}"/></svg>`)}')`;
  function popupThumb(style) {
    // light text lines and a dark bar, wider than the bubble, so glass, clear and classic differ
    const bars = [[76, 0], [64, 0], [72, 0], [84, 1], [58, 0]].map(([w, d]) => `<i${d ? ' class="d"' : ''} style="width:${w}px"></i>`).join('');
    return `<span class="bk-th bk-th-wall"><span class="bk-th-motif">${bars}</span>` +
      `<span class="bk-th-pop" data-style="${style}"><span class="bk-th-glass" style="-webkit-mask-image:${MINI_MASK};mask-image:${MINI_MASK}"></span>` +
      `<svg class="bk-th-rim" viewBox="0 0 36 48" aria-hidden="true" focusable="false"><path d="${MINI_D}"/></svg>` +
      '<span class="bk-th-lines"><i></i><i></i><i></i></span></span></span>';
  }
  // Glyph previews: MenuBarIconThumbnail (72 %, charging, no animation) and
  // ChargingAnimationThumbnail (35 %, charging, level style, animated), both on white 0.17 at 2×.
  const GLYPH_THUMB = {
    iconStyle: v => ({ variant: 'tray', level: 72, charging: true, low: false, style: v, anim: 'off' }),
    chargeAnim: v => ({ variant: 'tray', level: 35, charging: true, low: false, style: 'level', anim: v }),
  };

  function tilePicker(host, key) {
    const def = PICKERS[key];
    if (!def) throw new Error('tilePicker: unknown key ' + key);
    const el = document.createElement('div');
    el.className = 'bk-tp';
    el.setAttribute('role', 'radiogroup');
    el.style.setProperty('--bk-n', def.options.length);
    el.innerHTML = def.options.map(([v, label]) =>
      `<button type="button" class="bk-tp-opt" role="radio" data-v="${v}" data-bk-al="${label}">` +
      `<span class="bk-tp-ring">${key === 'popupStyle' ? popupThumb(v) : '<span class="bk-th bk-th-dark"><span class="bk-th-glyph"></span></span>'}</span>` +
      `<span class="bk-tp-label" data-bk-t="${label}" aria-hidden="true"></span></button>`).join('');
    const opts = [...el.querySelectorAll('.bk-tp-opt')];
    // Built once; the glyph hosts stay in place for the picker's lifetime.
    if (GLYPH_THUMB[key]) opts.forEach(b => BK.glyph(b.querySelector('.bk-th-glyph'), GLYPH_THUMB[key](b.dataset.v)));

    function render() {
      const cur = BK.store.get()[key];
      el.setAttribute('aria-label', BK.app(def.label));
      opts.forEach(b => {
        const on = b.dataset.v === cur;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      applyText(el);
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('.bk-tp-opt');
      if (b) BK.store.set({ [key]: b.dataset.v });
    });
    el.addEventListener('keydown', e => {
      const i = opts.findIndex(b => b.getAttribute('aria-checked') === 'true');
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? opts.length - 1 : step ? (i + step + opts.length) % opts.length : -1;
      if (to < 0 || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      BK.store.set({ [key]: opts[to].dataset.v });
      opts[to].focus();
    });
    BK.store.subscribe((s, changed) => { if (changed.includes(key)) render(); });
    document.addEventListener('bk-lang', render);
    render();
    host.replaceChildren(el);
    return { el };
  }

  /* ---------- window building blocks (SettingsGroup, SettingsRow) ---------- */
  const sym = (id, tint) => `<span class="bk-row-sym" style="color:${tint}" aria-hidden="true">${BK.icon(id)}</span>`;
  // decorative: the control carries the title as its label, the description as its description
  function row({ icon, tint, title, desc, ctl, decorative }) {
    const did = desc ? nextId('d') : '';
    const label = decorative ? `data-bk-al="${title}"${did ? ` aria-describedby="${did}"` : ''}` : '';
    const control = (ctl || '').replace('<CTL', label);
    return `<div class="bk-row">${sym(icon, tint)}` +
      `<div class="bk-row-text"><div class="bk-row-title" data-bk-t="${title}"${decorative ? ' aria-hidden="true"' : ''}></div>` +
      (desc ? `<div class="bk-row-desc" id="${did}" data-bk-t="${desc}"${decorative ? ' aria-hidden="true"' : ''}></div>` : '') +
      `</div><div class="bk-row-ctl">${control}</div></div>`;
  }
  function group({ title, body, footer, actions }) {
    return '<div class="bk-grp">' +
      (title ? `<div class="bk-grp-title" data-bk-t="${title}"></div>` : '') +
      `<div class="bk-card">${body}</div>` +
      (footer ? `<div class="bk-grp-foot" data-bk-t="${footer}"></div>` : '') +
      (actions ? `<div class="bk-grp-act">${actions}</div>` : '') + '</div>';
  }
  // <CTL marks where row() puts the label of a decorative row
  const toggle = k => `<button type="button" class="bk-sw" role="switch" data-bk-key="${k}" <CTL><span class="bk-sw-k"></span></button>`;
  const popupButton = (name, options) => `<span class="bk-pu"><select class="bk-pu-sel" data-bk-sel="${name}" <CTL>${options}</select>` +
    `<span class="bk-pu-chev" aria-hidden="true">${BK.icon('chevrons')}</span></span>`;
  // opens System Settings in the app: shown, without effect here
  const sysButton = k => `<button type="button" class="bk-btn" aria-disabled="true" data-bk-t="${k}"></button>`;
  const pickerHost = k => `<div class="bk-block"><div class="bk-tp-host" data-picker="${k}"></div></div>`;

  function panes() {
    return {
      general:
        group({ body:
          row({ icon: 'globe', tint: '#0a84ff', title: 'language', decorative: true, ctl: popupButton('lang',
            '<option value="de" data-bk-t="language_name_de"></option><option value="en" data-bk-t="language_name_en"></option>') }) +
          row({ icon: 'loginarrow', tint: '#30d158', title: 'launch_at_login', decorative: true, ctl: toggle('launchAtLogin') }) }) +
        group({ title: 'section_popup', body:
          row({ icon: 'pin', tint: '#ff9f0a', title: 'keep_popover_open', desc: 'keep_popover_open_description', decorative: true, ctl: toggle('keepOpen') }) }),
      appearance:
        group({ title: 'section_popup_style', body: pickerHost('popupStyle') }) +
        group({ title: 'section_menubar_icon', body: pickerHost('iconStyle') +
          row({ icon: 'menubar', tint: '#8e8e93', title: 'apple_battery_title', desc: 'apple_battery_hint', ctl: sysButton('apple_battery_hide_button') }) }) +
        group({ title: 'section_charging_animation', body: pickerHost('chargeAnim'), footer: 'charging_anim_footer' }) +
        '<div class="bk-grp-act"><button type="button" class="bk-btn" data-bk-act="reset" data-bk-t="reset_appearance"></button></div>',
      battery:
        group({ title: 'section_charge', body:
          '<div class="bk-block bk-limit"><div class="bk-limit-head">' + sym('batt75', '#40c8e0') +
            '<div class="bk-row-text" aria-hidden="true"><div class="bk-row-title" data-bk-t="charge_limit"></div><div class="bk-row-desc" data-bk-t="charge_limit_description"></div></div>' +
            '<div class="bk-limit-val" aria-hidden="true"></div></div>' +
            '<input class="bk-rng" type="range" min="80" max="100" step="5" data-bk-al="charge_limit">' +
            `<div class="bk-ticks" aria-hidden="true">${LIMITS.map(() => '<span></span>').join('')}</div></div>` +
          row({ icon: 'leaf', tint: '#30d158', title: 'optimized_charging', ctl: '<span class="bk-row-val" data-bk-t="optimized_charging_on"></span>' }),
          footer: 'optimized_charging_note', actions: sysButton('open_battery_settings') }) +
        group({ title: 'section_notifications', body:
          row({ icon: 'bell', tint: '#ff453a', title: 'notify_low', decorative: true, ctl: toggle('notifyLow') }) +
          row({ icon: 'batt25', tint: '#ff9f0a', title: 'notify_low_threshold', decorative: true, ctl: popupButton('threshold',
            THRESHOLDS.map(v => `<option value="${v}"></option>`).join('')) }) +
          row({ icon: 'bolt', tint: '#30d158', title: 'notify_charge_done', decorative: true, ctl: toggle('notifyDone') }),
          footer: 'notify_lockscreen_hint', actions: sysButton('notify_open_settings') }),
      advanced:
        group({ title: 'section_permissions', body:
          row({ icon: 'lock', tint: '#ff9f0a', title: 'admin_setup_status', desc: 'admin_setup_complete',
            ctl: `<span class="bk-row-ok" aria-hidden="true">${BK.icon('checkcircle')}</span>` }) +
          row({ icon: 'cycle', tint: '#8e8e93', title: 'rerun_setup', ctl: sysButton('setup_run_button') }) }),
      about:
        group({ body: `<div class="bk-block bk-about"><span class="bk-about-icon">${appIcon()}</span>` +
          `<div class="bk-about-name">${APP_NAME}</div><div class="bk-about-ver"></div>` +
          '<div class="bk-about-copy" data-bk-t="copyright_notice"></div></div>' }),
    };
  }

  /* ---------- settings window (SettingsRootView) ---------- */
  function settings(host) {
    const ids = TABS.reduce((m, t) => (m[t.id] = { tab: nextId('tab'), pane: nextId('pane') }, m), {});
    const content = panes();
    const root = document.createElement('div');
    root.className = 'bk-set';
    root.innerHTML = `
      <div class="bk-set-lights" aria-hidden="true"><i class="bk-l-close"></i><i></i><i></i></div>
      <div class="bk-set-side">
        <div class="bk-set-hero" role="img">
          <div class="bk-set-hrow"><div class="bk-set-hglyph"></div>
            <div class="bk-set-hpct" aria-hidden="true"><span class="bk-set-hv"></span><span class="bk-set-hu">%</span></div></div>
          <div class="bk-set-hstat" aria-hidden="true"><span class="bk-set-hsym"></span><span class="bk-set-htext"></span></div>
        </div>
        <div class="bk-set-tabs" role="tablist" data-bk-al="settings">${TABS.map(t =>
          `<button type="button" class="bk-set-tab" role="tab" id="${ids[t.id].tab}" aria-controls="${ids[t.id].pane}" data-tab="${t.id}">` +
          `<span class="bk-set-chip" style="background:${t.tint}" aria-hidden="true">${BK.icon(t.sym)}</span>` +
          `<span class="bk-set-tabt" data-bk-t="${t.key}"></span></button>`).join('')}</div>
        <div class="bk-set-ver">${APP_NAME} ${VERSION}</div>
      </div>
      <div class="bk-set-main">
        <div class="bk-set-title" role="heading" aria-level="3"></div>
        <div class="bk-set-scroll">${TABS.map(t =>
          `<div class="bk-set-pane" role="tabpanel" id="${ids[t.id].pane}" aria-labelledby="${ids[t.id].tab}" tabindex="-1" hidden>${content[t.id]}</div>`).join('')}</div>
      </div>`;
    const q = s => root.querySelector(s);
    const tabs = [...root.querySelectorAll('.bk-set-tab')];
    const paneEls = [...root.querySelectorAll('.bk-set-pane')];
    const tabRow = q('.bk-set-tabs'), scroll = q('.bk-set-scroll'), title = q('.bk-set-title');
    const hero = q('.bk-set-hero'), heroV = q('.bk-set-hv'), heroSym = q('.bk-set-hsym'), heroText = q('.bk-set-htext');
    const rng = q('.bk-rng'), limitVal = q('.bk-limit-val'), ticks = [...root.querySelectorAll('.bk-ticks span')];
    const selLang = q('[data-bk-sel="lang"]'), selThr = q('[data-bk-sel="threshold"]');
    const switches = [...root.querySelectorAll('.bk-sw')];

    // Built once, each into a host that never leaves the window.
    BK.glyph(q('.bk-set-hglyph'), { variant: 'hero', number: false, follow: true, still: true });
    root.querySelectorAll('[data-picker]').forEach(h => tilePicker(h, h.dataset.picker));

    /* navigation */
    let current = null;
    function selectTab(id, focus) {
      const i = TABS.findIndex(t => t.id === id);
      if (i < 0) return;
      const changed = current !== id;
      current = id;
      tabs.forEach((b, k) => {
        b.setAttribute('aria-selected', String(k === i));
        b.tabIndex = k === i ? 0 : -1;
      });
      paneEls.forEach((p, k) => { p.hidden = k !== i; });
      title.dataset.bkT = TABS[i].key;
      title.textContent = BK.app(TABS[i].key);
      // every pane starts at the top, like the ScrollView's .id(tab)
      if (changed) scroll.scrollTop = 0;
      if (narrow) {
        // chip row: bring the chip into view without scrolling the page
        const b = tabs[i], left = b.offsetLeft - 8, right = b.offsetLeft + b.offsetWidth + 8 - tabRow.clientWidth;
        if (tabRow.scrollLeft > left) tabRow.scrollLeft = left;
        else if (tabRow.scrollLeft < right) tabRow.scrollLeft = right;
      }
      if (focus) tabs[i].focus();
    }
    tabRow.addEventListener('click', e => {
      const b = e.target.closest('.bk-set-tab');
      if (b) selectTab(b.dataset.tab);
    });
    tabRow.addEventListener('keydown', e => {
      const i = TABS.findIndex(t => t.id === current);
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : step ? (i + step + TABS.length) % TABS.length : -1;
      if (to < 0 || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      selectTab(TABS[to].id, true);
    });

    /* controls */
    root.addEventListener('click', e => {
      const sw = e.target.closest('.bk-sw');
      if (sw) { const k = sw.dataset.bkKey; BK.store.set({ [k]: !BK.store.get()[k] }); return; }
      const act = e.target.closest('[data-bk-act="reset"]');
      // SettingsManager.resetAppearanceDefaults
      if (act) BK.store.set({ popupStyle: 'frosted', iconStyle: 'level', chargeAnim: 'bounce' });
    });
    selLang.addEventListener('change', () => BK.setLang(selLang.value, true));
    selThr.addEventListener('change', () => BK.store.set({ lowThreshold: +selThr.value }));
    rng.addEventListener('input', () => BK.store.set({ limit: +rng.value }));

    const limitText = v => v >= 100 ? BK.app('charge_limit_off') : L.percent(v, BK.lang);
    function render() {
      const s = BK.store.get(), lang = BK.lang;
      root.dataset.style = s.popupStyle;
      // sidebar hero
      const st = L.status(s), line = L.statusLine(st, lang), pct = Math.round(s.level);
      heroV.textContent = String(pct);
      const sy = L.accentSymbol(st.accent);
      if (heroSym.dataset.sym !== String(sy)) { heroSym.dataset.sym = String(sy); heroSym.innerHTML = sy ? BK.icon(sy) : ''; heroSym.hidden = !sy; }
      heroSym.style.color = L.accentTint(st.accent) || '';
      heroText.textContent = line;
      hero.setAttribute('aria-label', BK.app('hero_accessibility').replace('%d', pct).replace('%@', line));
      // controls; no writes to an open select unless its value changed
      switches.forEach(b => b.setAttribute('aria-checked', String(!!s[b.dataset.bkKey])));
      if (selThr.value !== String(s.lowThreshold)) selThr.value = String(s.lowThreshold);
      if (selThr.disabled !== !s.notifyLow) selThr.disabled = !s.notifyLow;
      if (+rng.value !== s.limit) rng.value = s.limit;
      rng.style.setProperty('--bk-p', (s.limit - 80) / 20);
      rng.setAttribute('aria-valuetext', limitText(s.limit));
      limitVal.textContent = limitText(s.limit);
    }
    // Language-dependent texts: on a language change and once at build, never on a store change.
    function renderText() {
      const lang = BK.lang;
      applyText(root);
      selLang.value = lang;
      [...selThr.options].forEach(o => { o.textContent = L.percent(+o.value, lang); });
      ticks.forEach((t, k) => { t.textContent = limitText(LIMITS[k]); });
      q('.bk-about-ver').textContent = L.t('about_version', lang).replace('%@', VERSION).replace('%@', BUILD);
      render();
    }

    /* narrow container: chip row on top, full width, height by content */
    let narrow = false;
    function setNarrow(w) {
      const next = w > 0 && w < SET.narrowBelow;
      if (next === narrow && root.hasAttribute('data-layout')) return;
      narrow = next;
      root.setAttribute('data-layout', narrow ? 'narrow' : 'wide');
      tabRow.setAttribute('aria-orientation', narrow ? 'horizontal' : 'vertical');
    }
    if (window.ResizeObserver) new ResizeObserver(es => setNarrow(es[0].contentRect.width)).observe(host);

    BK.store.subscribe(render);
    document.addEventListener('bk-lang', renderText);
    renderText();
    setNarrow(host.clientWidth);
    host.appendChild(root);
    setNarrow(host.clientWidth);
    selectTab('general');

    return { el: root, selectTab: id => selectTab(id) };
  }

  /* ---------- notification banner ---------- */
  function banner(host, kind) {
    const el = document.createElement('div');
    el.className = 'bk-ban';
    el.setAttribute('role', 'group');
    el.innerHTML = `<span class="bk-ban-icon">${appIcon()}</span>` +
      '<div class="bk-ban-text"><div class="bk-ban-top"><span class="bk-ban-title"></span><span class="bk-ban-time"></span></div>' +
      '<div class="bk-ban-body"></div></div>';
    const q = s => el.querySelector(s);
    function render() {
      const s = BK.store.get();
      const args = kind === 'low' ? { percent: s.lowThreshold, minutesLeft: Math.round(s.lowThreshold * 6.4) }
        : kind === 'critical' ? { percent: 10 } : { limit: s.limit };
      const a = L.alert(kind === 'low' || kind === 'critical' ? kind : 'limit', args, BK.lang);
      el.setAttribute('aria-label', APP_NAME);
      q('.bk-ban-title').textContent = a.title;
      q('.bk-ban-body').textContent = a.body;
      q('.bk-ban-time').textContent = NOW[BK.lang] || NOW.en;
    }
    BK.store.subscribe((s, changed) => { if (changed.includes('lowThreshold') || changed.includes('limit')) render(); });
    document.addEventListener('bk-lang', render);
    render();
    host.appendChild(el);
    return { el };
  }

  /* ---------- CSS ---------- */
  const FONT = '-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,"Segoe UI",Roboto,sans-serif';
  const SNAPPY = 'cubic-bezier(.3,1.15,.5,1)';
  const SMOOTH = 'cubic-bezier(.25,.1,.25,1)';
  const GLASS = 'background-color:rgba(40,40,46,.62);-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8)';
  const OPAQUE = 'background-color:#1c1c1e;-webkit-backdrop-filter:none;backdrop-filter:none';
  const css = `
  .bk-set,.bk-tp,.bk-ban{--bk-1:rgba(255,255,255,.85);--bk-2:rgba(255,255,255,.55);--bk-3:rgba(255,255,255,.25);
    --bk-q:rgba(255,255,255,.07);--bk-t:rgba(255,255,255,.10);--bk-sep:rgba(255,255,255,.12);--bk-acc:#0a84ff;
    font-family:${FONT};font-size:13px;line-height:16px;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;
    color:var(--bk-1);text-align:left;color-scheme:dark}
  .bk-set,.bk-set *,.bk-tp,.bk-tp *,.bk-ban,.bk-ban *{box-sizing:border-box}
  .bk-set .bk-i{width:100%;height:100%}

  /* window surface: glass (frosted and clear), opaque for classic; radius 26, inset 8 */
  .bk-set{position:relative;display:flex;width:${SET.width}px;height:${SET.height}px;max-width:100%;padding:8px;border-radius:26px;overflow:hidden;
    ${GLASS};
    box-shadow:inset 0 0 0 .5px rgba(255,255,255,.16),inset 0 1px 0 rgba(255,255,255,.10),0 0 0 .5px rgba(0,0,0,.45),
      0 24px 70px rgba(0,0,0,.5),0 6px 18px rgba(0,0,0,.25);
    transition:background-color .35s ${SMOOTH},backdrop-filter .35s ${SMOOTH},-webkit-backdrop-filter .35s ${SMOOTH}}
  .bk-set[data-style="classic"]{background-color:#282828;-webkit-backdrop-filter:blur(0px) saturate(1);backdrop-filter:blur(0px) saturate(1)}
  @supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.bk-set[data-style],.bk-ban{background-color:#1c1c1e}}
  @media (prefers-reduced-transparency:reduce){.bk-set[data-style],.bk-ban{${OPAQUE}}}

  /* traffic lights: leading 20, centre 26 below the top; minimise and zoom are disabled in the app */
  .bk-set-lights{position:absolute;left:20px;top:20px;display:flex;gap:8px;pointer-events:none;z-index:1}
  .bk-set-lights i{display:block;width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.08)}
  .bk-set-lights .bk-l-close{background:#ff5f57;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.2)}

  /* floating sidebar: 196 wide, radius 18, clearance 44 for the lights */
  .bk-set-side{flex:none;width:196px;display:flex;flex-direction:column;gap:14px;padding:44px 10px 12px;border-radius:18px;background:var(--bk-q)}
  .bk-set-hero{display:flex;flex-direction:column;gap:8px;padding:0 8px}
  .bk-set-hrow{display:flex;align-items:center;gap:10px}
  .bk-set-hglyph{flex:none;width:46px;height:35px;display:grid;place-items:center}
  .bk-set-hpct{display:flex;align-items:baseline;gap:1px}
  .bk-set-hv{font-size:20px;line-height:24px;font-weight:600;font-variant-numeric:tabular-nums}
  .bk-set-hu{font-size:13px;line-height:16px;font-weight:500;color:var(--bk-2)}
  .bk-set-hstat{display:flex;align-items:flex-start;gap:4px;min-height:28px;font-size:11px;line-height:14px}
  .bk-set-hsym{flex:none;width:12px;height:12px;margin-top:1px}
  .bk-set-hsym:not([style*="color"]){color:var(--bk-2)}
  .bk-set-htext{min-width:0;color:var(--bk-2);font-variant-numeric:tabular-nums;
    display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
  .bk-set-tabs{display:flex;flex-direction:column;gap:2px}
  .bk-set-tab{display:flex;align-items:center;gap:9px;width:100%;margin:0;padding:6px 8px;border:0;border-radius:10px;background:transparent;
    font:inherit;font-size:13px;line-height:16px;color:var(--bk-1);text-align:left;cursor:default;box-shadow:none;-webkit-appearance:none;appearance:none;
    -webkit-tap-highlight-color:transparent}
  .bk-set-tab[aria-selected="true"]{background:var(--bk-t);font-weight:600}
  .bk-set-chip{flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:7px;color:#fff;
    box-shadow:inset 0 .5px 0 rgba(255,255,255,.25)}
  .bk-set-chip .bk-i{width:12px;height:12px}
  .bk-set-tabt{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bk-set-ver{margin-top:auto;padding:0 8px;font-size:11px;line-height:14px;color:var(--bk-3)}

  /* content: title 20/600, panes as cards */
  .bk-set-main{flex:1;min-width:0;display:flex;flex-direction:column}
  .bk-set-title{padding:16px 20px 12px;font-size:20px;line-height:24px;font-weight:600}
  .bk-set-scroll{flex:1;min-height:0;overflow-y:auto;padding:0 20px 20px;overscroll-behavior:contain;
    scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.25) transparent}
  .bk-set-pane{display:flex;flex-direction:column;gap:16px}
  .bk-set-pane[hidden]{display:none}
  .bk-set-pane:focus{outline:none}

  /* SettingsGroup, SettingsRow */
  .bk-grp{display:flex;flex-direction:column;gap:4px}
  .bk-grp-title{padding:0 4px;font-size:12px;line-height:15px;font-weight:600;color:var(--bk-2)}
  .bk-card{border-radius:14px;background:var(--bk-q)}
  .bk-card>*+*{border-top:.5px solid var(--bk-sep)}
  .bk-grp-foot{padding:0 4px;font-size:10px;line-height:13px;color:var(--bk-2)}
  .bk-grp-act{display:flex;justify-content:flex-end;gap:8px}
  .bk-row{display:flex;flex-wrap:wrap;align-items:center;column-gap:12px;row-gap:8px;min-height:44px;padding:9px 12px}
  .bk-set[data-layout="wide"] .bk-row{flex-wrap:nowrap}
  .bk-row-sym{flex:none;display:grid;place-items:center;width:20px;height:16px}
  .bk-row-sym .bk-i{width:16px;height:16px}
  .bk-row-text{flex:1 1 160px;min-width:0;display:flex;flex-direction:column;gap:2px}
  .bk-row-desc{font-size:12px;line-height:15px;color:var(--bk-2)}
  /* HStack shares the room: a long button label truncates, as in SwiftUI */
  .bk-row-ctl{flex:0 1 auto;min-width:0;max-width:50%;margin-left:auto;display:flex;align-items:center}
  .bk-set[data-layout="narrow"] .bk-row-ctl{max-width:100%}
  .bk-set[data-layout="narrow"] .bk-row-text{flex-basis:96px}
  .bk-row-val{color:var(--bk-2)}
  .bk-row-ok{display:block;width:17px;height:17px;color:#30d158}
  .bk-block{padding:12px}

  /* switch (on: accent) */
  .bk-sw{position:relative;flex:none;width:38px;height:22px;margin:0;padding:0;border:0;border-radius:11px;cursor:pointer;
    background:rgba(255,255,255,.16);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.06),inset 0 1px 2px rgba(0,0,0,.18);
    transition:background-color .2s ${SMOOTH};-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent}
  .bk-sw[aria-checked="true"]{background:var(--bk-acc)}
  .bk-sw-k{position:absolute;left:1px;top:1px;width:20px;height:20px;border-radius:50%;
    background:linear-gradient(#fff,#ececec);box-shadow:0 .5px 0 rgba(0,0,0,.08),0 1px 3px rgba(0,0,0,.35),0 0 0 .5px rgba(0,0,0,.08);
    transition:transform .25s ${SNAPPY}}
  .bk-sw[aria-checked="true"] .bk-sw-k{transform:translateX(16px)}

  /* push and pop-up buttons */
  .bk-btn,.bk-pu-sel{height:24px;margin:0;border:0;border-radius:8px;font:inherit;font-size:13px;line-height:16px;color:var(--bk-1);
    background:rgba(255,255,255,.12);box-shadow:inset 0 .5px 0 rgba(255,255,255,.14),0 .5px 1.5px rgba(0,0,0,.3),0 0 0 .5px rgba(0,0,0,.12);
    -webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent}
  .bk-btn{min-width:0;max-width:100%;padding:0 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:default}
  .bk-btn:not([aria-disabled]):active{background:rgba(255,255,255,.2)}
  .bk-pu{position:relative;display:inline-flex}
  .bk-pu-sel{padding:0 24px 0 10px;cursor:default}
  .bk-pu-sel:disabled{color:var(--bk-3);background:rgba(255,255,255,.06)}
  .bk-pu-sel option{color:#fff;background:#2c2c2e}
  .bk-pu-chev{position:absolute;right:6px;top:5px;width:14px;height:14px;pointer-events:none;color:var(--bk-1)}
  .bk-pu-sel:disabled+.bk-pu-chev{color:var(--bk-3)}

  /* charge limit slider */
  .bk-limit{display:flex;flex-direction:column;gap:8px}
  .bk-limit-head{display:flex;align-items:center;gap:12px}
  .bk-limit-val{flex:none;margin-left:8px;font-weight:600;font-variant-numeric:tabular-nums}
  .bk-rng{--bk-p:0;display:block;width:100%;height:20px;margin:0;background:transparent;cursor:default;-webkit-appearance:none;appearance:none}
  .bk-rng::-webkit-slider-runnable-track{height:4px;border-radius:2px;
    background:linear-gradient(90deg,var(--bk-acc) calc(11px + (100% - 22px) * var(--bk-p)),rgba(255,255,255,.16) 0)}
  .bk-rng::-webkit-slider-thumb{width:22px;height:16px;margin-top:-6px;border:0;border-radius:8px;
    background:linear-gradient(#fff,#ececec);box-shadow:0 .5px 0 rgba(0,0,0,.08),0 1px 3px rgba(0,0,0,.4),0 0 0 .5px rgba(0,0,0,.1);-webkit-appearance:none;appearance:none}
  .bk-rng::-moz-range-track{height:4px;border-radius:2px;background:rgba(255,255,255,.16)}
  .bk-rng::-moz-range-progress{height:4px;border-radius:2px;background:var(--bk-acc)}
  .bk-rng::-moz-range-thumb{width:22px;height:16px;border:0;border-radius:8px;background:linear-gradient(#fff,#ececec);box-shadow:0 1px 3px rgba(0,0,0,.4)}
  .bk-ticks{display:flex;justify-content:space-between;font-size:10px;line-height:13px;color:var(--bk-3);font-variant-numeric:tabular-nums}

  /* about */
  .bk-about{display:flex;flex-direction:column;align-items:center;gap:4px;padding:24px 12px;text-align:center}
  .bk-about-icon{display:block;width:64px;height:64px;margin-bottom:4px}
  .bk-about-icon svg,.bk-ban-icon svg{display:block;width:100%;height:100%}
  .bk-about-name{font-size:15px;line-height:19px;font-weight:600}
  .bk-about-ver{font-size:12px;line-height:15px;color:var(--bk-2);font-variant-numeric:tabular-nums}
  .bk-about-copy{padding-top:4px;font-size:10px;line-height:13px;color:var(--bk-3)}

  /* focus */
  .bk-set-tab:focus-visible,.bk-sw:focus-visible,.bk-btn:focus-visible,.bk-pu-sel:focus-visible,.bk-rng:focus-visible{outline:2px solid #0a84ff;outline-offset:2px}
  .bk-tp-opt:focus-visible{outline:none}
  .bk-tp-opt:focus-visible .bk-tp-ring{outline:2px solid #0a84ff;outline-offset:2px}

  /* touch: 44 px high hit areas, same look. The select grows invisibly; its frame moves to the wrapper. */
  @media (pointer:coarse){
    .bk-sw::after{content:"";position:absolute;left:-3px;right:-3px;top:-11px;bottom:-11px}
    .bk-pu::before{content:"";position:absolute;inset:0;border-radius:8px;pointer-events:none;
      background:rgba(255,255,255,.12);box-shadow:inset 0 .5px 0 rgba(255,255,255,.14),0 .5px 1.5px rgba(0,0,0,.3),0 0 0 .5px rgba(0,0,0,.12)}
    .bk-pu:has(.bk-pu-sel:disabled)::before{background:rgba(255,255,255,.06)}
    .bk-pu:has(.bk-pu-sel:focus-visible)::before{outline:2px solid #0a84ff;outline-offset:2px}
    .bk-pu-sel,.bk-pu-sel:disabled{position:relative;height:44px;margin:-10px 0;background:transparent;box-shadow:none}
    .bk-pu-sel:focus-visible{outline:none}
  }

  /* narrow container: chip row on top, full width, height by content */
  .bk-set[data-layout="narrow"]{width:100%;height:auto;flex-direction:column;gap:8px}
  .bk-set[data-layout="narrow"] .bk-set-side{width:auto;padding:36px 4px 4px;gap:0}
  .bk-set[data-layout="narrow"] .bk-set-hero,.bk-set[data-layout="narrow"] .bk-set-ver{display:none}
  .bk-set[data-layout="narrow"] .bk-set-tabs{flex-direction:row;gap:4px;padding:4px;overflow-x:auto;scrollbar-width:none;overscroll-behavior-x:contain}
  .bk-set[data-layout="narrow"] .bk-set-tabs::-webkit-scrollbar{display:none}
  .bk-set[data-layout="narrow"] .bk-set-tab{flex:none;width:auto;padding:6px 10px 6px 6px}
  .bk-set[data-layout="narrow"] .bk-set-title{padding:8px 8px 12px}
  .bk-set[data-layout="narrow"] .bk-set-scroll{overflow:visible;padding:0 4px 8px}
  .bk-set[data-layout="narrow"] .bk-set-lights{left:16px;top:16px}

  /* TilePicker: thumbnails 56 high, radius 8, ring 2.5 at 2 gap */
  .bk-tp{display:grid;grid-template-columns:repeat(var(--bk-n),minmax(0,1fr));gap:12px}
  .bk-tp-opt{display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:0;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;
    font:inherit;color:inherit;cursor:default;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;
    transition:transform .25s ${SNAPPY}}
  .bk-tp-opt:active{transform:scale(.98)}
  .bk-tp-ring{position:relative;display:block;padding:4.5px;border-radius:10px}
  .bk-tp-ring::after{content:"";position:absolute;inset:0;border-radius:10px;border:2.5px solid var(--bk-acc);opacity:0;pointer-events:none;
    transition:opacity .25s ${SNAPPY}}
  .bk-tp-opt[aria-checked="true"] .bk-tp-ring::after{opacity:1}
  .bk-tp-label{font-size:11px;line-height:14px;text-align:center;color:var(--bk-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bk-tp-opt[aria-checked="true"] .bk-tp-label{color:var(--bk-1)}
  .bk-th{position:relative;display:grid;place-items:center;height:56px;border-radius:8px;overflow:hidden}
  .bk-th::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 .5px var(--bk-sep);pointer-events:none;
    transition:background-color .15s ${SMOOTH}}
  @media (hover:hover){.bk-tp-opt:not([aria-checked="true"]):hover .bk-th::after{background:var(--bk-q)}}
  .bk-th-dark{background:#2b2b2b}
  .bk-th-glyph{width:63px}
  .bk-th-wall{background:linear-gradient(to bottom right,rgb(82,115,242),rgb(158,77,217),rgb(250,140,115))}
  .bk-th-motif{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}
  .bk-th-motif i{display:block;flex:none;height:3px;border-radius:1.5px;background:rgba(255,255,255,.95)}
  .bk-th-motif i.d{height:6px;border-radius:3px;background:rgb(61,64,69)}
  .bk-th-pop{position:relative;width:36px;height:48px}
  .bk-th-glass{position:absolute;inset:0;-webkit-mask-size:100% 100%;mask-size:100% 100%}
  .bk-th-rim{position:absolute;inset:0;width:36px;height:48px;overflow:visible}
  .bk-th-rim path{fill:none;stroke-width:.5}
  .bk-th-pop[data-style="frosted"] .bk-th-glass{background:rgba(40,40,46,.5);-webkit-backdrop-filter:blur(4px) saturate(1.8);backdrop-filter:blur(4px) saturate(1.8)}
  .bk-th-pop[data-style="frosted"] .bk-th-rim path{stroke:rgba(255,255,255,.3)}
  .bk-th-pop[data-style="liquid"] .bk-th-glass{background:rgba(255,255,255,.05);-webkit-backdrop-filter:blur(.6px) saturate(1.4);backdrop-filter:blur(.6px) saturate(1.4)}
  .bk-th-pop[data-style="liquid"] .bk-th-rim path{stroke:rgba(255,255,255,.75);stroke-width:.8}
  .bk-th-pop[data-style="classic"] .bk-th-glass{background:#282828}
  .bk-th-pop[data-style="classic"] .bk-th-rim path{stroke:rgba(255,255,255,.12)}
  @media (prefers-reduced-transparency:reduce){
    .bk-th-pop[data-style="frosted"] .bk-th-glass,.bk-th-pop[data-style="liquid"] .bk-th-glass{background:#3a3a3c;-webkit-backdrop-filter:none;backdrop-filter:none}}
  .bk-th-lines{position:absolute;inset:5px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}
  .bk-th-lines i{display:block;width:24px;height:3.5px;border-radius:1.5px;background:rgba(142,142,147,.65);box-shadow:0 0 .5px rgba(0,0,0,.35)}
  .bk-th-lines i:first-child{width:19px;height:5px;border-radius:2px;background:rgba(142,142,147,.85)}
  .bk-th-lines i:last-child{width:17px}

  /* notification banner: glass, radius 20, icon 38 */
  .bk-ban{display:flex;align-items:center;gap:10px;width:100%;max-width:360px;padding:11px 14px 11px 11px;border-radius:20px;
    ${GLASS};
    box-shadow:inset 0 0 0 .5px rgba(255,255,255,.16),inset 0 1px 0 rgba(255,255,255,.10),0 0 0 .5px rgba(0,0,0,.35),0 10px 30px rgba(0,0,0,.35)}
  .bk-ban-icon{flex:none;width:38px;height:38px}
  .bk-ban-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
  .bk-ban-top{display:flex;align-items:baseline;gap:8px}
  .bk-ban-title{flex:1;min-width:0;font-weight:600}
  .bk-ban-time{flex:none;font-size:11px;line-height:14px;color:var(--bk-2)}
  .bk-ban-body{color:var(--bk-1)}

  @media (prefers-reduced-motion:reduce){
    .bk-sw-k,.bk-tp-opt,.bk-tp-ring::after{transition-duration:.2s;transition-timing-function:ease-in-out}
    .bk-tp-opt:active{transform:none}}`;

  if (!document.getElementById('bk-settings-css')) {
    const st = document.createElement('style');
    st.id = 'bk-settings-css';
    st.textContent = css;
    document.head.appendChild(st);
  }

  BK.settings = settings;
  BK.tilePicker = tilePicker;
  BK.banner = banner;
})();
