// Ash Queen AI: plays its best affordable cards, trades up, then goes face.
import { attack, legalTargets, playCard } from "./state.js";

export function takeEnemyTurn(state) {
  const { enemy, player } = state;
  let played = true;
  while (played && state.phase === "battle") {
    played = false;
    const affordable = enemy.hand
      .filter((card) => card.cost <= enemy.energy && enemy.board.length < 5)
      .sort((a, b) => b.cost - a.cost || b.atk + b.hp - (a.atk + a.hp));
    if (affordable.length) {
      played = playCard(state, enemy, player, affordable[0].id);
    }
  }
  for (const minion of [...enemy.board]) {
    if (state.phase !== "battle" || !minion.ready) continue;
    const targets = legalTargets(player);
    const guards = targets.filter((target) => target.guard);
    const killable = targets
      .filter((target) => target.hp <= minion.atk)
      .sort((a, b) => b.atk - a.atk);
    if (guards.length) {
      attack(state, enemy, player, minion.id, (killable[0] || guards[0]).id);
    } else if (killable.length && killable[0].atk >= 3) {
      attack(state, enemy, player, minion.id, killable[0].id);
    } else {
      attack(state, enemy, player, minion.id, "hero");
    }
  }
}
