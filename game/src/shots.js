// The screenshot scenes behind ?shot=start|play|harvest|end. Each one sets a real garden
// up from a fresh seeded world — planted beds at several growth stages, a watering can in
// hand, a seed and harvest inventory, the season's calendar on screen — then lets the bees
// and butterflies drift a few seconds, so the frame is what a real game looks like and the
// same seed always gives the same frame.
import { createRandom } from './random.js';
import { resetWorld, stepWorld } from './world.js';
import { plantSeed } from './beds.js';
import { addToBasket, freshOrders } from './economy.js';
import { SCREEN_FESTIVAL, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Plant a crop in a bed and set its growth and water directly (a staged garden). */
function setPlot(world, index, cropId, growth, water) {
  const plot = world.beds[index];
  plantSeed(plot, cropId);
  plot.growth = growth;
  plot.water = water;
}

/** Let the ambient world drift so bees and butterflies are mid-flight in the shot. */
function drift(world, seconds) {
  for (let i = 0; i < seconds * 60; i += 1) stepWorld(world, 1 / 60, null);
}

/** Fresh world from seed 1, staged for the named scene. */
function stageWorld(world) {
  world.random = createRandom(1);
  resetWorld(world);
  world.gardener.tool = 1;
  return world;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the best score.
 * Unknown names stage the title scene.
 */
export function stageShot(name, world) {
  stageWorld(world);
  const g = world.gardener;

  if (name === 'play') {
    // Day 9, high Summer: a working garden, the can in hand, mid-water.
    world.calendar.day = 9;
    world.calendar.weather = 'sun';
    world.economy.coins = 120;
    world.economy.seeds = { lettuce: 3, pea: 2, carrot: 4, kale: 2, tomato: 3, sunflower: 1, pumpkin: 1, moonpetal: 0 };
    setPlot(world, 0, 'tomato', 4, 2);      // ripe
    setPlot(world, 1, 'tomato', 3.2, 1);    // flowering
    setPlot(world, 2, 'sunflower', 4.6, 2); // flowering, tall
    setPlot(world, 3, 'lettuce', 2, 1);      // ripe, quick
    setPlot(world, 4, 'pea', 1.2, 2);        // sprout
    setPlot(world, 5, 'carrot', 2.4, 0);     // leafy, dry
    setPlot(world, 6, 'sunflower', 1.0, 2);  // sprout
    setPlot(world, 7, 'tomato', 0, 2);       // just seeded
    setPlot(world, 8, 'lettuce', 1.4, 1);    // sprout
    setPlot(world, 9, 'pea', 3, 2);          // ripe
    world.beds[5].weed = true;
    world.beds[2].aphid = false;
    addToBasket(world.economy, 'tomato');
    addToBasket(world.economy, 'tomato');
    addToBasket(world.economy, 'carrot');
    freshOrders(world.economy, world.random, 9);
    g.tool = 1;
    g.can = 4;
    g.x = 560;
    g.y = 300;
    world.lastWateredAt = world.time;
    world.message = 'Summer, Day 9 — the tomatoes are ripe and the bees are busy.';
    world.messageUntil = 999;
    drift(world, 3);
    // The can has just watered a bed, so droplets are falling in the shot.
    world.lastWateredAt = world.time;
    return { screen: SCREEN_PLAY, best: 120 };
  }

  if (name === 'harvest') {
    // Day 20, Autumn: the festival beds, ripe pumpkins and carrots, a full basket.
    world.calendar.day = 20;
    world.calendar.weather = 'sun';
    world.economy.coins = 210;
    world.economy.seeds = { lettuce: 2, pea: 1, carrot: 2, kale: 3, tomato: 1, sunflower: 0, pumpkin: 2, moonpetal: 1 };
    setPlot(world, 0, 'pumpkin', 6, 1);   // ripe
    setPlot(world, 1, 'pumpkin', 5.2, 2); // flowering
    setPlot(world, 2, 'carrot', 3, 1);    // ripe
    setPlot(world, 3, 'carrot', 3, 2);    // ripe
    setPlot(world, 4, 'kale', 3.4, 2);    // flowering
    setPlot(world, 5, 'tomato', 4, 0);    // ripe, dry
    setPlot(world, 6, 'moonpetal', 5.8, 2); // flowering, glowing
    setPlot(world, 7, 'lettuce', 2, 1);   // ripe
    setPlot(world, 8, 'pumpkin', 2.2, 1); // leafy
    setPlot(world, 9, 'kale', 1.6, 2);    // sprout
    world.beds[5].wilted = false;
    addToBasket(world.economy, 'pumpkin');
    addToBasket(world.economy, 'pumpkin');
    addToBasket(world.economy, 'pumpkin');
    addToBasket(world.economy, 'carrot');
    addToBasket(world.economy, 'carrot');
    addToBasket(world.economy, 'tomato');
    addToBasket(world.economy, 'tomato');
    freshOrders(world.economy, world.random, 20);
    g.tool = 2;
    g.x = 300;
    g.y = 260;
    world.message = 'Autumn, Day 20 — pumpkins ripe, basket full, festival in 8 days.';
    world.messageUntil = 999;
    drift(world, 3);
    return { screen: SCREEN_PLAY, best: 210 };
  }

  if (name === 'end') {
    // Day 28: the Harvest Festival, goal met.
    world.calendar.day = 28;
    world.calendar.weather = 'sun';
    world.economy.coins = 320;
    world.economy.harvested = 26;
    world.economy.earned = 410;
    world.economy.sold = 280;
    setPlot(world, 0, 'pumpkin', 6, 1);
    setPlot(world, 1, 'sunflower', 5, 2);
    setPlot(world, 2, 'moonpetal', 7, 2);
    setPlot(world, 3, 'tomato', 4, 1);
    setPlot(world, 4, 'carrot', 3, 2);
    setPlot(world, 5, 'kale', 4, 1);
    addToBasket(world.economy, 'pumpkin');
    addToBasket(world.economy, 'moonpetal');
    world.over = true;
    world.festival = true;
    world.message = '';
    world.messageUntil = 0;
    drift(world, 2);
    return { screen: SCREEN_FESTIVAL, best: 320 };
  }

  // start: Day 1, Spring — a fresh garden with a few beds already growing, title over it.
  world.calendar.day = 1;
  world.calendar.weather = 'sun';
  world.economy.coins = 40;
  setPlot(world, 0, 'lettuce', 0, 1);   // seed
  setPlot(world, 1, 'pea', 1.1, 2);     // sprout
  setPlot(world, 2, 'tomato', 2.2, 1);  // leafy
  setPlot(world, 3, 'carrot', 0.6, 2);  // sprout
  setPlot(world, 4, 'sunflower', 3.1, 2); // flowering
  setPlot(world, 5, 'lettuce', 2, 0);   // ripe
  g.tool = 1;
  g.can = 6;
  g.x = 470;
  g.y = 420;
  world.message = 'Welcome to Tansy & Thyme — plant a seed, water it, harvest it ripe.';
  world.messageUntil = 999;
  drift(world, 2);
  return { screen: SCREEN_TITLE, best: 0 };
}
