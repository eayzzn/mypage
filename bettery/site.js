/* Bettery page: copy (DE/EN), menu bar, hero popup, scenarios, live values and the demos in the
   sections. Needs logic.js, kit.js, popup.js and settings.js loaded first. */
(function () {
  'use strict';

  const L = window.BKLogic;
  const BK = window.BK;

  const DICT = {
    de: {
      skip: 'Zum Inhalt springen',
      // menu bar
      nav_menubar: 'Menüleiste',
      nav_popup: 'Popup',
      nav_energy: 'Energiemodus',
      nav_notifications: 'Mitteilungen',
      nav_settings: 'Einstellungen',
      nav_aria: 'Abschnitte',
      lang_aria: 'Sprache',
      legal_aria: 'Rechtliches',
      // copy deck, spec section 8
      _title: 'Bettery – Dein Akku. In deiner Menüleiste.',
      _desc: 'Bettery zeigt Ladestand, Verbrauch, Zustand und Ladelimit direkt in der Menüleiste deines Macs. Mit Energiemodus-Wechsel und Mitteilungen. Bald verfügbar für macOS.',
      h1: 'Dein Akku.<br>In deiner Menüleiste.',
      lead: 'Bettery sitzt in der Menüleiste deines Macs und zeigt dir, was dein Akku gerade macht. Ein Klick auf das Symbol öffnet das Popup.',
      soon: 'Bald verfügbar für macOS 26',
      try: 'Probier das Popup aus',
      sc_battery: 'Akkubetrieb',
      sc_charging: 'Lädt',
      sc_plugged: 'Am Netzteil',
      sc_low: 'Fast leer',
      hint: 'Alles im Popup lässt sich anklicken.',
      tray_aria: 'Bettery-Popup öffnen oder schließen',
      mb_h: 'Der Ladestand steht im Symbol.',
      mb_p: 'Die Zahl im Akku-Symbol ist dein Ladestand. Die Farbe sagt dir den Rest: Grün lädt, Gelb spart Strom, Rot heißt 20 % oder weniger.',
      mb_s1: 'Lädt',
      mb_s2: 'Stromsparmodus',
      mb_s3: '20 % oder weniger',
      mb_tip: 'Apples eigenes Batteriesymbol blendest du in den Systemeinstellungen aus. Bettery bringt dich mit einem Klick dorthin.',
      pp_h: 'Sechs Werte. Live gemessen.',
      pp_p: 'Solange das Popup offen ist, liest Bettery alle 2,5 Sekunden neu aus. Ohne Terminal, ohne Systembericht.',
      pp_t1: 'Im Akkubetrieb die Restlaufzeit. Am Netzteil zeigt diese Kachel die Ladeleistung oder das Netzteil.',
      pp_t2: 'Was dein Mac gerade zieht, in Watt.',
      pp_t3: 'Wie viel Kapazität dein Akku im Vergleich zu neu noch hat.',
      pp_t4: 'Vollständige Ladezyklen seit dem ersten Tag.',
      pp_t5: 'Direkt aus dem Akku gelesen.',
      pp_t6: 'Bis wohin dein Mac lädt: 80 bis 100 %, in 5er-Schritten. Ein Klick auf die Kachel im Popup, und du stellst es mit − und + um.',
      pp_status_h: 'Die Statuszeile sagt nur, was keine Kachel zeigt.',
      pp_foot: 'Beispielwerte. Bettery zeigt die Werte deines Macs.',
      en_h: 'Energiemodus wechseln. Ohne Systemeinstellungen.',
      en_p: 'Automatisch, Stromsparen oder Hohe Leistung: Ein Klick im Popup genügt. Hohe Leistung erscheint nur auf Macs, die den Modus unterstützen.',
      en_note_h: 'Einmal einrichten, nie wieder Passwort.',
      en_note_p: 'Bettery fragt ein einziges Mal nach Administratorrechten und beschränkt sie auf die Befehle für den Energiemodus.',
      no_h: 'Meldet sich, bevor es knapp wird.',
      no_p: 'Bettery warnt bei niedrigem Akku und sagt Bescheid, wenn das Ladelimit erreicht oder der Akku voll ist. Auf Wunsch auch auf dem Sperrbildschirm.',
      no_l1: 'Die Schwelle wählst du selbst, von 10 bis 30 %.',
      no_l2: 'Bei 10 % kommt eine zweite, dringende Warnung mit Ton.',
      no_l3: 'Jede Meldung kommt pro Lade- oder Entladevorgang nur einmal.',
      se_h: 'Einstellungen aus Glas.',
      se_p: 'Fünf Bereiche in einer Seitenleiste, oben immer dein Akkustand. Was du hier umstellst, ändert diese Seite.',
      sm_h: 'Und die kleinen Dinge.',
      sm1_h: 'Startet mit deinem Mac',
      sm1_p: 'Bei der Anmeldung öffnen: einmal einschalten und vergessen.',
      sm2_h: 'Deutsch und Englisch',
      sm2_p: 'Umschaltbar in den Einstellungen.',
      sm3_h: 'Kein Dock-Icon',
      sm3_p: 'Bettery bleibt in der Menüleiste und nimmt im Dock keinen Platz weg.',
      sm4_h: 'In fünf Schritten eingerichtet',
      sm4_p: 'Ein kurzes Onboarding beim ersten Start, danach läuft alles.',
      sm5_h: 'Bleibt offen, wenn du willst',
      sm5_p: 'Esc oder ein Klick daneben schließt das Popup. Auf Wunsch bleibt es stehen.',
      sm6_h: 'Drei Popup-Stile',
      sm6_p: 'Glas, Klar oder Klassisch ohne Transparenz.',
      end_tag: 'Dein Akku. In deiner Menüleiste.',
      req: 'Erfordert macOS 26 oder neuer. Das Ladelimit erfordert macOS 26.4.',
      by: 'Ein Projekt von <a href="../">eayzzn</a>',
      imprint: 'Impressum',
      privacy: 'Datenschutz',
    },
    en: {
      skip: 'Skip to content',
      // menu bar
      nav_menubar: 'Menu Bar',
      nav_popup: 'Popup',
      nav_energy: 'Energy Mode',
      nav_notifications: 'Notifications',
      nav_settings: 'Settings',
      nav_aria: 'Sections',
      lang_aria: 'Language',
      legal_aria: 'Legal',
      // copy deck, spec section 8
      _title: 'Bettery – Your battery. In your menu bar.',
      _desc: 'Bettery shows charge, power draw, health and charge limit right in your Mac\'s menu bar. With energy mode switching and notifications. Coming soon for macOS.',
      h1: 'Your battery.<br>In your menu bar.',
      lead: 'Bettery sits in your Mac\'s menu bar and shows you what your battery is doing. One click on the icon opens the popup.',
      soon: 'Coming soon for macOS 26',
      try: 'Try the popup',
      sc_battery: 'On battery',
      sc_charging: 'Charging',
      sc_plugged: 'Plugged in',
      sc_low: 'Almost empty',
      hint: 'Everything in the popup is clickable.',
      tray_aria: 'Open or close the Bettery popup',
      mb_h: 'The charge is in the icon.',
      mb_p: 'The number in the battery icon is your charge. The colour tells you the rest: green is charging, yellow is saving power, red means 20% or less.',
      mb_s1: 'Charging',
      mb_s2: 'Low Power Mode',
      mb_s3: '20% or less',
      mb_tip: 'You can hide Apple\'s own battery icon in System Settings. Bettery takes you there with one click.',
      pp_h: 'Six values. Measured live.',
      pp_p: 'While the popup is open, Bettery takes a fresh reading every 2.5 seconds. No Terminal, no System Report.',
      pp_t1: 'On battery, the time left. Plugged in, this tile shows charging power or the adapter.',
      pp_t2: 'What your Mac is drawing right now, in watts.',
      pp_t3: 'How much capacity your battery has left compared with new.',
      pp_t4: 'Full charge cycles since day one.',
      pp_t5: 'Read straight from the battery.',
      pp_t6: 'How far your Mac charges: 80 to 100%, in steps of 5. Click the tile in the popup to change it with − and +.',
      pp_status_h: 'The status line only says what no tile shows.',
      pp_foot: 'Example values. Bettery shows your Mac\'s own numbers.',
      en_h: 'Switch energy mode. Without System Settings.',
      en_p: 'Automatic, Low Power or High Power: one click in the popup is enough. High Power only appears on Macs that support it.',
      en_note_h: 'Set up once, no more passwords.',
      en_note_p: 'Bettery asks for admin rights a single time and limits them to the energy mode commands.',
      no_h: 'Speaks up before it gets tight.',
      no_p: 'Bettery warns you when the battery is low and tells you when the charge limit is reached or the battery is full. On the Lock Screen too, if you like.',
      no_l1: 'You pick the threshold, from 10 to 30%.',
      no_l2: 'At 10%, a second, urgent warning arrives with a sound.',
      no_l3: 'Each message arrives only once per charge or discharge.',
      se_h: 'Settings made of glass.',
      se_p: 'Five sections in a sidebar, with your battery level always on top. What you change here changes this page.',
      sm_h: 'And the little things.',
      sm1_h: 'Starts with your Mac',
      sm1_p: 'Open at login: switch it on once and forget about it.',
      sm2_h: 'English and German',
      sm2_p: 'Switchable in Settings.',
      sm3_h: 'No Dock icon',
      sm3_p: 'Bettery stays in the menu bar and takes no room in your Dock.',
      sm4_h: 'Set up in five steps',
      sm4_p: 'A short onboarding on first launch, then it just runs.',
      sm5_h: 'Stays open if you want',
      sm5_p: 'Esc or a click outside closes the popup. If you prefer, it stays put.',
      sm6_h: 'Three popup styles',
      sm6_p: 'Glass, Clear, or Classic with no transparency.',
      end_tag: 'Your battery. In your menu bar.',
      req: 'Requires macOS 26 or later. Charge limit requires macOS 26.4.',
      by: 'A project by <a href="../">eayzzn</a>',
      imprint: 'Legal notice',
      privacy: 'Privacy',
    },
  };

  const $ = s => document.querySelector(s);
  const bar = $('.menubar'), tray = $('#tray'), hero = $('#top'), host = $('#hero-popup');
  const smooth = () => (BK.reduced.matches ? 'auto' : 'smooth');

  // Headline: one block per sentence. Browsers do not balance lines across a <br>,
  // which left a single word on the last line.
  const h1 = hero.querySelector('h1');
  document.addEventListener('bk-lang', () => {
    h1.innerHTML = h1.innerHTML.split(/<br\s*\/?>/i).map(part => `<span>${part}</span>`).join('');
  });

  BK.init(DICT);

  /* ---------- menu bar clock, macOS format: "Fr. 4. Dez. 23:41" / "Fri Dec 4 11:41 PM" ---------- */
  const WD = { de: ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
  const MON = {
    de: ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  };
  const clockDate = $('#clock-date'), clockTime = $('#clock-time');
  function drawClock() {
    const d = new Date(), h = d.getHours(), min = String(d.getMinutes()).padStart(2, '0');
    if (BK.lang === 'de') {
      clockDate.textContent = `${WD.de[d.getDay()]} ${d.getDate()}. ${MON.de[d.getMonth()]}`;
      clockTime.textContent = `${String(h).padStart(2, '0')}:${min}`;
    } else {
      clockDate.textContent = `${WD.en[d.getDay()]} ${MON.en[d.getMonth()]} ${d.getDate()}`;
      clockTime.textContent = `${h % 12 || 12}:${min} ${h < 12 ? 'AM' : 'PM'}`;
    }
  }
  (function everyMinute() { drawClock(); setTimeout(everyMinute, 60000 - Date.now() % 60000 + 50); })();
  document.addEventListener('bk-lang', drawClock);

  /* ---------- tray icon and the popup hanging from it ---------- */
  // Built once; these hosts stay in the DOM.
  BK.glyph($('#tray-glyph'), { variant: 'tray', follow: true });
  const pop = BK.popup(host, {
    open: false,
    onSettings: () => go('#settings'),
    onQuit: () => setOpen(false),   // the page cannot quit, so the popup closes
  });

  let staged = true;   // the opening on page load is still to come; any open or close before it cancels it
  function setOpen(next, animate) {
    staged = false;
    const hadFocus = pop.el.contains(document.activeElement);
    pop.setOpen(next, animate);
    tray.setAttribute('aria-expanded', String(next));
    if (!next && hadFocus) tray.focus();   // closing must not drop keyboard focus
  }

  // Centre the popup under the tray icon, keep it inside the content column, point the arrow at the icon.
  const heroWrap = hero.querySelector('.wrap');
  let placed = '', popH = '';
  function place() {
    const wrap = heroWrap.getBoundingClientRect(), t = tray.getBoundingClientRect(), cs = getComputedStyle(heroWrap);
    const width = pop.el.offsetWidth;   // the popup is a fixed 320 wide
    let lo = wrap.left + parseFloat(cs.paddingLeft), hi = wrap.right - parseFloat(cs.paddingRight);
    if (hi - lo < width) {
      // content column narrower than the popup: 8 px inside the page edge, centred below 336 px
      const margin = Math.max(0, Math.min(8, (wrap.width - width) / 2));
      lo = wrap.left + margin; hi = wrap.right - margin;
    }
    const centre = t.left + t.width / 2;
    const left = Math.min(Math.max(Math.round(centre - width / 2), Math.ceil(lo)), Math.floor(hi - width));
    const key = left + ' ' + centre + ' ' + hero.getBoundingClientRect().left;
    if (key !== placed) {
      placed = key;
      host.style.left = left - hero.getBoundingClientRect().left + 'px';
      pop.setArrowX(centre - left);
    }
    const h = pop.el.offsetHeight + 'px';
    if (h !== popH) hero.style.setProperty('--pop-h', popH = h);   // room above the text on narrow screens
  }
  // one run per frame, however many events ask for it
  let placing = false;
  const schedulePlace = () => { if (!placing) { placing = true; requestAnimationFrame(() => { placing = false; place(); }); } };
  addEventListener('resize', schedulePlace);
  document.addEventListener('bk-lang', schedulePlace);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedulePlace);
  // the clock changes width every now and then, which moves the tray
  if (window.ResizeObserver) { const ro = new ResizeObserver(schedulePlace); ro.observe($('.mb-status')); ro.observe(pop.el); }
  place();

  // In view while a good part of the popup shows below the menu bar.
  const popupInView = () => host.getBoundingClientRect().bottom > bar.offsetHeight + 120;

  // Scrolls up if needed, then opens the popup. Changes nothing else.
  function openPopup() {
    const open = () => { if (!pop.isOpen()) setOpen(true); };
    if (scrollY < 2) { open(); return; }
    let timer = 0;
    const arrived = () => { if (scrollY < 2) finish(); };
    // The timer covers a scroll that never reports the top; it opens nothing the visitor scrolled away from.
    const finish = () => { removeEventListener('scroll', arrived); clearTimeout(timer); if (scrollY < 2 || popupInView()) open(); };
    addEventListener('scroll', arrived, { passive: true });
    timer = setTimeout(finish, 1500);
    scrollTo({ top: 0, behavior: smooth() });
  }

  tray.addEventListener('click', () => {
    if (popupInView()) setOpen(!pop.isOpen()); else openPopup();
  });
  // A click on the desk beside the popup closes it; the scenario switches do not.
  hero.addEventListener('click', e => {
    if (!pop.isOpen() || BK.store.get().keepOpen) return;
    if (pop.el.contains(e.target) || e.target.closest('.try')) return;
    setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !pop.isOpen() || BK.store.get().keepOpen) return;
    // also when the popup has scrolled out of view but still holds the focus
    if (popupInView() || pop.el.contains(document.activeElement)) setOpen(false);
  });

  /* ---------- scenarios ---------- */
  const scenarios = $('#scenarios'), radios = [...scenarios.querySelectorAll('[role="radio"]')];
  function drawScenario() {
    const current = BK.currentScenario();
    for (const r of radios) {
      const on = r.dataset.scenario === current;
      r.setAttribute('aria-checked', String(on));
      r.tabIndex = on ? 0 : -1;
    }
  }
  // A scenario shows in the popup, so it opens if it is closed.
  function pickScenario(name) {
    BK.scenario(name);
    if (!pop.isOpen()) { if (popupInView()) setOpen(true); else openPopup(); }
  }
  scenarios.addEventListener('click', e => {
    const r = e.target.closest('[role="radio"]');
    if (r) pickScenario(r.dataset.scenario);
  });
  scenarios.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const i = radios.findIndex(r => r.getAttribute('aria-checked') === 'true');
    const next = radios[(i + step + radios.length) % radios.length];
    pickScenario(next.dataset.scenario);
    next.focus();
  });
  BK.store.subscribe(drawScenario);
  drawScenario();

  /* ---------- live values: only while someone can see them move ---------- */
  // the popup itself, or the tile grid of the Popup section
  let heroVisible = true, gridVisible = false;
  const grid = $('#popup .tile-grid');
  if (window.IntersectionObserver) {
    const seen = new IntersectionObserver(es => {
      for (const e of es) { if (e.target === hero) heroVisible = e.isIntersecting; else gridVisible = e.isIntersecting; }
    });
    seen.observe(hero);
    seen.observe(grid);
  }
  setInterval(() => {
    if (!pop.isOpen() || !(heroVisible || gridVisible) || document.hidden || BK.reduced.matches) return;
    BK.store.set(L.tick(BK.store.get(), Math.random));
  }, 2500);

  /* ---------- sections: every demo is built once and then updated in place ---------- */
  const all = s => [...document.querySelectorAll(s)];
  // App strings outside the kit's own components
  const drawAppText = () => all('[data-app]').forEach(el => { el.textContent = BK.app(el.dataset.app); });
  all('[data-sym]').forEach(el => { el.innerHTML = BK.icon(el.dataset.sym); });

  // Menu bar: three fixed states of the icon. They follow the icon settings, not the scenario.
  const STATES = [
    { key: 'mb_s1', level: 58, charging: true, low: false },
    { key: 'mb_s2', level: 46, charging: false, low: true },
    { key: 'mb_s3', level: 12, charging: false, low: false },
  ];
  const iconSettings = s => ({ style: s.iconStyle, anim: s.chargeAnim });
  $('#demo-menubar').innerHTML = '<div class="states">' + STATES.map(st =>
    `<figure class="state"><div class="state-glyph"></div><figcaption data-i18n="${st.key}">${BK.t(st.key)}</figcaption></figure>`).join('') + '</div>';
  const stateGlyphs = all('.state-glyph').map((el, i) => BK.glyph(el, Object.assign({
    variant: 'tray', level: STATES[i].level, charging: STATES[i].charging, low: STATES[i].low,
  }, iconSettings(BK.store.get()))));

  $('#demo-pickers').innerHTML =
    '<div class="picker"><h3 data-app="section_menubar_icon"></h3><div class="picker-host" data-pick="iconStyle"></div></div>' +
    '<div class="picker"><h3 data-app="section_charging_animation"></h3><div class="picker-host" data-pick="chargeAnim"></div>' +
    '<p class="small" data-app="charging_anim_footer"></p></div>';
  all('[data-pick]').forEach(el => BK.tilePicker(el, el.dataset.pick));

  // Popup: the six tiles with the values of the shared state. Each block is replaced as a whole.
  const tileHosts = all('#popup .tile-live'), tileDrawn = [];
  function drawTiles() {
    L.tiles(BK.store.get(), BK.lang).forEach((tile, i) => {
      const html = BK.tileHTML(tile);
      if (tileDrawn[i] !== html) tileHosts[i].innerHTML = tileDrawn[i] = html;
    });
  }

  // Four example status lines from fixed states; the one the popup shows right now is marked.
  // The held-at example uses the current limit, so the marked line reads like the popup (80 while the limit is off).
  const examples = limit => {
    const held = limit < 100 ? limit : 80;
    return [
      { source: 'battery', level: 64, limit: 80, toEmptyMin: 410 },
      { source: 'charging', level: 45, limit: 80, toFullMin: 42 },
      { source: 'plugged', level: held, limit: held },
      { source: 'plugged', level: 100, limit: 100 },
    ].map(s => L.status(Object.assign({ mode: 'automatic' }, s)));
  };
  // On battery and while charging the line has one form; plugged in it depends on the detail.
  const statusKind = st => (st.powerState === 'pluggedIn' ? st.detail.kind : st.powerState);
  $('#demo-popup').innerHTML = '<ul class="status-list">' + examples(BK.store.get().limit).map(st => {
    const sym = L.accentSymbol(st.accent), tint = L.accentTint(st.accent);
    return '<li>' + (sym ? `<span class="status-sym"${tint ? ` style="color:${tint}"` : ''} aria-hidden="true">${BK.icon(sym)}</span>` : '') +
      '<span class="status-text"></span></li>';
  }).join('') + '</ul>';
  const statusItems = all('.status-list li');
  function drawStatus() {
    const s = BK.store.get(), now = statusKind(L.status(s)), ex = examples(s.limit);
    statusItems.forEach((li, i) => {
      li.querySelector('.status-text').textContent = L.statusLine(ex[i], BK.lang);
      if (statusKind(ex[i]) === now) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current');
    });
  }

  // Energy mode: the popup's own picker, large, under a glyph that takes on the mode's colour.
  $('#demo-energy').innerHTML = '<div class="energy-glyph"></div><div class="energy-picker"></div>';
  BK.glyph($('.energy-glyph'), { variant: 'hero', follow: true, number: false, crop: true });
  BK.modePicker($('.energy-picker'), { size: 'large' });

  // Notifications: "Warn at" like the row in the app's settings, and the three banners on a piece of desk.
  const THRESHOLDS = [10, 15, 20, 25, 30];
  $('#demo-threshold').innerHTML =
    `<span class="sym sym--orange" aria-hidden="true">${BK.icon('batt25')}</span><label for="warn-at" data-app="notify_low_threshold"></label>` +
    `<span class="select"><select id="warn-at">${THRESHOLDS.map(v => `<option value="${v}"></option>`).join('')}</select>` +
    `<span class="select-chev" aria-hidden="true">${BK.icon('chevrons')}</span></span>`;
  const warnAt = $('#warn-at');
  warnAt.addEventListener('change', () => BK.store.set({ lowThreshold: +warnAt.value }));
  const drawThresholdText = () => { for (const o of warnAt.options) o.textContent = L.percent(+o.value, BK.lang); };
  $('#demo-notifications').innerHTML = '<div class="note-desk"><div class="note-slot"></div><div class="note-slot"></div><div class="note-slot"></div></div>';
  const slots = all('.note-slot');
  slots.forEach((slot, i) => BK.banner(slot, ['low', 'critical', 'limit'][i]));
  // Like the app: no low or critical warning while "Low battery" is off, no done message while its switch is off,
  // and at a threshold of 10 only the critical one (BatteryAlert.swift).
  function drawThreshold() {
    const s = BK.store.get();
    if (warnAt.value !== String(s.lowThreshold)) warnAt.value = String(s.lowThreshold);
    if (warnAt.disabled !== !s.notifyLow) warnAt.disabled = !s.notifyLow;
    slots[0].hidden = !s.notifyLow || s.lowThreshold === 10;
    slots[1].hidden = !s.notifyLow;
    slots[2].hidden = !s.notifyDone;
  }

  // Settings: the window stands on the desk and writes to the same store as everything above.
  BK.settings($('#demo-settings'));

  BK.store.subscribe((s, changed) => {
    drawTiles();
    drawStatus();
    if (['lowThreshold', 'notifyLow', 'notifyDone'].some(k => changed.includes(k))) drawThreshold();
    if (changed.includes('iconStyle') || changed.includes('chargeAnim')) for (const g of stateGlyphs) g.set(iconSettings(s));
  });
  const drawSections = () => { drawAppText(); drawTiles(); drawStatus(); drawThresholdText(); drawThreshold(); };
  document.addEventListener('bk-lang', drawSections);
  drawSections();

  /* ---------- in-page links: scroll smoothly and land below the menu bar ---------- */
  function go(hash) {
    const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!target) return;
    const top = target === hero ? 0 : target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(target).scrollMarginTop);
    scrollTo({ top, behavior: smooth() });
    history.replaceState(null, '', hash);
    target.focus({ preventScroll: true });   // Tab continues from the section
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });

  /* ---------- on scroll: glass menu bar, active menu title ---------- */
  const links = [...document.querySelectorAll('.mb-link')];
  const linked = links.map(a => document.getElementById(a.getAttribute('href').slice(1)));
  let queued = false;
  function onScroll() {
    queued = false;
    bar.classList.toggle('is-glass', scrollY > 8);
    const mid = innerHeight / 2;
    links.forEach((a, i) => {
      const r = linked[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- closing ---------- */
  BK.glyph($('#end-glyph'), { level: 100, charging: true });

  // The one staged moment: the popup opens from the tray once the page stands.
  if (BK.reduced.matches || scrollY > 8) setOpen(true, false);
  else setTimeout(() => { if (staged) setOpen(true); }, 450);

  window.SITE = { go, openPopup };
})();
