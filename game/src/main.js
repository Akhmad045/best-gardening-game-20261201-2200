// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and the Harvest Festival.
//
// ?seed=N fixes the garden's luck. ?shot=start|play|harvest|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  bedAt, createWorld, deliver, endDay, EVENT_FESTIVAL, pondAt, refillCan,
  resetWorld, sellAll, buySelectedSeeds, stepWorld, useToolOnBed,
} from './world.js';
import { createInput } from './input.js';
import { createRenderer, hitTest, hitTestSeeds, SCREEN_FESTIVAL, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { CROPS } from './crops.js';
import { scoreOf } from './economy.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

/** Number keys that pick a seed packet, in seed-bar order. */
const SEED_KEYS = ['Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
// Exposed for the playtest and the screenshot driver: the live world and its screen.
window.__game = { state: world, screen: SCREEN_TITLE };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  window.__game.screen = scene.screen;
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    resetWorld(world);
    world.audio.resume();
    accumulator = 0;
    screen = SCREEN_PLAY;
    window.__game.screen = screen;
    announce('Playing. Plant a seed, water it, harvest it ripe. Space ends the day.');
  }

  function endFestival() {
    screen = SCREEN_FESTIVAL;
    window.__game.screen = screen;
    const finalScore = scoreOf(world.economy);
    if (finalScore > best) {
      best = finalScore;
      saveBest(best);
    }
    announce(`Harvest Festival. Final score ${finalScore} coins. Best ${best}.`);
  }

  /** One click in play: pond, panel, seed bar, or a bed. */
  function handleClick(point) {
    if (pondAt(point.x, point.y)) {
      refillCan(world);
      return;
    }
    const hit = hitTest(world, point.x, point.y) ?? hitTestSeeds(world, point.x, point.y);
    if (hit) {
      if (hit.kind === 'tool') {
        world.gardener.tool = hit.id;
        world.audio.resume();
      } else if (hit.kind === 'seed') {
        world.gardener.seed = hit.id;
        world.gardener.tool = 0;
        world.audio.resume();
      } else if (hit.kind === 'order') {
        deliver(world, hit.index);
      } else if (hit.kind === 'sell') {
        sellAll(world);
      }
      return;
    }
    const bed = bedAt(point.x, point.y);
    if (bed >= 0) {
      world.audio.resume();
      useToolOnBed(world, bed);
    }
  }

  function handleKeys() {
    for (const code of input.takeKeys()) {
      if (code === 'Space' || code === 'Enter') {
        world.audio.resume();
        if (screen === SCREEN_TITLE || screen === SCREEN_FESTIVAL) startGame();
        else if (screen === SCREEN_PLAY) {
          if (endDay(world) === EVENT_FESTIVAL) endFestival();
        } else if (screen === SCREEN_PAUSED) {
          screen = SCREEN_PLAY;
          window.__game.screen = screen;
        }
      } else if (code === 'KeyP' || code === 'Escape') {
        if (screen === SCREEN_PLAY) {
          screen = SCREEN_PAUSED;
          window.__game.screen = screen;
          announce('Paused.');
        } else if (screen === SCREEN_PAUSED) {
          screen = SCREEN_PLAY;
          window.__game.screen = screen;
          announce('Playing.');
        }
      } else if (screen === SCREEN_PLAY) {
        if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3' || code === 'Digit4') {
          world.gardener.tool = Number(code.slice(-1)) - 1;
        } else if (SEED_KEYS.includes(code)) {
          world.gardener.seed = CROPS[SEED_KEYS.indexOf(code)].id;
          world.gardener.tool = 0;
        } else if (code === 'KeyB') {
          buySelectedSeeds(world);
        } else if (code === 'KeyV') {
          sellAll(world);
        } else if (code === 'KeyM') {
          const muted = world.audio.toggleMute();
          announce(muted ? 'Muted.' : 'Sound on.');
        }
      }
    }
    for (const point of input.takeClicks()) {
      world.audio.resume();
      if (screen === SCREEN_TITLE || screen === SCREEN_FESTIVAL) startGame();
      else if (screen === SCREEN_PLAY) handleClick(point);
      else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        window.__game.screen = screen;
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleKeys();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        stepWorld(world, STEP, screen === SCREEN_PLAY ? input : null);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting a day slip by unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      window.__game.screen = screen;
      announce('Paused.');
    }
  });

  announce('Tansy and Thyme. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
