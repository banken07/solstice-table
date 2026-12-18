// cards.js — the four seasons, the twelve months, and the 46-card deck.
// A card's rank decides its job: 1-3 Guard, 4-7 Strike, 8-10 Grand.
// Two special kinds sit outside the seasons: the wild Solstice and the
// shield-breaking Eclipse. Every name below is original to this game.

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

export const SEASON_INFO = {
  spring: { name: 'Spring', icon: '✿', gift: 'heal 4', giftKey: 'heal' },
  summer: { name: 'Summer', icon: '☀', gift: '+1 sun', giftKey: 'sun' },
  autumn: { name: 'Autumn', icon: '🍂', gift: 'draw 2', giftKey: 'draw' },
  winter: { name: 'Winter', icon: '❄', gift: 'shield 6', giftKey: 'shield' },
  solstice: { name: 'Solstice', icon: '🌞', gift: 'wild season', giftKey: 'wild' },
  eclipse: { name: 'Eclipse', icon: '🌑', gift: 'shatters shield', giftKey: 'shatter' },
};

// The year starts in March so December is the finale, month 12.
export const MONTHS = [
  { name: 'March', short: 'Mar', season: 'spring' },
  { name: 'April', short: 'Apr', season: 'spring' },
  { name: 'May', short: 'May', season: 'spring' },
  { name: 'June', short: 'Jun', season: 'summer' },
  { name: 'July', short: 'Jul', season: 'summer' },
  { name: 'August', short: 'Aug', season: 'summer' },
  { name: 'September', short: 'Sep', season: 'autumn' },
  { name: 'October', short: 'Oct', season: 'autumn' },
  { name: 'November', short: 'Nov', season: 'autumn' },
  { name: 'December', short: 'Dec', season: 'winter' },
  { name: 'January', short: 'Jan', season: 'winter' },
  { name: 'February', short: 'Feb', season: 'winter' },
];

// Sunlight grows as the year turns: gentle spring, fierce winter.
export function sunlightForMonth(monthIndex) {
  if (monthIndex < 3) return 3;
  if (monthIndex < 6) return 4;
  if (monthIndex < 9) return 5;
  return 6;
}

const CARD_NAMES = {
  spring: [
    'First Bud', 'Rain Veil', 'Clover Ward', 'Thorn Jab', 'Sapling Spear',
    'Bloom Lance', 'Petal Storm', 'Verdant Queen', 'Orchard King', 'World-Tree',
  ],
  summer: [
    'Warm Breeze', 'Sunshade', 'Ember Ward', 'Heat Shimmer', 'Solar Dart',
    'Noon Blade', 'Wildfire Arc', 'Solstice Herald', 'Crown of Noon', 'The Long Day',
  ],
  autumn: [
    'Fallen Leaf', 'Harvest Veil', 'Bark Shield', 'Acorn Sling', 'Russet Arrow',
    'Orchard Reaper', 'Amber Gale', 'Harvest Queen', 'Cider King', 'The Last Sheaf',
  ],
  winter: [
    'First Frost', 'Snow Veil', 'Ice Ward', 'Sleet Dart', 'Frostbite',
    'Glacier Edge', 'Blizzard Howl', 'Aurora Queen', 'Frost King', 'The Long Night',
  ],
};

const CARD_ICONS = {
  spring: ['🌱', '🌧', '🍀', '🌵', '🌿', '🌷', '🌸', '👸', '🌳', '🌍'],
  summer: ['🌤', '⛱', '🔥', '♨', '🎯', '⚔', '🌋', '🌅', '👑', '☀'],
  autumn: ['🍃', '🌾', '🪵', '🌰', '🏹', '🍎', '🍁', '👸', '🍺', '🎃'],
  winter: ['🌨', '❄', '🧊', '💨', '🥶', '🗡', '🌬', '🌌', '👑', '🌙'],
};

export function cardKind(rank) {
  if (rank <= 3) return 'guard';
  if (rank <= 7) return 'strike';
  return 'grand';
}

export function cardCost(card) {
  if (card.season === 'solstice') return 3;
  if (card.season === 'eclipse') return 4;
  const kind = cardKind(card.rank);
  if (kind === 'guard') return 1;
  if (kind === 'strike') return 2;
  return 3;
}

// Base power before the season bonus: guard shield, strike damage,
// grand damage (the gift rides on top).
export function cardPower(card) {
  if (card.season === 'solstice') return 6;
  if (card.season === 'eclipse') return 9;
  const kind = cardKind(card.rank);
  if (kind === 'guard') return card.rank + 3;
  if (kind === 'strike') return card.rank;
  return card.rank - 2;
}

let nextCardId = 1;

export function makeSeasonCard(season, rank) {
  return {
    id: nextCardId++,
    season,
    rank,
    name: CARD_NAMES[season][rank - 1],
    icon: CARD_ICONS[season][rank - 1],
    kind: cardKind(rank),
  };
}

export function makeSpecialCard(season) {
  if (season === 'solstice') {
    return { id: nextCardId++, season, rank: 0, name: 'Solstice', icon: '🌞', kind: 'special' };
  }
  return { id: nextCardId++, season, rank: 0, name: 'Eclipse', icon: '🌑', kind: 'special' };
}

// One full deck: 4 seasons x ranks 1-10, plus 4 Solstice and 2 Eclipse.
export function buildDeck() {
  const deck = [];
  for (const season of SEASONS) {
    for (let rank = 1; rank <= 10; rank++) deck.push(makeSeasonCard(season, rank));
  }
  for (let i = 0; i < 4; i++) deck.push(makeSpecialCard('solstice'));
  for (let i = 0; i < 2; i++) deck.push(makeSpecialCard('eclipse'));
  return deck;
}

export function isInSeason(card, seasonInPower) {
  return card.season === seasonInPower || card.season === 'solstice';
}

export function effectivePower(card, seasonInPower) {
  return cardPower(card) + (isInSeason(card, seasonInPower) ? 2 : 0);
}

// The one-line rules text printed on the card face, with live numbers.
export function describeCard(card, seasonInPower) {
  const power = effectivePower(card, seasonInPower);
  if (card.season === 'solstice') {
    return `Deal <b>${power}</b>, heal <b>3</b>.<br>Wild season.`;
  }
  if (card.season === 'eclipse') {
    return `Shatter shield,<br>deal <b>${power}</b>.`;
  }
  if (card.kind === 'guard') {
    return `Gain <b>${power}</b> shield.`;
  }
  if (card.kind === 'strike') {
    return `Deal <b>${power}</b> damage.`;
  }
  const gift = SEASON_INFO[card.season].gift;
  return `Deal <b>${power}</b>.<br>Gift: <b>${gift}</b>.`;
}

export function describeCardPlain(card, seasonInPower) {
  return describeCard(card, seasonInPower).replace(/<[^>]+>/g, '');
}
