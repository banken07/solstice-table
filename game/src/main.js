// main.js — rendering, input, particles, and the deterministic shot states.
// The engine owns the truth; this file only draws it and forwards clicks.

import {
  MONTHS, SEASON_INFO, SEASONS, cardCost, describeCard, isInSeason,
  makeSeasonCard, makeSpecialCard,
} from './cards.js';
import {
  endTurn, intentText, newMatch, playCard, playFoeTurn, scoreOf,
  seasonInPower,
} from './engine.js';
import { defeatArtSvg, foePortraitSvg, playerPortraitSvg, victoryArtSvg } from './art.js';
import { isMuted, sfx, toggleMute } from './audio.js';
import { makeRng, randomSeedWord } from './rng.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

let state = null;
let difficulty = 'equinox';
let selectedIndex = -1;
let busy = false;
let toastTimer = null;

// ---------------------------------------------------------------- screens

function showScreen(name) {
  for (const screen of ['title', 'table', 'end']) {
    $('screen-' + screen).classList.toggle('hidden', screen !== name);
  }
}

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
}

// ---------------------------------------------------------------- cards

function cardElement(card, options = {}) {
  const season = state ? seasonInPower(state) : 'spring';
  const el = document.createElement('div');
  el.className = 'card ' + card.season
    + (options.mini ? ' mini' : '')
    + (isInSeason(card, season) && card.season !== 'eclipse' ? ' in-season' : '');
  const rankLabel = card.rank > 0 ? String(card.rank) : (card.season === 'solstice' ? '☀' : '🌑');
  const typeLabel = card.kind === 'special' ? 'Special' : card.kind;
  el.innerHTML = `
    <div class="card-top">
      <div class="card-rank">${rankLabel}</div>
      <div class="card-cost" title="Sunlight cost">${cardCost(card)}</div>
    </div>
    <div class="card-icon">${card.icon}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-type">${SEASON_INFO[card.season].icon} ${typeLabel}</div>
    <div class="card-text">${describeCard(card, season)}</div>
    ${options.key ? `<div class="card-key">${options.key}</div>` : ''}
    <div class="card-season-tag">${SEASON_INFO[card.season].name}</div>`;
  el.title = `${card.name} — cost ${cardCost(card)} sunlight`;
  return el;
}

// ---------------------------------------------------------------- render

function renderYearTrack() {
  const track = $('year-track');
  track.innerHTML = '';
  MONTHS.forEach((month, i) => {
    const cell = document.createElement('div');
    cell.className = 'month-cell ' + month.season
      + (i < state.month ? ' past' : '')
      + (i === state.month ? ' now' : '');
    cell.textContent = `${SEASON_INFO[month.season].icon} ${month.short}`;
    track.appendChild(cell);
  });
}

function renderDuelist(who) {
  const d = state[who];
  const pct = Math.max(0, Math.min(100, (d.hp / d.maxHp) * 100));
  $(who + '-hp-bar').style.width = pct + '%';
  $(who + '-hp-text').textContent = `❤ ${Math.max(0, d.hp)} / ${d.maxHp}`;
  $(who + '-shield').textContent = `🛡 Shield ${d.shield}`;
  $(who + '-deck-count').textContent = `▦ Deck ${d.deck.length}`;
}

function renderHarmony() {
  const box = $('harmony-pips');
  box.innerHTML = '';
  for (const season of SEASONS) {
    const row = document.createElement('div');
    row.className = 'harmony-row';
    const count = Math.min(3, state.seasonCounts[season]);
    row.innerHTML = `<span class="h-name">${SEASON_INFO[season].icon} ${SEASON_INFO[season].name}</span>`
      + [0, 1, 2].map((i) => `<span class="h-pip ${season}${i < count ? ' on' : ''}"></span>`).join('');
    box.appendChild(row);
  }
  $('harmony-hint').textContent = state.bloomedThisTurn
    ? '🌸 Bloomed this turn!'
    : '3 of a season = Bloom +5/heal 2';
}

function renderPlayed() {
  const zone = $('played-cards');
  zone.innerHTML = '';
  if (state.playedThisTurn.length === 0) {
    zone.innerHTML = '<div class="played-empty">No cards yet this turn — the table is yours.</div>';
    return;
  }
  for (const entry of state.playedThisTurn.slice(-6)) {
    const wrap = document.createElement('div');
    wrap.className = 'played-mini' + (entry.who === 'foe' ? ' foe-played' : '');
    wrap.appendChild(cardElement(entry.card, { mini: true }));
    zone.appendChild(wrap);
  }
}

function renderHand() {
  const hand = $('hand');
  hand.innerHTML = '';
  state.player.hand.forEach((card, i) => {
    const el = cardElement(card, { key: i + 1 });
    if (i === selectedIndex) el.classList.add('selected');
    if (cardCost(card) > state.player.sunlight || busy || state.turn !== 'player') {
      el.classList.add('unaffordable');
    }
    el.classList.add('deal-in');
    el.style.animationDelay = (i * 45) + 'ms';
    el.addEventListener('click', () => {
      if (busy || state.over) return;
      if (selectedIndex === i) playSelected();
      else {
        selectedIndex = i;
        sfx.select();
        renderHand();
      }
    });
    el.addEventListener('dblclick', () => {
      selectedIndex = i;
      playSelected();
    });
    hand.appendChild(el);
  });
  if (state.player.hand.length === 0) {
    hand.innerHTML = '<div class="played-empty">Your hand is empty — end the turn and draw.</div>';
  }
}

function renderSunlight() {
  const pips = $('sunlight-pips');
  pips.innerHTML = '';
  const max = Math.max(state.player.maxSunlight, state.player.sunlight);
  for (let i = 0; i < max; i++) {
    const pip = document.createElement('span');
    pip.className = 'sun-pip' + (i < state.player.sunlight ? ' on' : '');
    pip.textContent = '☀';
    pips.appendChild(pip);
  }
  $('sunlight-text').textContent = `${state.player.sunlight} of ${state.player.maxSunlight} sunlight`;
}

function render() {
  if (!state) return;
  const month = MONTHS[state.month];
  const season = month.season;
  $('month-name').textContent = `Month ${state.month + 1} · ${month.name}`;
  const chip = $('season-chip');
  chip.className = 'season-chip ' + season;
  chip.textContent = `${SEASON_INFO[season].icon} ${SEASON_INFO[season].name} in power · +2`;
  $('seed-label').textContent = 'seed ' + state.seed;
  renderYearTrack();
  renderDuelist('player');
  renderDuelist('foe');
  $('foe-hand-count').textContent = `✋ Her hand ${state.foe.hand.length}`;
  $('score-pill').textContent = `★ Score ${scoreOf(state)}`;
  const foeHand = $('foe-hand');
  foeHand.innerHTML = '';
  for (let i = 0; i < state.foe.hand.length; i++) {
    const back = document.createElement('div');
    back.className = 'card-back';
    foeHand.appendChild(back);
  }
  const intentBox = $('intent-card');
  intentBox.innerHTML = '';
  if (state.intent) intentBox.appendChild(cardElement(state.intent, { mini: true }));
  $('intent-text').textContent = intentText(state);
  renderPlayed();
  renderHarmony();
  $('log').innerHTML = state.log.slice(0, 4).map((line) => `<li>${line}</li>`).join('');
  renderSunlight();
  renderHand();
  $('btn-end').disabled = busy || state.over || state.turn !== 'player';
  $('end-hint').textContent = state.turn === 'player' ? 'she plays next' : 'she is playing…';
  drawSky(season);
}

// ---------------------------------------------------------------- fx

function floatNumber(text, kind, anchorId) {
  const layer = $('fx-layer');
  const anchor = $(anchorId);
  const stage = $('stage').getBoundingClientRect();
  const rect = anchor.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float-num ' + kind;
  el.textContent = text;
  el.style.left = (rect.left - stage.left + rect.width / 2 - 30 + (Math.random() * 36 - 18)) + 'px';
  el.style.top = (rect.top - stage.top + 6) + 'px';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

function shakePortrait(who) {
  const el = $(who + '-portrait');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function applyEvents(events, staggerMs = 0) {
  events.forEach((event, i) => {
    const run = () => {
      if (event.type === 'damage' && event.amount > 0) {
        floatNumber('-' + event.amount, 'dmg', event.target + '-portrait');
        shakePortrait(event.target);
        sfx.strike();
      } else if (event.type === 'damage' && event.blocked > 0) {
        floatNumber('🛡 blocked', 'shield', event.target + '-portrait');
        sfx.guard();
      } else if (event.type === 'heal') {
        floatNumber('+' + event.amount + ' ❤', 'heal', event.target + '-portrait');
        sfx.heal();
      } else if (event.type === 'shield') {
        floatNumber('+' + event.amount + ' 🛡', 'shield', event.target + '-portrait');
        sfx.guard();
      } else if (event.type === 'shatter') {
        floatNumber('💥 shield shattered', 'dmg', event.target + '-portrait');
        sfx.shatter();
      } else if (event.type === 'bloom') {
        floatNumber('🌸 HARMONY BLOOM', 'bloom', 'harmony-box');
        sfx.bloom();
        toast('🌸 Harmony Bloom! +5 damage, heal 2');
      } else if (event.type === 'month') {
        sfx.month();
        toast(`📅 ${MONTHS[event.month].name} — ${SEASON_INFO[event.season].name} in power (+2)`);
      } else if (event.type === 'play') {
        sfx.play();
      }
    };
    if (staggerMs > 0) setTimeout(run, i * staggerMs);
    else run();
  });
}

// ---------------------------------------------------------------- flow

function startMatch(seed) {
  state = newMatch(seed, difficulty);
  selectedIndex = -1;
  busy = false;
  showScreen('table');
  render();
}

function playSelected() {
  if (!state || busy || state.over || state.turn !== 'player') return;
  const card = state.player.hand[selectedIndex];
  if (!card) return;
  const result = playCard(state, 'player', card.id);
  if (!result.ok) {
    sfx.denied();
    toast(result.reason);
    return;
  }
  selectedIndex = -1;
  render();
  applyEvents(result.events);
  if (state.over) setTimeout(showEnd, 1100);
}

function endPlayerTurn() {
  if (!state || busy || state.over || state.turn !== 'player') return;
  busy = true;
  selectedIndex = -1;
  sfx.endTurn();
  const events = endTurn(state, 'player');
  render();
  applyEvents(events);
  toast('👁 Madame Equinox plays…');
  setTimeout(() => {
    const foeEvents = playFoeTurn(state);
    render();
    applyEvents(foeEvents, 260);
    busy = false;
    render();
    if (state.over) setTimeout(showEnd, 1200);
  }, shotMode ? 0 : 850);
}

function showEnd() {
  if (!state) return;
  const won = state.winner === 'player';
  $('end-art').innerHTML = won ? victoryArtSvg() : defeatArtSvg();
  const title = $('end-title');
  title.textContent = won ? '☀ VICTORY' : '🌙 DEFEAT';
  title.className = won ? '' : 'loss';
  $('end-blurb').textContent = state.endReason
    + (won
      ? ' The table is yours, and every season bows as you pass.'
      : ' She gathers the cards with a small, kind smile. The year will turn again.');
  const stats = [
    [scoreOf(state), 'Final score'],
    [state.stats.monthsPlayed + ' / 12', 'Months played'],
    [state.stats.playerDamage, 'Damage dealt'],
    [state.stats.blooms, 'Harmony blooms'],
    [Math.max(0, state.player.hp) + ' ❤', 'Health left'],
  ];
  $('end-stats').innerHTML = stats
    .map(([num, label]) => `<div class="stat-box"><div class="stat-num">${num}</div><div class="stat-label">${label}</div></div>`)
    .join('');
  showScreen('end');
  if (!shotMode) (won ? sfx.win : sfx.lose)();
}

// ---------------------------------------------------------------- sky

const skyParticles = [];
function initSky() {
  const rng = makeRng('solstice-sky');
  for (let i = 0; i < 90; i++) {
    skyParticles.push({
      x: rng(), y: rng(), r: 2 + rng() * 5,
      drift: 0.2 + rng() * 0.8, phase: rng() * Math.PI * 2,
    });
  }
}

function drawSky(season) {
  const canvas = $('sky');
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.floor(rect.width));
  const h = Math.max(320, Math.floor(rect.height));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  const colors = {
    spring: 'rgba(246,168,200,0.75)',
    summer: 'rgba(255,205,60,0.8)',
    autumn: 'rgba(224,110,50,0.75)',
    winter: 'rgba(255,255,255,0.95)',
  };
  ctx.fillStyle = colors[season] || colors.spring;
  const t = shotMode ? 2.4 : performance.now() / 1600;
  for (const p of skyParticles) {
    const x = ((p.x + Math.sin(t * p.drift + p.phase) * 0.012) % 1) * w;
    const y = ((p.y + t * 0.008 * p.drift) % 1) * h;
    ctx.beginPath();
    if (season === 'winter') {
      ctx.arc(x, y, p.r * 0.55, 0, Math.PI * 2);
    } else {
      ctx.ellipse(x, y, p.r, p.r * 0.55, p.phase + t * 0.4, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  if (!shotMode) requestAnimationFrame(() => drawSky(state ? seasonInPower(state) : 'spring'));
}

// ---------------------------------------------------------------- shots
// Deterministic screenshot states: ?shot=title|table|win|loss&seed=...

function shotTable() {
  state = newMatch(params.get('seed') || 'solstice-cover', 'equinox');
  state.month = 4; // July — high summer, the brightest table
  state.stats.monthsPlayed = 5;
  state.player.hp = 24;
  state.player.shield = 5;
  state.player.sunlight = 3;
  state.player.maxSunlight = 4;
  state.foe.hp = 19;
  state.foe.shield = 3;
  state.player.hand = [
    makeSeasonCard('summer', 10),
    makeSeasonCard('spring', 7),
    makeSeasonCard('autumn', 8),
    makeSeasonCard('winter', 3),
    makeSpecialCard('solstice'),
  ];
  state.foe.hand = [
    makeSeasonCard('autumn', 9),
    makeSeasonCard('winter', 6),
    makeSeasonCard('spring', 4),
    makeSeasonCard('summer', 5),
  ];
  state.intent = state.foe.hand[0];
  state.playedThisTurn = [
    { card: makeSeasonCard('summer', 6), who: 'player' },
    { card: makeSeasonCard('spring', 5), who: 'player' },
  ];
  state.seasonCounts = { spring: 1, summer: 2, autumn: 0, winter: 0 };
  state.stats.playerDamage = 21;
  state.stats.blooms = 1;
  state.log = [
    '🌸 <b>Harmony Bloom!</b> Three summer cards burst for 5.',
    '<b>You</b> strike with <b>Noon Blade</b> for 8.',
    '<b>Madame Equinox</b> guards with <b>Bark Shield</b> (+6 shield).',
    '📅 <b>July</b> arrives — summer is in power (+2).',
  ];
  showScreen('table');
  render();
}

function shotEnd(won) {
  state = newMatch(params.get('seed') || 'solstice-end', 'equinox');
  state.month = won ? 8 : 10;
  state.stats = {
    playerDamage: won ? 47 : 29,
    foeDamage: won ? 26 : 41,
    blooms: won ? 3 : 1,
    cardsPlayed: won ? 24 : 19,
    monthsPlayed: won ? 9 : 11,
  };
  state.player.hp = won ? 14 : 0;
  state.foe.hp = won ? 0 : 11;
  state.over = true;
  state.winner = won ? 'player' : 'foe';
  state.endReason = won
    ? 'Madame Equinox bows to the turning year.'
    : 'The year closes over you like deep snow.';
  showEnd();
}

// ---------------------------------------------------------------- wiring

function wire() {
  $('foe-portrait').innerHTML = foePortraitSvg();
  $('player-portrait').innerHTML = playerPortraitSvg();
  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      difficulty = btn.dataset.diff;
      document.querySelectorAll('.diff-btn').forEach((b) => b.classList.toggle('selected', b === btn));
      sfx.select();
    });
  });
  $('btn-start').addEventListener('click', () => {
    const seed = params.get('seed') || randomSeedWord(makeRng(String(Date.now())));
    startMatch(seed);
    sfx.month();
  });
  $('btn-end').addEventListener('click', endPlayerTurn);
  $('btn-rematch').addEventListener('click', () => {
    startMatch(randomSeedWord(makeRng(String(Date.now()) + '-rematch')));
  });
  $('btn-title').addEventListener('click', () => showScreen('title'));
  $('btn-quit').addEventListener('click', () => showScreen('title'));
  $('btn-help').addEventListener('click', () => $('help-overlay').classList.remove('hidden'));
  $('btn-help-close').addEventListener('click', () => $('help-overlay').classList.add('hidden'));
  $('help-overlay').addEventListener('click', (event) => {
    if (event.target === $('help-overlay')) $('help-overlay').classList.add('hidden');
  });
  $('btn-sound').addEventListener('click', () => {
    $('btn-sound').textContent = toggleMute() ? '✕' : '♪';
  });

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'm') {
      $('btn-sound').textContent = toggleMute() ? '✕' : '♪';
      return;
    }
    if (key === 'h') {
      $('help-overlay').classList.toggle('hidden');
      return;
    }
    if (!$('screen-end').classList.contains('hidden')) {
      if (key === 'r') $('btn-rematch').click();
      return;
    }
    if (!$('screen-title').classList.contains('hidden')) {
      if (key === 'enter' || key === ' ') $('btn-start').click();
      return;
    }
    if (!state || busy) return;
    if (/^[1-8]$/.test(key)) {
      const index = Number(key) - 1;
      if (index < state.player.hand.length) {
        selectedIndex = index;
        sfx.select();
        renderHand();
      }
    } else if (key === 'enter' || key === ' ') {
      event.preventDefault();
      playSelected();
    } else if (key === 'e') {
      endPlayerTurn();
    } else if (key === 'escape') {
      selectedIndex = -1;
      renderHand();
    }
  });
}

initSky();
wire();
if (shotMode) {
  document.body.classList.add('shot');
  if (shotMode === 'table') shotTable();
  else if (shotMode === 'win') shotEnd(true);
  else if (shotMode === 'loss') shotEnd(false);
  else {
    showScreen('title');
    drawSky('summer');
  }
} else {
  showScreen('title');
  drawSky('spring');
}
