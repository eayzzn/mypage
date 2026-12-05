const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const L = require('../../bettery/logic.js');

const NB = ' ';
const base = { level: 76, baseLevel: 76, source: 'battery', mode: 'automatic', limit: 80, health: 94, cycles: 212,
  temp: 31.4, drawW: 8.64, chargeW: 42.3, adapterW: 70, toFullMin: 42, toEmptyMin: 553, lowThreshold: 20 };
const S = p => Object.assign({}, base, p);

test('formats', () => {
  assert.equal(L.duration(553), '9:13');
  assert.equal(L.duration(65), '1:05');
  assert.equal(L.duration(0), '0:00');
  assert.equal(L.decimal(8.64, 1, 'de'), '8,6');
  assert.equal(L.decimal(8.64, 1, 'en'), '8.6');
  assert.equal(L.percent(80, 'de'), `80${NB}%`);
  assert.equal(L.percent(80, 'en'), '80%');
});

test('strings', () => {
  assert.equal(L.t('mode_low_power', 'de'), 'Stromsparen');
  assert.equal(L.t('mode_high_power', 'en'), 'High Power');
  assert.equal(L.t('panel_style_clear', 'de'), 'Klar');
  assert.equal(L.t('no_such_key', 'de'), 'no_such_key');
  assert.equal(L.t('settings', 'fr'), 'Einstellungen');
});

test('accent priority', () => {
  assert.equal(L.status(S({ mode: 'lowPower', level: 12, source: 'charging' })).accent, 'lowPower');
  assert.equal(L.status(S({ level: 20 })).accent, 'critical');
  assert.equal(L.status(S({ level: 21 })).accent, 'none');
  assert.equal(L.status(S({ source: 'charging' })).accent, 'charging');
  assert.equal(L.status(S({ source: 'plugged' })).accent, 'pluggedIn');
  assert.deepEqual(['lowPower', 'critical', 'charging', 'pluggedIn', 'none'].map(L.accentSymbol), ['leaf', 'warn', 'bolt', 'plug', null]);
});

test('status line', () => {
  const line = (p, lang) => L.statusLine(L.status(S(p)), lang);
  assert.equal(line({}, 'de'), 'Akkubetrieb');
  assert.equal(line({}, 'en'), 'On Battery');
  assert.equal(L.status(S({})).primaryTile, 'remaining');
  assert.equal(line({ source: 'charging' }, 'de'), 'Lädt · voll in 0:42 h');
  assert.equal(line({ source: 'charging' }, 'en'), 'Charging · full in 0:42 h');
  assert.equal(line({ source: 'charging', toFullMin: 0 }, 'de'), 'Lädt · Berechne …');
  assert.equal(L.status(S({ source: 'charging' })).primaryTile, 'chargePower');
  assert.equal(line({ source: 'plugged', level: 80 }, 'de'), `Am Netzteil · Gehalten bei 80${NB}%`);
  assert.equal(line({ source: 'plugged', level: 79 }, 'en'), 'Plugged In · Held at 80%');
  assert.equal(line({ source: 'plugged', level: 78 }, 'de'), 'Am Netzteil · Lädt nicht');
  assert.equal(line({ source: 'plugged', level: 100, limit: 100 }, 'de'), 'Am Netzteil · Voll geladen');
  assert.equal(line({ source: 'plugged', level: 90, limit: 100 }, 'de'), 'Am Netzteil · Lädt nicht');
  assert.equal(L.status(S({ source: 'plugged' })).primaryTile, 'adapter');
});

test('tiles', () => {
  const de = L.tiles(S({}), 'de');
  assert.deepEqual(de.map(t => t.kind), ['remaining', 'powerDraw', 'health', 'cycles', 'temperature', 'chargeLimit']);
  assert.deepEqual(de.map(t => [t.label, t.value, t.unit]), [
    ['Verbleibend', '9:13', 'h'], ['Verbrauch', '8,6', 'W'], ['Zustand', '94', '%'],
    ['Zyklen', '212', null], ['Temperatur', '31,4', '°C'], ['Ladelimit', '80', '%']]);
  assert.deepEqual(de.map(t => t.symbol), ['clock', 'bolt', 'heart', 'cycle', 'thermo', 'batt75']);
  assert.deepEqual(de.map(t => t.tint), ['#0a84ff', '#ff9f0a', '#ff375f', '#bf5af2', '#ff453a', '#40c8e0']);
  const ch = L.tiles(S({ source: 'charging' }), 'en')[0];
  assert.deepEqual([ch.kind, ch.label, ch.value, ch.unit, ch.symbol, ch.tint], ['chargePower', 'Charging Power', '42.3', 'W', 'plug', '#30d158']);
  const ad = L.tiles(S({ source: 'plugged' }), 'de')[0];
  assert.deepEqual([ad.kind, ad.label, ad.value, ad.unit], ['adapter', 'Netzteil', '70', 'W']);
});

test('charge limit off', () => {
  const off = S({ limit: 100, baseLevel: 99 });
  assert.deepEqual([L.tiles(off, 'de')[5].value, L.tiles(off, 'de')[5].unit], ['Aus', null]);
  assert.equal(L.tiles(off, 'en')[5].value, 'Off');
  assert.deepEqual(L.scenario('plugged', off), { source: 'plugged', level: 100 });
  assert.deepEqual(L.scenario('charging', off), { source: 'charging', level: 96 });
  assert.deepEqual(L.alert('limit', { limit: 100 }, 'de'), { title: 'Voll geladen', body: 'Du kannst das Netzteil trennen' });
});

test('alerts', () => {
  assert.deepEqual(L.alert('low', { percent: 20, minutesLeft: 72 }, 'de'), { title: `Akku bei 20${NB}%`, body: 'Noch etwa 1:12 h' });
  assert.deepEqual(L.alert('low', { percent: 15, minutesLeft: null }, 'en'), { title: 'Battery at 15%', body: 'Connect power soon' });
  assert.deepEqual(L.alert('critical', { percent: 10 }, 'de'), { title: `Akku fast leer – 10${NB}%`, body: 'Netzteil anschließen' });
  assert.deepEqual(L.alert('limit', { limit: 80 }, 'en'), { title: 'Charge limit of 80% reached', body: 'You can unplug your Mac' });
});

test('scenarios and derived times', () => {
  assert.deepEqual(L.scenario('battery', S({})), { source: 'battery', level: 76 });
  assert.deepEqual(L.scenario('charging', S({ baseLevel: 90 })), { source: 'charging', level: 76 });
  assert.deepEqual(L.scenario('plugged', S({})), { source: 'plugged', level: 80 });
  assert.deepEqual(L.scenario('low', S({})), { source: 'battery', level: 12 });
  assert.deepEqual(L.derive(S({ level: 60 })), { toFullMin: 24, toEmptyMin: 384 });
  assert.equal(L.derive(S({ level: 78 })).toFullMin, 4);
  assert.equal(L.derive(S({ level: 80 })).toFullMin, 0);
});

test('limit change re-applies the scenario', () => {
  const apply = (p, limit) => { const s = S(p), next = Object.assign({}, s, L.withLimit(s, limit)); return Object.assign(next, L.derive(next)); };
  const line = s => L.statusLine(L.status(s), 'de');
  // charging at 91 %, limit 95 -> 80: charges towards 80, not "Berechne …" above it
  const ch = apply({ source: 'charging', level: 91, baseLevel: 91, limit: 95 }, 80);
  assert.deepEqual([ch.source, ch.level, ch.limit], ['charging', 76, 80]);
  assert.equal(line(ch), 'Lädt · voll in 0:05 h');
  // plugged at 80 %, limit 80 -> 95: held at the new limit
  const pl = apply({ source: 'plugged', level: 80, limit: 80 }, 95);
  assert.deepEqual([pl.source, pl.level], ['plugged', 95]);
  assert.equal(L.status(pl).detail.kind, 'heldAt');
  assert.equal(line(pl), `Am Netzteil · Gehalten bei 95${NB}%`);
  // plugged at 100 % (limit off), limit -> 80: held at 80, not "Voll geladen"
  const full = apply({ source: 'plugged', level: 100, limit: 100 }, 80);
  assert.deepEqual([full.source, full.level], ['plugged', 80]);
  assert.equal(line(full), `Am Netzteil · Gehalten bei 80${NB}%`);
  // on battery and almost empty the level stays
  assert.deepEqual(L.withLimit(S({ source: 'battery', level: 76 }), 95), { limit: 95 });
  assert.deepEqual(L.withLimit(S({ source: 'battery', level: 12 }), 85), { limit: 85 });
  assert.equal(L.scenarioOf(S({ source: 'battery', level: 12 })), 'low');
  assert.equal(L.scenarioOf(S({ source: 'battery', level: 76 })), 'battery');
  assert.equal(L.scenarioOf(S({ source: 'plugged' })), 'plugged');
});

test('charge limit steps', () => {
  assert.deepEqual(L.LIMIT_STEPS, [80, 85, 90, 95, 100]);
  assert.deepEqual([80, 85, 90, 95, 100].map(L.limitLower), [null, 80, 85, 90, 95]);
  assert.deepEqual([80, 85, 90, 95, 100].map(L.limitHigher), [85, 90, 95, 100, null]);
  // a value between two steps goes to the nearest step in that direction
  assert.deepEqual([L.limitLower(87), L.limitHigher(87)], [85, 90]);
  assert.deepEqual([L.t('tile_limit_lower', 'de'), L.t('tile_limit_raise', 'de')], ['Ladelimit senken', 'Ladelimit erhöhen']);
  assert.deepEqual([L.t('tile_limit_lower', 'en'), L.t('tile_limit_raise', 'en')], ['Lower charge limit', 'Raise charge limit']);
});

test('accent tint', () => {
  // the three accents with a colour; plugged in and none keep the secondary text colour
  assert.deepEqual(['lowPower', 'critical', 'charging', 'pluggedIn', 'none'].map(L.accentTint),
    ['#ffd60a', '#ff453a', '#30d158', null, null]);
  assert.equal(L.accentTint(L.status(S({ mode: 'lowPower', level: 12, source: 'charging' })).accent), '#ffd60a');
  assert.equal(L.accentTint(L.status(S({ level: 12 })).accent), '#ff453a');
  assert.equal(L.accentTint(L.status(S({ source: 'charging' })).accent), '#30d158');
  assert.equal(L.accentTint(L.status(S({ source: 'plugged' })).accent), null);
});

test('initial state stays in range', () => {
  for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
    const s = L.initialState(() => r);
    assert.ok([80, 85, 90, 95, 100].includes(s.limit));
    assert.ok(s.baseLevel >= 34 && s.baseLevel <= 94);
    assert.ok(s.health >= 86 && s.health <= 100 && s.cycles >= 40 && s.cycles <= 620);
    assert.ok(s.temp >= 28.4 && s.temp <= 36.2 && s.drawW >= 4 && s.drawW <= 18 && s.chargeW >= 18 && s.chargeW <= 62);
    assert.ok([35, 70, 96, 140].includes(s.adapterW));
    assert.ok(['battery', 'charging'].includes(s.source));
    if (s.source === 'charging') assert.ok(s.level <= s.limit - 4);
    assert.deepEqual([s.mode, s.popupStyle, s.iconStyle, s.chargeAnim, s.keepOpen, s.lowThreshold, s.notifyLow, s.notifyDone, s.launchAtLogin],
      ['automatic', 'frosted', 'level', 'bounce', false, 20, true, true, true]);
    assert.deepEqual(L.derive(s), { toFullMin: s.toFullMin, toEmptyMin: s.toEmptyMin });
  }
});

test('tick stays in range', () => {
  const up = L.tick(S({ drawW: 17.9 }), () => 0.999);
  assert.ok(up.drawW <= 18 && up.drawW >= 17.9);
  assert.equal('chargeW' in up, false);
  const ch = L.tick(S({ source: 'charging', chargeW: 18.2, temp: 28.4 }), () => 0);
  assert.ok(ch.chargeW >= 18 && ch.temp >= 28.4);
  assert.equal(ch.drawW, Math.round(ch.drawW * 10) / 10);
});

// Runs only with BETTERY_APP=<path to the app repo>: every string must match Localization.swift.
test('strings match Localization.swift', { skip: !process.env.BETTERY_APP }, () => {
  const src = fs.readFileSync(`${process.env.BETTERY_APP}/Utilities/Localization.swift`, 'utf8');
  const swift = {};
  const un = s => s.replace(/\\u\{([0-9A-Fa-f]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\n/g, '\n').replace(/\\"/g, '"');
  for (const m of src.matchAll(/"([a-z0-9_]+)":\s*\[\s*"de":\s*"((?:[^"\\]|\\.)*)",\s*"en":\s*"((?:[^"\\]|\\.)*)"\s*\]/g)) swift[m[1]] = { de: un(m[2]), en: un(m[3]) };
  const keys = Object.keys(L.STRINGS);
  assert.ok(keys.length >= 70);
  for (const k of keys) assert.deepEqual(L.STRINGS[k], swift[k], k);
});
