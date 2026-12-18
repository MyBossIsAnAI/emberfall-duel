// Duel state and rules: turns, energy, combat, win and loss.
import { buildDeck } from "./cards.js";

export function newHero(name, portrait) {
  return { name, portrait, hp: 30, maxHp: 30, energy: 0, maxEnergy: 0, hand: [], board: [], deck: [] };
}

export function newDuel(random = Math.random) {
  const player = newHero("You", "✦");
  const enemy = newHero("Ash Queen", "♛");
  player.deck = buildDeck(random);
  enemy.deck = buildDeck(random);
  const state = { player, enemy, turn: 1, phase: "title", log: [], winner: null, selected: null };
  drawCards(player, 4);
  drawCards(enemy, 4);
  return state;
}

export function drawCards(hero, count) {
  for (let i = 0; i < count && hero.deck.length && hero.hand.length < 8; i++) {
    hero.hand.push(hero.deck.pop());
  }
}

export function startTurn(state, hero) {
  hero.maxEnergy = Math.min(8, hero.maxEnergy + 1);
  hero.energy = hero.maxEnergy;
  for (const minion of hero.board) {
    minion.ready = true;
    minion.justPlayed = false;
  }
  drawCards(hero, 1);
}

export function playCard(state, hero, foe, cardId) {
  const index = hero.hand.findIndex((card) => card.id === cardId);
  if (index < 0) return false;
  const card = hero.hand[index];
  if (card.cost > hero.energy || hero.board.length >= 5) return false;
  hero.energy -= card.cost;
  hero.hand.splice(index, 1);
  card.ready = Boolean(card.rush);
  card.justPlayed = !card.rush;
  hero.board.push(card);
  if (card.battlecry) damageHero(state, foe, card.battlecry);
  if (card.heal) hero.hp = Math.min(hero.maxHp, hero.hp + card.heal);
  if (card.draw) drawCards(hero, card.draw);
  state.log.unshift(`${hero.name} played ${card.name}.`);
  return true;
}

export function legalTargets(foe) {
  const guards = foe.board.filter((minion) => minion.guard);
  return guards.length ? guards : foe.board;
}

export function attack(state, hero, foe, attackerId, targetId) {
  const attacker = hero.board.find((minion) => minion.id === attackerId);
  if (!attacker || !attacker.ready) return false;
  const guards = foe.board.filter((minion) => minion.guard);
  if (targetId === "hero") {
    if (guards.length) return false;
    damageHero(state, foe, attacker.atk);
    state.log.unshift(`${attacker.name} hit ${foe.name} for ${attacker.atk}.`);
  } else {
    const target = foe.board.find((minion) => minion.id === targetId);
    if (!target || (guards.length && !target.guard)) return false;
    target.hp -= attacker.atk;
    attacker.hp -= target.atk;
    state.log.unshift(`${attacker.name} traded with ${target.name}.`);
    foe.board = foe.board.filter((minion) => minion.hp > 0);
    hero.board = hero.board.filter((minion) => minion.hp > 0);
  }
  attacker.ready = false;
  checkEnd(state);
  return true;
}

export function damageHero(state, hero, amount) {
  hero.hp -= amount;
  checkEnd(state);
}

export function checkEnd(state) {
  if (state.enemy.hp <= 0) {
    state.phase = "over";
    state.winner = "player";
  } else if (state.player.hp <= 0) {
    state.phase = "over";
    state.winner = "enemy";
  }
}
