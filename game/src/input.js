// Vowel Drought — keyboard and mouse input. Every control on screen has
// a key, and every key has a button, so the game plays with either.
import {
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_ROUND,
  SCREEN_TITLE,
  clearPicked,
  nextRound,
  newRack,
  pickLetter,
  pickTile,
  shuffleRack,
  startGame,
  submitWord,
  undoPick,
} from './game.js';

/**
 * Wire the buttons and the keyboard to a game, re-rendering after every
 * move. `redraw` is the renderer's draw call.
 */
export function bindInput(game, redraw) {
  const draw = () => redraw();

  const tileClick = (index) => {
    pickTile(game, index);
    draw();
  };
  const submit = () => {
    submitWord(game);
    draw();
  };

  document.getElementById('btn-start').addEventListener('click', () => {
    startGame(game);
    draw();
  });
  document.getElementById('btn-submit').addEventListener('click', submit);
  document.getElementById('btn-clear').addEventListener('click', () => {
    clearPicked(game);
    draw();
  });
  document.getElementById('btn-shuffle').addEventListener('click', () => {
    shuffleRack(game);
    draw();
  });
  document.getElementById('btn-newrack').addEventListener('click', () => {
    newRack(game);
    draw();
  });
  document.getElementById('btn-help').addEventListener('click', () => {
    game.screen = SCREEN_TITLE;
    draw();
  });
  document.getElementById('btn-next').addEventListener('click', () => {
    nextRound(game);
    draw();
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    startGame(game);
    draw();
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (game.screen === SCREEN_TITLE && key === 'Enter') {
      startGame(game);
      draw();
      return;
    }
    if (game.screen === SCREEN_ROUND && key === 'Enter') {
      nextRound(game);
      draw();
      return;
    }
    if (game.screen === SCREEN_OVER && key === 'Enter') {
      startGame(game);
      draw();
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    if (key === 'Enter') {
      submit();
      return;
    }
    if (key === 'Backspace') {
      undoPick(game);
      draw();
      return;
    }
    if (key === 'Escape') {
      clearPicked(game);
      draw();
      return;
    }
    // Shortcuts first: R, S and H are letters too, so they must win over
    // picking a tile with the same letter.
    const upper = key.toUpperCase();
    if (upper === 'R') {
      newRack(game);
      draw();
      return;
    }
    if (upper === 'S') {
      shuffleRack(game);
      draw();
      return;
    }
    if (upper === 'H') {
      game.screen = SCREEN_TITLE;
      draw();
      return;
    }
    if (/^[A-Z]$/.test(upper)) {
      pickLetter(game, upper);
      draw();
    }
  });

  return tileClick;
}
