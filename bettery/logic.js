// Bettery page logic: app strings, formats and battery rules. Pure, no DOM.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BKLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Verbatim from the app's Localization.swift (placeholders stay in the table).
  const STRINGS = {
  mode_automatic: { de: "Automatisch", en: "Automatic" },
  mode_low_power: { de: "Stromsparen", en: "Low Power" },
  mode_high_power: { de: "Hohe Leistung", en: "High Power" },
  section_energy_mode: { de: "Energiemodus", en: "Energy Mode" },
  quit_app: { de: "Bettery beenden", en: "Quit Bettery" },
  quit_confirm_short: { de: "Beenden", en: "Quit" },
  settings: { de: "Einstellungen", en: "Settings" },
  language: { de: "Sprache", en: "Language" },
  launch_at_login: { de: "Bei der Anmeldung öffnen", en: "Open at Login" },
  charge_limit: { de: "Ladelimit", en: "Charge Limit" },
  charge_limit_description: { de: "Lädt den Akku nur bis zu diesem Wert – schont ihn bei häufigem Netzbetrieb.", en: "Charges the battery only up to this value – gentler on it when often plugged in." },
  open_battery_settings: { de: "Batterie-Einstellungen öffnen …", en: "Open Battery Settings…" },
  cancel: { de: "Abbrechen", en: "Cancel" },
  section_popup_style: { de: "Popup-Stil", en: "Popup Style" },
  panel_style_glass: { de: "Glas", en: "Glass" },
  panel_style_clear: { de: "Klar", en: "Clear" },
  panel_style_classic: { de: "Klassisch", en: "Classic" },
  charging_anim_footer: { de: "Die Animation läuft im Menüleisten-Symbol, solange der Mac lädt.", en: "The animation plays in the menu bar icon while your Mac is charging." },
  tray_icon_level: { de: "Füllstand", en: "Fill Level" },
  tray_icon_filled: { de: "Gefüllt", en: "Filled" },
  charging_anim_off: { de: "Aus", en: "Off" },
  charging_anim_bounce: { de: "Pendeln", en: "Bounce" },
  charging_anim_refill: { de: "Auffüllen", en: "Refill" },
  admin_setup_status: { de: "Energiemodus ohne Passwort", en: "Energy Mode Without Password" },
  admin_setup_complete: { de: "Eingerichtet – nur für die Energiemodus-Befehle.", en: "Set up – only for the energy mode commands." },
  rerun_setup: { de: "Einrichtung erneut ausführen", en: "Run Setup Again" },
  copyright_notice: { de: "Alle Rechte vorbehalten.", en: "All rights reserved." },
  apple_battery_title: { de: "Apple-Batteriesymbol", en: "Apple Battery Icon" },
  apple_battery_hint: { de: "Damit nur Bettery in der Menüleiste erscheint, blende Apples Batteriesymbol in den Systemeinstellungen aus.", en: "To show only Bettery in the menu bar, hide Apple's battery icon in System Settings." },
  apple_battery_hide_button: { de: "In Systemeinstellungen ausblenden …", en: "Hide in System Settings…" },
  section_menubar_icon: { de: "Menüleisten-Symbol", en: "Menu Bar Icon" },
  section_charging_animation: { de: "Ladeanimation", en: "Charging Animation" },
  keep_popover_open: { de: "Popup geöffnet lassen", en: "Keep Popup Open" },
  keep_popover_open_description: { de: "Das Popup schließt sich nicht, wenn du daneben klickst.", en: "The popup stays open when you click elsewhere." },
  section_charge: { de: "Laden", en: "Charging" },
  section_notifications: { de: "Mitteilungen", en: "Notifications" },
  notify_low: { de: "Akku niedrig", en: "Low battery" },
  notify_low_threshold: { de: "Warnen bei", en: "Warn at" },
  notify_charge_done: { de: "Ladelimit erreicht / voll geladen", en: "Charge limit reached / fully charged" },
  notify_lockscreen_hint: { de: "Ob Mitteilungen auf dem Sperrbildschirm erscheinen, legst du in den macOS-Mitteilungseinstellungen fest.", en: "Whether notifications appear on the Lock Screen is set in the macOS notification settings." },
  notify_open_settings: { de: "Mitteilungseinstellungen öffnen …", en: "Open Notification Settings…" },
  section_permissions: { de: "Berechtigungen", en: "Permissions" },
  reset_appearance: { de: "Auf Standard zurücksetzen", en: "Restore Defaults" },
  charge_limit_off: { de: "Aus", en: "Off" },
  optimized_charging: { de: "Optimiertes Laden", en: "Optimized Charging" },
  optimized_charging_on: { de: "Ein", en: "On" },
  optimized_charging_note: { de: "Optimiertes Laden wird von macOS gesteuert.", en: "Optimized charging is managed by macOS." },
  setup_run_button: { de: "Einrichten …", en: "Set Up…" },
  status_on_battery: { de: "Akkubetrieb", en: "On Battery" },
  status_charging: { de: "Lädt", en: "Charging" },
  status_plugged_in: { de: "Am Netzteil", en: "Plugged In" },
  hero_accessibility: { de: "%d Prozent, %@", en: "%d percent, %@" },
  status_time_left: { de: "noch %@ h", en: "%@ h left" },
  status_full_in: { de: "voll in %@ h", en: "full in %@ h" },
  status_calculating: { de: "Berechne …", en: "Calculating…" },
  status_fully_charged: { de: "Voll geladen", en: "Fully Charged" },
  status_held_at: { de: "Gehalten bei %d\u00A0%%", en: "Held at %d%%" },
  status_not_charging: { de: "Lädt nicht", en: "Not Charging" },
  tile_remaining: { de: "Verbleibend", en: "Remaining" },
  tile_charge_power: { de: "Ladeleistung", en: "Charging Power" },
  tile_adapter: { de: "Netzteil", en: "Power Adapter" },
  tile_power_draw: { de: "Verbrauch", en: "Power Draw" },
  tile_health: { de: "Zustand", en: "Health" },
  tile_cycles: { de: "Zyklen", en: "Cycles" },
  tile_temperature: { de: "Temperatur", en: "Temperature" },
  tile_charge_limit: { de: "Ladelimit", en: "Charge Limit" },
  tile_limit_off: { de: "Aus", en: "Off" },
  tile_limit_lower: { de: "Ladelimit senken", en: "Lower charge limit" },
  tile_limit_raise: { de: "Ladelimit erhöhen", en: "Raise charge limit" },
  settings_tab_general: { de: "Allgemein", en: "General" },
  settings_tab_appearance: { de: "Darstellung", en: "Appearance" },
  settings_tab_battery: { de: "Batterie", en: "Battery" },
  settings_tab_advanced: { de: "Erweitert", en: "Advanced" },
  settings_tab_about: { de: "Info", en: "About" },
  section_popup: { de: "Popup", en: "Popup" },
  language_name_de: { de: "Deutsch", en: "Deutsch" },
  language_name_en: { de: "English", en: "English" },
  about_version: { de: "Version %@ (%@)", en: "Version %@ (%@)" },
  alert_low_title: { de: "Akku bei %@", en: "Battery at %@" },
  alert_low_body_time: { de: "Noch etwa %@ h", en: "About %@ h left" },
  alert_low_body_no_time: { de: "Netzteil bald anschließen", en: "Connect power soon" },
  alert_critical_title: { de: "Akku fast leer – %@", en: "Battery almost empty – %@" },
  alert_critical_body: { de: "Netzteil anschließen", en: "Connect power" },
  alert_limit_title: { de: "Ladelimit von %@ erreicht", en: "Charge limit of %@ reached" },
  alert_full_title: { de: "Voll geladen", en: "Fully charged" },
  alert_unplug_body: { de: "Du kannst das Netzteil trennen", en: "You can unplug your Mac" },
  };

  const TINTS = {
    remaining: '#0a84ff', powerDraw: '#ff9f0a', chargePower: '#30d158', adapter: '#30d158',
    health: '#ff375f', cycles: '#bf5af2', temperature: '#ff453a', chargeLimit: '#40c8e0',
  };
  const SYMBOLS = {
    remaining: 'clock', chargePower: 'plug', adapter: 'plug', powerDraw: 'bolt',
    health: 'heart', cycles: 'cycle', temperature: 'thermo', chargeLimit: 'batt75',
  };
  const ACCENT_SYMBOLS = { lowPower: 'leaf', critical: 'warn', charging: 'bolt', pluggedIn: 'plug' };
  const ACCENT_TINTS = { lowPower: '#ffd60a', critical: '#ff453a', charging: '#30d158' };

  function t(key, lang) {
    const entry = STRINGS[key];
    if (!entry) return key;
    return entry[lang] !== undefined ? entry[lang] : entry.de;
  }

  // Replaces %d / %@ in order and %% with a literal percent sign.
  function fmt(template, ...args) {
    let i = 0;
    return template.replace(/%([d@%])/g, (_, c) => (c === '%' ? '%' : String(args[i++])));
  }

  function duration(minutes) {
    return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
  }

  function decimal(value, digits, lang) {
    const text = value.toFixed(digits);
    return lang === 'de' ? text.replace('.', ',') : text;
  }

  function percent(value, lang) {
    return lang === 'de' ? value + ' %' : value + '%';
  }

  function status(state) {
    let accent = 'none';
    if (state.mode === 'lowPower') accent = 'lowPower';
    else if (state.level <= 20) accent = 'critical';
    else if (state.source === 'charging') accent = 'charging';
    else if (state.source === 'plugged') accent = 'pluggedIn';

    if (state.source === 'charging') {
      const detail = state.toFullMin > 0 ? { kind: 'fullIn', minutes: state.toFullMin } : { kind: 'calculating' };
      return { powerState: 'charging', accent, detail, primaryTile: 'chargePower' };
    }
    if (state.source === 'plugged') {
      let detail;
      if (state.level >= 100) detail = { kind: 'fullyCharged' };
      else if (state.limit < 100 && state.level >= state.limit - 1) detail = { kind: 'heldAt', percent: state.limit };
      else detail = { kind: 'notCharging' };
      return { powerState: 'pluggedIn', accent, detail, primaryTile: 'adapter' };
    }
    const detail = state.toEmptyMin > 0 ? { kind: 'timeLeft', minutes: state.toEmptyMin } : { kind: 'calculating' };
    return { powerState: 'battery', accent, detail, primaryTile: 'remaining' };
  }

  function statusLine(st, lang) {
    if (st.powerState === 'battery') return t('status_on_battery', lang);
    const stateKey = st.powerState === 'charging' ? 'status_charging' : 'status_plugged_in';
    const d = st.detail;
    let text;
    switch (d.kind) {
      case 'timeLeft': text = fmt(t('status_time_left', lang), duration(d.minutes)); break;
      case 'fullIn': text = fmt(t('status_full_in', lang), duration(d.minutes)); break;
      case 'calculating': text = t('status_calculating', lang); break;
      case 'fullyCharged': text = t('status_fully_charged', lang); break;
      case 'heldAt': text = fmt(t('status_held_at', lang), d.percent); break;
      default: text = t('status_not_charging', lang);
    }
    return t(stateKey, lang) + ' · ' + text;
  }

  function accentSymbol(accent) {
    return ACCENT_SYMBOLS[accent] || null;
  }

  function accentTint(accent) {
    return ACCENT_TINTS[accent] || null;
  }

  function tiles(state, lang) {
    const st = status(state);
    const kinds = [st.primaryTile, 'powerDraw', 'health', 'cycles', 'temperature', 'chargeLimit'];
    return kinds.map(kind => {
      let label, value = '—', unit = null;
      switch (kind) {
        case 'remaining':
          label = t('tile_remaining', lang);
          if (st.detail.kind === 'timeLeft') { value = duration(st.detail.minutes); unit = 'h'; }
          else value = t('status_calculating', lang);
          break;
        case 'chargePower':
          label = t('tile_charge_power', lang); value = decimal(state.chargeW, 1, lang); unit = 'W'; break;
        case 'adapter':
          label = t('tile_adapter', lang); value = String(state.adapterW); unit = 'W'; break;
        case 'powerDraw':
          label = t('tile_power_draw', lang); value = decimal(state.drawW, 1, lang); unit = 'W'; break;
        case 'health':
          label = t('tile_health', lang); value = String(state.health); unit = '%'; break;
        case 'cycles':
          label = t('tile_cycles', lang); value = String(state.cycles); break;
        case 'temperature':
          label = t('tile_temperature', lang); value = decimal(state.temp, 1, lang); unit = '°C'; break;
        case 'chargeLimit':
          label = t('tile_charge_limit', lang);
          if (state.limit < 100) { value = String(state.limit); unit = '%'; }
          else value = t('tile_limit_off', lang);
          break;
      }
      return { kind, symbol: SYMBOLS[kind], tint: TINTS[kind], label, value, unit };
    });
  }

  function alert(kind, args, lang) {
    if (kind === 'low') {
      const body = args.minutesLeft != null
        ? fmt(t('alert_low_body_time', lang), duration(args.minutesLeft))
        : t('alert_low_body_no_time', lang);
      return { title: fmt(t('alert_low_title', lang), percent(args.percent, lang)), body };
    }
    if (kind === 'critical') {
      return { title: fmt(t('alert_critical_title', lang), percent(args.percent, lang)), body: t('alert_critical_body', lang) };
    }
    // limit: without a limit (100) the Mac is simply fully charged
    const title = args.limit >= 100
      ? t('alert_full_title', lang)
      : fmt(t('alert_limit_title', lang), percent(args.limit, lang));
    return { title, body: t('alert_unplug_body', lang) };
  }

  function scenario(name, state) {
    switch (name) {
      case 'charging': return { source: 'charging', level: Math.min(state.baseLevel, state.limit - 4) };
      case 'plugged': return { source: 'plugged', level: state.limit >= 100 ? 100 : state.limit };
      case 'low': return { source: 'battery', level: 12 };
      default: return { source: 'battery', level: state.baseLevel };
    }
  }

  function scenarioOf(state) {
    return state.source === 'battery' && state.level <= 20 ? 'low' : state.source;
  }

  // ChargeLimitSteps: the system only knows these steps, 100 means no limit. Ascending.
  const LIMIT_STEPS = [80, 85, 90, 95, 100];
  function limitLower(level) {
    const below = LIMIT_STEPS.filter(v => v < level);
    return below.length ? below[below.length - 1] : null;
  }
  function limitHigher(level) {
    const above = LIMIT_STEPS.find(v => v > level);
    return above === undefined ? null : above;
  }

  // A new limit re-applies the current scenario, so the level stays one a Mac can have.
  // On battery the level does not depend on the limit.
  function withLimit(state, limit) {
    if (state.source === 'battery') return { limit };
    return Object.assign({ limit }, scenario(scenarioOf(state), Object.assign({}, state, { limit })));
  }

  function derive(state) {
    return {
      toEmptyMin: Math.round(state.level * 6.4),
      toFullMin: state.level >= state.limit ? 0 : Math.max(4, Math.round((state.limit - state.level) * 1.2)),
    };
  }

  const round1 = v => Math.round(v * 10) / 10;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  function initialState(rand) {
    const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
    const num = (lo, hi) => round1(lo + rand() * (hi - lo));
    const pick = list => list[Math.floor(rand() * list.length)];
    const state = {
      source: rand() < 0.6 ? 'charging' : 'battery',
      mode: 'automatic',
      limit: pick(LIMIT_STEPS),
      health: int(86, 100),
      cycles: int(40, 620),
      temp: num(28.4, 36.2),
      drawW: num(4, 18),
      chargeW: num(18, 62),
      adapterW: pick([35, 70, 96, 140]),
      baseLevel: int(34, 94),
      popupStyle: 'frosted',
      iconStyle: 'level',
      chargeAnim: 'bounce',
      keepOpen: false,
      lowThreshold: 20,
      notifyLow: true,
      notifyDone: true,
      launchAtLogin: true,
    };
    state.level = scenario(state.source, state).level;
    return Object.assign(state, derive(state));
  }

  // Live values: small random steps within the allowed ranges.
  function tick(state, rand) {
    const step = size => (rand() * 2 - 1) * size;
    const patch = { drawW: clamp(round1(state.drawW + step(0.6)), 4, 18) };
    if (state.source === 'charging') {
      patch.chargeW = clamp(round1(state.chargeW + step(1.5)), 18, 62);
      patch.temp = clamp(round1(state.temp + step(0.1)), 28.4, 36.2);
    }
    return patch;
  }

  return {
    STRINGS, TINTS, t, duration, decimal, percent, status, statusLine, accentSymbol, accentTint,
    tiles, alert, scenario, scenarioOf, withLimit, derive, initialState, tick,
    LIMIT_STEPS, limitLower, limitHigher,
  };
});
