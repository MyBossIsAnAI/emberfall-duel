// Duel state and rules: turns, energy, combat, win and loss.
import { buildDeck } from "./cards.js";

export function newHero(name, portrait) {
  return { name, portrait, hp: 30, maxHp: 30, armor: 0, fatigue: 0, energy: 0, maxEnergy: 0, hand: [], board: [], deck: [] };
}

export function newDuel(random = Math.random) {
  const player = newHero("You", "✦");
  const enemy = newHero("Ash Queen", "♛");
  player.deck = buildDeck(random);
  enemy.deck = buildDeck(random);
  const state = { player, enemy, turn: 1, phase: "title", log: [], winner: null, selected: null };
  drawCards(player, 4);
  enemy.armor = 6; drawCards(enemy, 5);
  return state;
}

export function drawCards(hero, count, state) {
  for (let i = 0; i < count; i++) {
    if (!hero.deck.length) {
      hero.fatigue += 1;
      if (state) { state.log.unshift(`${hero.name} takes ${hero.fatigue} fatigue damage (empty deck).`); damageHero(state, hero, hero.fatigue); }
      else hero.hp -= hero.fatigue;
    } else if (hero.hand.length < 8) hero.hand.push(hero.deck.pop());
  }
}

export function startTurn(state, hero) {
  hero.maxEnergy = Math.min(8, hero.maxEnergy + 1);
  hero.energy = hero.maxEnergy;
  for (const minion of hero.board) {
    minion.ready = true;
    minion.justPlayed = false;
  }
  drawCards(hero, 1, state);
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
  if (card.aoe) { foe.board.forEach(m=>m.hp-=card.aoe); foe.board=foe.board.filter(m=>m.hp>0); }
  if (card.buff) hero.board.forEach(m=>{ if(m!==card) m.atk+=card.buff; });
  if (card.armor) hero.armor += card.armor;
  if (card.heal) hero.hp = Math.min(hero.maxHp, hero.hp + card.heal);
  if (card.draw) drawCards(hero, card.draw, state);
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
  const absorbed = Math.min(hero.armor||0, amount); hero.armor=(hero.armor||0)-absorbed; hero.hp -= amount-absorbed;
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
