// Card pool for Emberfall Duel: three suits, readable costs and effects.
export const SUITS = {
  ember: { icon: "◆", color: "#ff7a45", label: "Ember" },
  tide: { icon: "●", color: "#4db8ff", label: "Tide" },
  thorn: { icon: "▲", color: "#7ee081", label: "Thorn" },
};

export const CARD_POOL = [
  { name: "Cinder Imp", suit: "ember", cost: 1, atk: 2, hp: 1, text: "Rush: can attack at once.", rush: true },
  { name: "Ember Knight", suit: "ember", cost: 3, atk: 3, hp: 3, text: "A steady blade of the ash court." },
  { name: "Magma Brute", suit: "ember", cost: 5, atk: 6, hp: 5, text: "Slow, enormous, furious." },
  { name: "Flame Juggler", suit: "ember", cost: 2, atk: 2, hp: 2, text: "Battlecry: deal 1 to the enemy hero.", battlecry: 1 },
  { name: "Tide Sprite", suit: "tide", cost: 1, atk: 1, hp: 2, text: "Battlecry: draw a card.", draw: 1 },
  { name: "Coral Warden", suit: "tide", cost: 3, atk: 2, hp: 5, text: "Guard: enemies must attack this first.", guard: true },
  { name: "Storm Leviathan", suit: "tide", cost: 6, atk: 7, hp: 7, text: "The deep answers when it calls." },
  { name: "Mist Oracle", suit: "tide", cost: 2, atk: 1, hp: 3, text: "Battlecry: heal your hero for 3.", heal: 3 },
  { name: "Thorn Cub", suit: "thorn", cost: 1, atk: 1, hp: 1, text: "Rush: can attack at once.", rush: true },
  { name: "Briar Archer", suit: "thorn", cost: 2, atk: 3, hp: 1, text: "Glass cannon of the greenwood." },
  { name: "Ancient Treant", suit: "thorn", cost: 5, atk: 4, hp: 8, text: "Guard: enemies must attack this first.", guard: true },
  { name: "Venom Dryad", suit: "thorn", cost: 4, atk: 4, hp: 4, text: "Battlecry: deal 2 to the enemy hero.", battlecry: 2 },
  { name: "Ash Phoenix", suit: "ember", cost: 4, atk: 3, hp: 3, text: "Rush. Battlecry: 1 to all enemy minions.", rush: true, aoe: 1 },
  { name: "War Drummer", suit: "ember", cost: 3, atk: 2, hp: 3, text: "Battlecry: your other minions +1 attack.", buff: 1 },
  { name: "Frost Leviathan", suit: "tide", cost: 5, atk: 4, hp: 6, text: "Guard. Battlecry: draw a card.", guard: true, draw: 1 },
  { name: "Tide Cleric", suit: "tide", cost: 2, atk: 1, hp: 3, text: "Battlecry: heal 2, gain 2 armor.", heal: 2, armor: 2 },
  { name: "Barkshield", suit: "thorn", cost: 2, atk: 1, hp: 5, text: "Guard. Battlecry: gain 3 armor.", guard: true, armor: 3 },
  { name: "Spore Witch", suit: "thorn", cost: 3, atk: 2, hp: 3, text: "Battlecry: draw 2 cards.", draw: 2 },
];

let nextId = 1;
export function makeCard(template) {
  return { ...template, id: nextId++, maxHp: template.hp, ready: false, justPlayed: false };
}

export function buildDeck(random) {
  const deck = [];
  for (const template of CARD_POOL) {
    deck.push(makeCard(template));
    deck.push(makeCard(template));
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
