// Emberfall Duel entry: input handling and turn flow.
import { takeEnemyTurn } from "./ai.js";
import { renderBattle, renderOver, renderTitle } from "./render.js";
import { attack, newDuel, playCard, startTurn } from "./state.js";
import { CARD_POOL, makeCard } from "./cards.js";

const app = document.getElementById("app");
let soundOn=true, audioCtx=null;
function beep(freq=440,dur=.08){ if(!soundOn) return; try{ audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)(); const o=audioCtx.createOscillator(),g=audioCtx.createGain(); o.frequency.value=freq; g.gain.setValueAtTime(.08,audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur); o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime+dur);}catch(e){} }
let state = newDuel();

function show() {
  if (state.phase === "title") {
    renderTitle(app);
    document.getElementById("start").addEventListener("click", beginDuel);
  } else if (state.phase === "over") {
    renderOver(app, state);
    document.getElementById("again").addEventListener("click", () => {
      state = newDuel();
      beginDuel();
    });
  } else {
    renderBattle(app, state);
    wireBattle();
  }
}

function beginDuel() {
  state.phase = "battle";
  startTurn(state, state.player);
  state.log.unshift("The duel begins. Play a card or end your turn.");
  show();
}

function endTurn() {
  if (state.phase !== "battle") return;
  state.selected = null;
  startTurn(state, state.enemy);
  takeEnemyTurn(state);
  if (state.phase !== "battle") return show();
  state.turn += 1;
  startTurn(state, state.player);
  show();
}

function wireBattle() {
  document.getElementById("end-turn").addEventListener("click", ()=>{beep(330);endTurn();});
  const sb=document.getElementById("sound"); if(sb) sb.addEventListener("click",()=>{soundOn=!soundOn;sb.textContent=soundOn?"🔊":"🔇";beep(660);});
  app.querySelectorAll("[data-hand]").forEach((el) => {
    el.addEventListener("click", () => {
      if (playCard(state, state.player, state.enemy, Number(el.dataset.hand))) {beep(520);show();}
    });
  });
  app.querySelectorAll("[data-attacker]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = Number(el.dataset.attacker);
      const minion = state.player.board.find((m) => m.id === id);
      state.selected = minion && minion.ready && state.selected !== id ? id : null;
      show();
    });
  });
  app.querySelectorAll("[data-target]").forEach((el) => {
    el.addEventListener("click", () => {
      if (state.selected && attack(state, state.player, state.enemy, state.selected, Number(el.dataset.target))) { beep(180,.12);
        state.selected = null;
        show();
      }
    });
  });
  const enemyHero = app.querySelector("[data-hero]");
  if (enemyHero) {
    enemyHero.addEventListener("click", () => {
      if (state.selected && attack(state, state.player, state.enemy, state.selected, "hero")) { beep(140,.15);
        state.selected = null;
        show();
      }
    });
  }
}

document.addEventListener("keydown", (event) => {
  if (event.key === "e" || event.key === "E") endTurn();
  if ((event.key === "Enter" || event.key === " ") && state.phase === "title") beginDuel();
});

// Demo scenes for screenshots: ?scene=title|battle|won|lost renders a real game state.
function demoScene(scene) {
  state = newDuel(() => 0.42);
  if (scene === "title") return show();
  state.phase = "battle";
  state.turn = 6;
  state.player.hp = 24;
  state.enemy.hp = 19;
  state.player.maxEnergy = 6;
  state.player.energy = 4;
  state.enemy.maxEnergy = 5;
  state.enemy.energy = 0;
  const pick = (name, ready) => {
    const card = makeCard(CARD_POOL.find((c) => c.name === name));
    card.ready = ready;
    return card;
  };
  state.enemy.board = [pick("Coral Warden", false), pick("Ember Knight", false)];
  state.player.board = [pick("Ancient Treant", true), pick("Flame Juggler", true)];
  state.player.hand = [pick("Magma Brute", false), pick("Tide Sprite", false), pick("Venom Dryad", false)];
  state.player.armor=2; state.log=["Flame Juggler hit Ash Queen for 1. Your move.","You played Ancient Treant.","Ash Queen played Coral Warden."];
  if (scene === "won") {
    state.enemy.hp = 0;
    state.phase = "over";
    state.winner = "player";
  }
  if (scene === "lost") {
    state.player.hp = 0;
    state.phase = "over";
    state.winner = "enemy";
  }
  show();
}

const scene = new URLSearchParams(location.search).get("scene");
if (scene) demoScene(scene);
else show();
