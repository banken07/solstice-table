// engine.js — the duel itself: state, turns, harmony, and Madame Equinox.
// Pure logic with no DOM, so the balance bot in Node plays the exact same
// game the browser renders. Every public function returns event objects
// the UI turns into floating numbers, log lines, and sounds.

import { makeRng, shuffle } from './rng.js';
import {
  MONTHS, SEASONS, buildDeck, cardCost, effectivePower, isInSeason,
  sunlightForMonth,
} from './cards.js';

export const DIFFICULTIES = {
  breeze: { label: 'Breeze', foeHp: 27, foeSunBonus: 0, foeSkill: 0.55, playerHp: 34 },
  equinox: { label: 'Equinox', foeHp: 32, foeSunBonus: 0, foeSkill: 0.85, playerHp: 32 },
  tempest: { label: 'Tempest', foeHp: 36, foeSunBonus: 1, foeSkill: 1.0, playerHp: 32 },
};

export const HAND_LIMIT = 8;
export const BLOOM_DAMAGE = 5;
export const BLOOM_HEAL = 2;

function makeDuelist(name, hp, deck) {
  return {
    name,
    hp,
    maxHp: hp,
    shield: 0,
    deck,
    hand: [],
    discard: [],
    sunlight: 0,
    maxSunlight: 0,
  };
}

export function newMatch(seed, difficultyKey = 'equinox') {
  const diff = DIFFICULTIES[difficultyKey] || DIFFICULTIES.equinox;
  const rng = makeRng(seed);
  const player = makeDuelist('You', diff.playerHp, shuffle(rng, buildDeck()));
  const foe = makeDuelist('Madame Equinox', diff.foeHp, shuffle(rng, buildDeck()));
  const state = {
    seed,
    difficulty: difficultyKey,
    rng,
    month: 0,
    turn: 'player',
    player,
    foe,
    playedThisTurn: [],
    seasonCounts: { spring: 0, summer: 0, autumn: 0, winter: 0 },
    bloomedThisTurn: false,
    intent: null,
    over: false,
    winner: null,
    endReason: '',
    stats: { playerDamage: 0, foeDamage: 0, blooms: 0, cardsPlayed: 0, monthsPlayed: 1 },
    log: [],
  };
  drawCards(state, player, 5);
  drawCards(state, foe, 5);
  startTurn(state, 'player');
  refreshIntent(state);
  pushLog(state, `The year opens in <b>${MONTHS[0].name}</b>. Spring is in power.`);
  return state;
}

export function seasonInPower(state) {
  return MONTHS[state.month].season;
}

export function pushLog(state, html) {
  state.log.unshift(html);
  if (state.log.length > 6) state.log.length = 6;
}

export function drawCards(state, duelist, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (duelist.hand.length >= HAND_LIMIT) break;
    if (duelist.deck.length === 0) {
      if (duelist.discard.length === 0) break;
      duelist.deck = shuffle(state.rng, duelist.discard);
      duelist.discard = [];
    }
    duelist.hand.push(duelist.deck.pop());
    drawn++;
  }
  return drawn;
}

function startTurn(state, who) {
  const duelist = who === 'player' ? state.player : state.foe;
  const base = sunlightForMonth(state.month);
  const bonus = who === 'foe' ? DIFFICULTIES[state.difficulty].foeSunBonus : 0;
  duelist.maxSunlight = base + bonus;
  duelist.sunlight = duelist.maxSunlight;
  state.playedThisTurn = [];
  state.seasonCounts = { spring: 0, summer: 0, autumn: 0, winter: 0 };
  state.bloomedThisTurn = false;
  state.turn = who;
}

// Damage goes through shield first; returns what actually landed.
function dealDamage(state, attackerKey, target, amount, events, source) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const landed = amount - blocked;
  target.hp -= landed;
  if (attackerKey === 'player') state.stats.playerDamage += landed;
  else state.stats.foeDamage += landed;
  events.push({
    type: 'damage', target: target === state.player ? 'player' : 'foe',
    amount: landed, blocked, source,
  });
  return landed;
}

function heal(duelist, amount, events, who) {
  const healed = Math.min(amount, duelist.maxHp - duelist.hp);
  duelist.hp += healed;
  if (healed > 0) events.push({ type: 'heal', target: who, amount: healed });
  return healed;
}

function gainShield(duelist, amount, events, who) {
  duelist.shield += amount;
  events.push({ type: 'shield', target: who, amount });
}

// Play one card from a duelist's hand. Returns { ok, events, reason }.
export function playCard(state, who, cardId) {
  const events = [];
  if (state.over) return { ok: false, events, reason: 'The match is over.' };
  if (state.turn !== who) return { ok: false, events, reason: 'Not your turn.' };
  const me = who === 'player' ? state.player : state.foe;
  const them = who === 'player' ? state.foe : state.player;
  const index = me.hand.findIndex((c) => c.id === cardId);
  if (index < 0) return { ok: false, events, reason: 'That card is not in hand.' };
  const card = me.hand[index];
  const cost = cardCost(card);
  if (cost > me.sunlight) {
    return { ok: false, events, reason: `Needs ${cost} sunlight, you have ${me.sunlight}.` };
  }
  me.hand.splice(index, 1);
  me.sunlight -= cost;
  me.discard.push(card);
  state.playedThisTurn.push({ card, who });
  if (who === 'player') state.stats.cardsPlayed++;
  const season = seasonInPower(state);
  const power = effectivePower(card, season);
  events.push({ type: 'play', who, card });

  if (card.season === 'eclipse') {
    const shattered = them.shield;
    them.shield = 0;
    if (shattered > 0) events.push({ type: 'shatter', target: who === 'player' ? 'foe' : 'player', amount: shattered });
    dealDamage(state, who, them, power, events, card.name);
    pushLog(state, `<b>${me.name}</b> plays 🌑 <b>Eclipse</b>${shattered ? `, shattering ${shattered} shield,` : ''} for ${power}.`);
  } else if (card.season === 'solstice') {
    dealDamage(state, who, them, power, events, card.name);
    heal(me, 3, events, who);
    pushLog(state, `<b>${me.name}</b> plays 🌞 <b>Solstice</b> for ${power} and heals 3.`);
  } else if (card.kind === 'guard') {
    gainShield(me, power, events, who);
    pushLog(state, `<b>${me.name}</b> guards with <b>${card.name}</b> (+${power} shield).`);
  } else {
    dealDamage(state, who, them, power, events, card.name);
    let giftText = '';
    if (card.kind === 'grand') {
      if (card.season === 'spring') { heal(me, 4, events, who); giftText = ', heals 4'; }
      if (card.season === 'summer') { me.sunlight += 1; events.push({ type: 'sun', target: who, amount: 1 }); giftText = ', kindles +1 sunlight'; }
      if (card.season === 'autumn') { const n = drawCards(state, me, 2); giftText = `, draws ${n}`; }
      if (card.season === 'winter') { gainShield(me, 6, events, who); giftText = ', shields 6'; }
    }
    pushLog(state, `<b>${me.name}</b> strikes with <b>${card.name}</b> for ${power}${giftText}.`);
  }

  // Harmony: the third card of one season in a turn makes the table bloom.
  // Solstice is wild and counts toward whichever season is closest.
  if (!state.bloomedThisTurn) {
    if (SEASONS.includes(card.season)) state.seasonCounts[card.season]++;
    else if (card.season === 'solstice') {
      let best = season;
      for (const s of SEASONS) if (state.seasonCounts[s] > state.seasonCounts[best]) best = s;
      state.seasonCounts[best]++;
    }
    const bloomed = SEASONS.find((s) => state.seasonCounts[s] >= 3);
    if (bloomed) {
      state.bloomedThisTurn = true;
      if (who === 'player') state.stats.blooms++;
      events.push({ type: 'bloom', who, season: bloomed });
      dealDamage(state, who, them, BLOOM_DAMAGE, events, 'Harmony Bloom');
      heal(me, BLOOM_HEAL, events, who);
      pushLog(state, `🌸 <b>Harmony Bloom!</b> Three ${bloomed} cards burst for ${BLOOM_DAMAGE}.`);
    }
  }

  checkEnd(state, events);
  if (who === 'foe' && !state.over) refreshIntent(state);
  return { ok: true, events };
}

function checkEnd(state, events) {
  if (state.over) return;
  if (state.foe.hp <= 0 && state.player.hp <= 0) {
    finish(state, state.player.hp >= state.foe.hp ? 'player' : 'foe', 'Both duelists fall as the year turns.', events);
  } else if (state.foe.hp <= 0) {
    finish(state, 'player', 'Madame Equinox bows to the turning year.', events);
  } else if (state.player.hp <= 0) {
    finish(state, 'foe', 'The year closes over you like deep snow.', events);
  }
}

function finish(state, winner, reason, events) {
  state.over = true;
  state.winner = winner;
  state.endReason = reason;
  events.push({ type: 'end', winner, reason });
  pushLog(state, winner === 'player' ? '☀ <b>You win the year.</b>' : '🌙 <b>Madame Equinox keeps the year.</b>');
}

// End the current turn and hand over. Returns events; the UI animates the
// foe's whole turn from planFoeTurn when the player ends theirs.
export function endTurn(state, who) {
  const events = [];
  if (state.over || state.turn !== who) return events;
  if (who === 'player') {
    startTurn(state, 'foe');
    drawCards(state, state.foe, 1);
    events.push({ type: 'turn', who: 'foe' });
  } else {
    // A full month has passed.
    if (state.month >= MONTHS.length - 1) {
      const winner = state.player.hp === state.foe.hp
        ? (state.stats.playerDamage >= state.stats.foeDamage ? 'player' : 'foe')
        : (state.player.hp > state.foe.hp ? 'player' : 'foe');
      finish(state, winner,
        winner === 'player'
          ? 'February ends and you stand taller in the light.'
          : 'February ends and she still holds the table.', events);
      return events;
    }
    state.month++;
    state.stats.monthsPlayed = state.month + 1;
    const month = MONTHS[state.month];
    pushLog(state, `📅 <b>${month.name}</b> arrives — ${month.season} is in power (+2).`);
    events.push({ type: 'month', month: state.month, season: month.season });
    startTurn(state, 'player');
    drawCards(state, state.player, 1);
    refreshIntent(state);
    events.push({ type: 'turn', who: 'player' });
  }
  return events;
}

// ---- Madame Equinox -------------------------------------------------------

// How much a card is worth to the foe right now, in rough health points.
export function foeCardValue(state, card) {
  const season = seasonInPower(state);
  const power = effectivePower(card, season);
  const player = state.player;
  const foe = state.foe;
  let value = 0;
  if (card.season === 'eclipse') {
    value = power + Math.min(player.shield, 6) * 0.9;
    if (player.shield === 0) value -= 3; // save it for a shield worth breaking
  } else if (card.season === 'solstice') {
    value = power + Math.min(3, foe.maxHp - foe.hp) * 0.8;
  } else if (card.kind === 'guard') {
    // Guarding is worth more when the player can hit hard next turn and
    // when she is hurt; worth little at full health with shield up.
    const threat = 4 + sunlightForMonth(state.month);
    value = Math.min(power, threat) * (foe.hp < foe.maxHp * 0.55 ? 0.95 : 0.55);
    if (foe.shield >= 8) value *= 0.4;
  } else {
    value = power;
    if (card.kind === 'grand') {
      if (card.season === 'spring') value += Math.min(4, foe.maxHp - foe.hp) * 0.8;
      if (card.season === 'summer') value += 1.6;
      if (card.season === 'autumn') value += foe.hand.length <= 4 ? 2.2 : 1.0;
      if (card.season === 'winter') value += 3.4;
    }
  }
  // Lethal is lethal: finishing the player outranks everything.
  const throughShield = Math.max(0, power - player.shield);
  if (card.kind !== 'guard' && throughShield >= player.hp) value += 100;
  // Harmony progress is worth chasing.
  if (SEASONS.includes(card.season) && state.seasonCounts[card.season] === 2) value += 4;
  return value / Math.max(1, cardCost(card));
}

function foeCandidates(state) {
  return state.foe.hand
    .filter((c) => cardCost(c) <= state.foe.sunlight)
    .map((c) => ({ card: c, value: foeCardValue(state, c) }))
    .sort((a, b) => b.value - a.value);
}

// The telegraphed first card of her next turn, recomputed whenever her
// hand or the month changes. It is honest: she really leads with it.
export function refreshIntent(state) {
  const savedSun = state.foe.sunlight;
  state.foe.sunlight = sunlightForMonth(state.month)
    + DIFFICULTIES[state.difficulty].foeSunBonus;
  const top = foeCandidates(state)[0];
  state.foe.sunlight = savedSun;
  state.intent = top ? top.card : null;
  return state.intent;
}

export function intentText(state) {
  const card = state.intent;
  if (!card) return 'She watches, and waits.';
  const power = effectivePower(card, seasonInPower(state));
  if (card.season === 'eclipse') return `Eclipse: shatter shield, deal ${power}. Guard light, strike first.`;
  if (card.season === 'solstice') return `Solstice: deal ${power}, she heals 3.`;
  if (card.kind === 'guard') return `${card.name}: she shields ${power}. Strike before it lands.`;
  if (card.kind === 'grand') return `${card.name}: deal ${power} plus a ${card.season} gift.`;
  return `${card.name}: deal ${power} damage.`;
}

// Play her whole turn, one card at a time, returning every event so the
// UI can animate them in sequence. Skill < 1 sometimes picks a worse card.
export function playFoeTurn(state) {
  const allEvents = [];
  const skill = DIFFICULTIES[state.difficulty].foeSkill;
  let guard = 0;
  while (!state.over && guard++ < 12) {
    const candidates = foeCandidates(state);
    if (candidates.length === 0) break;
    // She leads with the telegraphed card when she still can.
    let choice = candidates[0];
    const intentStillThere = state.intent
      && candidates.some((c) => c.card.id === state.intent.id);
    if (guard === 1 && intentStillThere) {
      choice = candidates.find((c) => c.card.id === state.intent.id);
    } else if (state.rng() > skill && candidates.length > 1) {
      choice = candidates[Math.min(candidates.length - 1, 1 + Math.floor(state.rng() * 2))];
    }
    if (choice.value < 0.35 && state.foe.hand.length > 2) break; // hold weak cards
    const result = playCard(state, 'foe', choice.card.id);
    if (!result.ok) break;
    allEvents.push(...result.events);
  }
  if (!state.over) allEvents.push(...endTurn(state, 'foe'));
  return allEvents;
}

// A simple greedy policy used by the balance bot (and as a sanity floor
// for how a reasonable human line performs).
export function greedyPlayerTurn(state) {
  const allEvents = [];
  let guard = 0;
  while (!state.over && guard++ < 12) {
    const season = seasonInPower(state);
    const options = state.player.hand
      .filter((c) => cardCost(c) <= state.player.sunlight)
      .map((card) => {
        const power = effectivePower(card, season);
        let value = power;
        if (card.kind === 'guard') {
          value = power * (state.player.hp < state.player.maxHp * 0.6 ? 0.9 : 0.45);
          if (state.player.shield >= 8) value *= 0.35;
        }
        if (card.season === 'eclipse') value = power + Math.min(state.foe.shield, 6);
        if (card.season === 'solstice') value = power + 2;
        if (card.kind === 'grand') value += 2;
        if (SEASONS.includes(card.season) && state.seasonCounts[card.season] === 2) value += 4;
        return { card, value: value / Math.max(1, cardCost(card)) };
      })
      .sort((a, b) => b.value - a.value);
    if (options.length === 0 || options[0].value < 0.4) break;
    const result = playCard(state, 'player', options[0].card.id);
    if (!result.ok) break;
    allEvents.push(...result.events);
  }
  if (!state.over) {
    allEvents.push(...endTurn(state, 'player'));
    allEvents.push(...playFoeTurn(state));
  }
  return allEvents;
}

export function scoreOf(state) {
  return state.player.hp * 10 + state.stats.playerDamage + state.stats.blooms * 15;
}

export { isInSeason };
