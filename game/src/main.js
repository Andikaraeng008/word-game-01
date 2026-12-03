// Vowel Drought — boot. Reads ?shot=start|play|end&seed=N from the URL:
// a shot stages a deterministic scene for screenshots, otherwise the game
// opens on the title screen and the timer runs in real time.
import { SCREEN_PLAY, createGame, tick } from './game.js';
import { bindInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

let game;
let tileClick;

if (shot !== null) {
  game = stageShot(shot, seed);
  tileClick = bindInput(game, () => render(game, tileClick));
  render(game, tileClick);
} else {
  game = createGame(seed);
  tileClick = bindInput(game, () => render(game, tileClick));
  render(game, tileClick);
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    const before = game.screen;
    tick(game, dt);
    if (game.screen !== before || game.screen === SCREEN_PLAY) render(game, tileClick);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
