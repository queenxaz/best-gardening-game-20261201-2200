// main.js — boots Sunnybrook Hollow: creates the game, wires input, and runs
// the animation loop. ?shot=<name> stages a deterministic scene for screenshots.
import { createGame } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot, demoGarden } from './shots.js';

const canvas = document.getElementById('game');
const game = createGame();
game.canvas = canvas;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot && applyShot(game, shot)) {
  document.title = `Sunnybrook Hollow — shot: ${shot}`;
} else {
  demoGarden(game); // a lively garden behind the title screen
}

attachInput(canvas, game);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  game.sparkle = now / 1000;
  for (const t of game.toasts) t.life -= dt;
  game.toasts = game.toasts.filter((t) => t.life > 0);
  render(game, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for debugging in the browser console.
window.__game = game;
