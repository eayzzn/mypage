/* Bettery page: copy (DE/EN), header, the hero screen with the live popup, and the pictures in the
   chapters and tiles. Needs logic.js, kit.js, popup.js and settings.js loaded first. */
(function () {
  'use strict';

  const L = window.BKLogic;
  const BK = window.BK;

  const DICT = {
    de: {
      skip: 'Zum Inhalt springen',
      nav_features: 'Funktionen',
      nav_aria: 'Abschnitte',
      lang_aria: 'Sprache',
      legal_aria: 'Rechtliches',
      _title: 'Bettery – Dein Akku. In deiner Menüleiste.',
      _desc: 'Bettery zeigt Ladestand, Verbrauch, Zustand und Ladelimit direkt in der Menüleiste deines Macs. Mit Energiemodus-Wechsel und Mitteilungen. Bald verfügbar für macOS.',
      h1: 'Dein Akku.<br>In deiner <mark>Menüleiste.</mark>',
      soon: 'Bald verfügbar für macOS 26',
      soon_short: 'Bald verfügbar',
      req_short: 'Erfordert macOS 26 oder neuer',
      hint: 'Das Popup ist live. Klick dich durch.',
      tray_aria: 'Bettery-Popup öffnen oder schließen',
      mb_eyebrow: 'Menüleiste',
      mb_h: 'Der Ladestand steht im Symbol.',
      mb_p: 'Die Zahl ist dein Ladestand, die Farbe sagt den Rest: Grün lädt, Gelb spart Strom, Rot heißt 20&nbsp;% oder weniger.',
      mb_s1: 'Lädt',
      mb_s2: 'Stromsparmodus',
      mb_s3: '20&nbsp;% oder weniger',
      pp_eyebrow: 'Popup',
      pp_h: 'Sechs Werte. Live gemessen.',
      pp_p: 'Solange das Popup offen ist, liest Bettery alle 2,5&nbsp;Sekunden neu aus. Ohne Terminal, ohne Systembericht.',
      pp_t1: 'Restlaufzeit im Akkubetrieb, Ladeleistung am Netzteil.',
      pp_t2: 'Was dein Mac gerade zieht, in Watt.',
      pp_t3: 'Kapazität im Vergleich zu neu.',
      pp_t4: 'Vollständige Ladezyklen seit dem ersten Tag.',
      pp_t5: 'Direkt aus dem Akku gelesen.',
      pp_t6: 'Bis wohin dein Mac lädt.',
      pp_foot: 'Beispielwerte. Bettery zeigt die Werte deines Macs.',
      more_h: 'Mehr als Zahlen.',
      b_energy: '<strong>Energiemodus wechseln.</strong> Automatisch, Stromsparen oder Hohe Leistung, mit einem Klick im Popup.',
      b_notify: '<strong>Meldet sich, bevor es knapp wird.</strong> Bei niedrigem Akku, bei 10&nbsp;% noch einmal mit Ton, und wenn das Ladelimit erreicht ist.',
      b_settings: '<strong>Einstellungen aus Glas.</strong> Fünf Bereiche in einer Seitenleiste, oben immer dein Akkustand.',
      b_limit: '<strong>Ladelimit setzen.</strong> Bis wohin dein Mac lädt: 80 bis 100&nbsp;%, in 5er-Schritten.',
      sm_h: 'Und die kleinen Dinge.',
      sm1_h: 'Startet mit deinem Mac',
      sm2_h: 'Deutsch und Englisch',
      sm3_h: 'Kein Dock-Icon',
      sm4_h: 'In fünf Schritten eingerichtet',
      sm5_h: 'Bleibt offen, wenn du willst',
      sm6_h: 'Drei Popup-Stile',
      sm7_h: 'Passwort nur einmal nötig',
      sm8_h: 'Gebaut für macOS 26',
      req: 'Erfordert macOS 26 oder neuer. Das Ladelimit erfordert macOS 26.4.',
      by: 'Ein Projekt von <a href="../">eayzzn</a>',
      imprint: 'Impressum',
      privacy: 'Datenschutz',
    },
    en: {
      skip: 'Skip to content',
      nav_features: 'Features',
      nav_aria: 'Sections',
      lang_aria: 'Language',
      legal_aria: 'Legal',
      _title: 'Bettery – Your battery. In your menu bar.',
      _desc: 'Bettery shows charge, power draw, health and charge limit right in your Mac\'s menu bar. With energy mode switching and notifications. Coming soon for macOS.',
      h1: 'Your battery.<br>In your <mark>menu bar.</mark>',
      soon: 'Coming soon for macOS 26',
      soon_short: 'Coming soon',
      req_short: 'Requires macOS 26 or later',
      hint: 'The popup is live. Click around.',
      tray_aria: 'Open or close the Bettery popup',
      mb_eyebrow: 'Menu bar',
      mb_h: 'The charge is in the icon.',
      mb_p: 'The number is your charge, the colour tells you the rest: green is charging, yellow is saving power, red means 20% or less.',
      mb_s1: 'Charging',
      mb_s2: 'Low Power Mode',
      mb_s3: '20% or less',
      pp_eyebrow: 'Popup',
      pp_h: 'Six values. Measured live.',
      pp_p: 'While the popup is open, Bettery takes a fresh reading every 2.5&nbsp;seconds. No Terminal, no System Report.',
      pp_t1: 'Time left on battery, charging power when plugged in.',
      pp_t2: 'What your Mac is drawing right now, in watts.',
      pp_t3: 'Capacity compared with new.',
      pp_t4: 'Full charge cycles since day one.',
      pp_t5: 'Read straight from the battery.',
      pp_t6: 'How far your Mac charges.',
      pp_foot: 'Example values. Bettery shows your Mac\'s own numbers.',
      more_h: 'More than numbers.',
      b_energy: '<strong>Switch energy mode.</strong> Automatic, Low Power or High Power, with one click in the popup.',
      b_notify: '<strong>Speaks up before it gets tight.</strong> When the battery is low, again at 10% with a sound, and when the charge limit is reached.',
      b_settings: '<strong>Settings made of glass.</strong> Five sections in a sidebar, with your battery level always on top.',
      b_limit: '<strong>Set a charge limit.</strong> How far your Mac charges: 80 to 100%, in steps of 5.',
      sm_h: 'And the little things.',
      sm1_h: 'Starts with your Mac',
      sm2_h: 'English and German',
      sm3_h: 'No Dock icon',
      sm4_h: 'Set up in five steps',
      sm5_h: 'Stays open if you want',
      sm6_h: 'Three popup styles',
      sm7_h: 'Password needed only once',
      sm8_h: 'Built for macOS 26',
      req: 'Requires macOS 26 or later. Charge limit requires macOS 26.4.',
      by: 'A project by <a href="../">eayzzn</a>',
      imprint: 'Legal notice',
      privacy: 'Privacy',
    },
  };

  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const top = $('.top'), tray = $('#tray'), hero = $('#top'), screen = $('#screen'), host = $('#hero-popup');
  const smooth = () => (BK.reduced.matches ? 'auto' : 'smooth');

  // Headline: one block per sentence. Browsers do not balance lines across a <br>,
  // which left a single word on the last line.
  const h1 = hero.querySelector('h1');
  document.addEventListener('bk-lang', () => {
    h1.innerHTML = h1.innerHTML.split(/<br\s*\/?>/i).map(part => `<span>${part}</span>`).join('');
  });

  BK.init(DICT);
  all('[data-sym]').forEach(el => { el.innerHTML = BK.icon(el.dataset.sym); });

  /* ---------- the screen's clock, macOS format: "Fr. 4. Dez. 23:41" / "Fri Dec 4 11:41 PM" ---------- */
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

  // Centre the popup under the tray icon, keep it inside the screen, point the arrow at the icon.
  // A screen narrower than the popup (the smallest phones) shows it a little smaller.
  const EDGE = 10;
  let placed = '', popH = '';
  function place() {
    const s = screen.getBoundingClientRect(), t = tray.getBoundingClientRect();
    const width = pop.el.offsetWidth;   // the popup is a fixed 320 wide
    const scale = Math.min(1, (s.width - 2 * EDGE) / width), shown = width * scale;
    const centre = t.left + t.width / 2;
    const left = Math.min(Math.max(centre - shown / 2, s.left + EDGE), s.right - EDGE - shown);
    const key = [left - s.left, centre - left, scale].map(n => n.toFixed(2)).join(' ');
    if (key !== placed) {
      placed = key;
      // the host stays 320 wide and scales around its top centre
      host.style.left = Math.round(left - s.left - (width - shown) / 2) + 'px';
      host.style.transform = scale < 1 ? `scale(${scale.toFixed(4)})` : '';
      pop.setArrowX((centre - left) / scale);
    }
    const h = Math.ceil(pop.el.offsetHeight * scale) + 'px';
    if (h !== popH) screen.style.setProperty('--pop-h', popH = h);   // the screen is as tall as its popup needs
  }
  // one run per frame, however many events ask for it
  let placing = false;
  const schedulePlace = () => { if (!placing) { placing = true; requestAnimationFrame(() => { placing = false; place(); }); } };
  addEventListener('resize', schedulePlace);
  document.addEventListener('bk-lang', schedulePlace);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedulePlace);
  // the clock changes width every now and then, which moves the tray
  if (window.ResizeObserver) { const ro = new ResizeObserver(schedulePlace); ro.observe($('.screen-bar')); ro.observe($('.clock')); ro.observe(pop.el); }
  place();

  tray.addEventListener('click', () => setOpen(!pop.isOpen()));
  // A click on the desk beside the popup closes it.
  screen.addEventListener('click', e => {
    if (!pop.isOpen() || BK.store.get().keepOpen) return;
    if (pop.el.contains(e.target) || tray.contains(e.target)) return;
    setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !pop.isOpen() || BK.store.get().keepOpen) return;
    // only while the popup is what the visitor is looking at or working in
    const r = screen.getBoundingClientRect();
    if ((r.bottom > top.offsetHeight + 120 && r.top < innerHeight) || pop.el.contains(document.activeElement)) setOpen(false);
  });

  /* ---------- live values: only while someone can see them move ---------- */
  // the popup itself, or the tile grid of the Popup chapter
  let screenVisible = true, gridVisible = false;
  const grid = $('#popup .tile-grid');
  if (window.IntersectionObserver) {
    const seen = new IntersectionObserver(es => {
      for (const e of es) { if (e.target === screen) screenVisible = e.isIntersecting; else gridVisible = e.isIntersecting; }
    });
    seen.observe(screen);
    seen.observe(grid);
  }
  setInterval(() => {
    if (!pop.isOpen() || !(screenVisible || gridVisible) || document.hidden || BK.reduced.matches) return;
    BK.store.set(L.tick(BK.store.get(), Math.random));
  }, 2500);

  /* ---------- pictures: each is built once and then updated in place ---------- */
  // Menu bar: three fixed states of the icon.
  const STATES = [
    { key: 'mb_s1', level: 58, charging: true, low: false },
    { key: 'mb_s2', level: 46, charging: false, low: true },
    { key: 'mb_s3', level: 12, charging: false, low: false },
  ];
  $('#demo-menubar').innerHTML = '<div class="states">' + STATES.map(st =>
    `<figure class="state"><div class="state-glyph"></div><figcaption data-i18n="${st.key}">${BK.t(st.key)}</figcaption></figure>`).join('') + '</div>';
  all('.state-glyph').forEach((el, i) => BK.glyph(el, {
    variant: 'tray', level: STATES[i].level, charging: STATES[i].charging, low: STATES[i].low,
  }));

  // Popup: the six tiles with the values of the shared state. Each block is replaced as a whole.
  const tileHosts = all('#popup .tile-live'), tileDrawn = [];
  function drawTiles() {
    L.tiles(BK.store.get(), BK.lang).forEach((tile, i) => {
      const html = BK.tileHTML(tile);
      if (tileDrawn[i] !== html) tileHosts[i].innerHTML = tileDrawn[i] = html;
    });
  }

  // Energy mode: the popup's own picker, large, under a glyph that takes on the mode's colour.
  $('#demo-energy').innerHTML = '<div class="energy-art"><div class="energy-glyph"></div><div class="energy-picker"></div></div>';
  BK.glyph($('.energy-glyph'), { variant: 'hero', follow: true, number: false, crop: true });
  BK.modePicker($('.energy-picker'), { size: 'large' });

  // Notifications: the three banners.
  $('#demo-notifications').innerHTML = '<div class="note-stack"><div class="note-slot"></div><div class="note-slot"></div><div class="note-slot"></div></div>';
  all('.note-slot').forEach((slot, i) => BK.banner(slot, ['low', 'critical', 'limit'][i]));

  // Settings: the window on its Appearance pane, shown as a picture. It reads the same state as the popup.
  $('#demo-settings').innerHTML = '<div class="set-crop"></div>';
  BK.settings($('.set-crop')).selectTab('appearance');

  // Charge limit: the tile's value, large, above the five steps it can take.
  $('#demo-limit').innerHTML = '<div class="limit-art"><div class="limit-head"><span class="sym"></span><span class="limit-label"></span></div>' +
    '<div class="limit-now"><span class="limit-v"></span><span class="limit-u"></span></div>' +
    '<ol class="limit-steps">' + L.LIMIT_STEPS.map(() => '<li></li>').join('') + '</ol></div>';
  const limitSym = $('.limit-head .sym'), limitLabel = $('.limit-label'), limitV = $('.limit-v'), limitU = $('.limit-u'), limitSteps = all('.limit-steps li');
  function drawLimit() {
    const s = BK.store.get(), tile = L.tiles(s, BK.lang).find(t => t.kind === 'chargeLimit');
    if (!limitSym.firstChild) { limitSym.innerHTML = BK.icon(tile.symbol); limitSym.style.color = tile.tint || ''; }
    limitLabel.textContent = tile.label;
    limitV.textContent = tile.value;
    limitU.textContent = tile.unit || '';
    limitSteps.forEach((li, i) => {
      const v = L.LIMIT_STEPS[i];
      li.textContent = v < 100 ? String(v) : BK.app('tile_limit_off');
      li.toggleAttribute('data-on', v === s.limit);
    });
  }

  const drawPictures = () => { drawTiles(); drawLimit(); };
  BK.store.subscribe(drawPictures);
  document.addEventListener('bk-lang', drawPictures);
  drawPictures();

  /* ---------- in-page links: scroll smoothly and land below the header ---------- */
  function go(hash) {
    const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (!target) return;
    const y = target === hero ? 0 : target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(target).scrollMarginTop);
    scrollTo({ top: y, behavior: smooth() });
    history.replaceState(null, '', hash);
    target.focus({ preventScroll: true });   // Tab continues from the section
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });

  /* ---------- on scroll: the header turns to glass ---------- */
  let queued = false;
  function onScroll() { queued = false; top.classList.toggle('is-scrolled', scrollY > 8); }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // The one staged moment: the popup opens from the tray once the page stands.
  if (BK.reduced.matches || scrollY > 8) setOpen(true, false);
  else setTimeout(() => { if (staged) setOpen(true); }, 700);

  window.SITE = { go };
})();
