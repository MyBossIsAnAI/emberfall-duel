// Rendering: title screen, duel table, hand, and win/loss screens.
import { SUITS } from "./cards.js";

function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
}

export function cardHtml(card, options = {}) {
  const suit = SUITS[card.suit];
  const classes = ["card", options.small ? "small" : "", options.playable ? "playable" : "",
    options.selected ? "selected" : "", options.targetable ? "targetable" : "",
    card.ready && options.mine ? "ready" : "", card.justPlayed ? "sleeping" : ""].join(" ");
  const data = options.data ? ` data-${options.data}="${card.id}"` : "";
  return `<div class="${classes}" style="--suit:${suit.color}"${data}>
    <div class="cost">${card.cost}</div>
    <div class="suit">${suit.icon} ${suit.label}</div>
    <div class="art">${suit.icon}</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="ctext">${esc(card.text)}</div>
    <div class="stats"><span class="atk">⚔ ${card.atk}</span><span class="hp">♥ ${card.hp}</span></div>
  </div>`;
}

function heroHtml(hero, side, state) {
  const targetable = side === "enemy" && state.selected && !hero.board.some((m) => m.guard);
  const pips = Array.from({ length: hero.maxEnergy }, (_, i) =>
    `<span class="pip ${i < hero.energy ? "full" : ""}"></span>`).join("");
  return `<div class="hero ${side} ${targetable ? "targetable" : ""}" ${side === "enemy" ? 'data-hero="enemy"' : ""}>
    <div class="portrait">${hero.portrait}</div>
    <div class="hinfo"><div class="hname">${esc(hero.name)}</div>
    <div class="hstats">♥ ${hero.hp}/${hero.maxHp}${hero.armor?` &nbsp; 🛡 ${hero.armor}`:""} &nbsp; 🂠 ${hero.deck.length}</div>
    <div class="pips">${pips}<span class="energy">${hero.energy}/${hero.maxEnergy} energy</span></div></div>
  </div>`;
}

function boardRow(hero, side, state) {
  const cards = hero.board.map((minion) => cardHtml(minion, {
    small: true,
    mine: side === "player",
    selected: state.selected === minion.id,
    targetable: side === "enemy" && Boolean(state.selected),
    data: side === "player" ? "attacker" : "target",
  })).join("");
  return `<div class="board ${side}">${cards || '<div class="empty">No minions yet</div>'}</div>`;
}

export function renderTitle(app) {
  app.innerHTML = `<div class="screen title-screen">
    <div class="flame">◆</div>
    <h1>Emberfall Duel</h1>
    <p class="tagline">Outplay the Ash Queen. Spend energy, summon ember, tide and thorn
    minions, break her guards and bring her 30 health to zero.</p>
    <div class="title-cards">${["ember", "tide", "thorn"].map((suit) =>
      `<span class="title-suit" style="--suit:${SUITS[suit].color}">${SUITS[suit].icon} ${SUITS[suit].label}</span>`).join("")}</div>
    <button id="start" class="big-button">Start the duel</button>
    <p class="hint">18-card decks · armor, fatigue & battle log · Click glowing card, then target. E ends turn.</p>
  </div>`;
}

export function renderBattle(app, state) {
  const { player, enemy } = state;
  const hand = player.hand.map((card) => cardHtml(card, {
    playable: card.cost <= player.energy && player.board.length < 5,
    data: "hand",
  })).join("");
  const enemyHand = enemy.hand.map(() => '<div class="card back small"><div class="back-mark">◆</div></div>').join("");
  app.innerHTML = `<div class="screen battle">
    <div class="top-row">${heroHtml(enemy, "enemy", state)}<div class="enemy-hand">${enemyHand}</div></div>
    ${boardRow(enemy, "enemy", state)}
    <div class="middle"><div class="turn">Turn ${state.turn}</div>
      <div class="log">${esc(state.log[0] || "Your move.")}</div>
      <button id="sound" class="small-button" title="Toggle sound">🔊</button>
      <button id="end-turn" class="big-button">End turn (E)</button></div>
    <div class="battle-log">${state.log.slice(0,4).map(x=>`<div>• ${esc(x)}</div>`).join("")}</div>
    ${boardRow(player, "player", state)}
    <div class="bottom-row">${heroHtml(player, "player", state)}<div class="hand">${hand}</div></div>
  </div>`;
}

export function renderOver(app, state) {
  const won = state.winner === "player";
  app.innerHTML = `<div class="screen over-screen ${won ? "won" : "lost"}">
    <div class="flame">${won ? "♛" : "✦"}</div>
    <h1>${won ? "Victory!" : "Defeat"}</h1>
    <p class="tagline">${won
      ? `The Ash Queen's crown cools in the embers. You finished with ${state.player.hp} health on turn ${state.turn}.`
      : `The Ash Queen keeps her throne this time. She had ${state.enemy.hp} health left on turn ${state.turn}.`}</p>
    <div class="final-score">You ♥ ${Math.max(0, state.player.hp)} &nbsp;—&nbsp; Ash Queen ♥ ${Math.max(0, state.enemy.hp)}</div>
    <button id="again" class="big-button">Duel again</button>
  </div>`;
}
