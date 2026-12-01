// The state machine: screens, the gardener, tools, days, bees, events.
// One job: the rules that turn clicks and mornings into a garden.

import {
  BED_GAP, CAN_CAPACITY, FESTIVAL_GOAL, GARDEN, GRID, POND,
} from './config.js';
import { createCalendar, advanceDay, isLastDay, seasonOf } from './calendar.js';
import {
  createBeds, plantSeed, waterPlot, harvestPlot, clearPlot, pullWeed, shooAphids,
  growOvernight, plotRipe, plotStage,
} from './beds.js';
import {
  createEconomy, spendSeed, buySeeds, addToBasket, sellBasket, freshOrders,
  deliverOrder, canDeliver, scoreOf,
} from './economy.js';
import { cropById, seasonRate } from './crops.js';
import { createAudio } from './audio.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1;
export const EVENT_WATERED = 2;
export const EVENT_HARVEST = 4;
export const EVENT_SOLD = 8;
export const EVENT_DAY = 16;
export const EVENT_FESTIVAL = 32;
export const EVENT_ERROR = 64;

/** Bed rectangles, shared with render: 4 x 3 beds inside GARDEN with BED_GAP gutters. */
export function bedRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  const w = (GARDEN.w - BED_GAP * (GRID.cols - 1)) / GRID.cols;
  const h = (GARDEN.h - BED_GAP * (GRID.rows - 1)) / GRID.rows;
  return {
    x: GARDEN.x + col * (w + BED_GAP),
    y: GARDEN.y + row * (h + BED_GAP),
    w, h,
  };
}

/** Which bed, if any, is under garden point (x, y)? Returns the bed index or -1. */
export function bedAt(x, y) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

/** Is the pond under point (x, y)? */
export function pondAt(x, y) {
  return x >= POND.x && x <= POND.x + POND.w && y >= POND.y && y <= POND.y + POND.h;
}

/** Bees drift the garden; 3 of them, each with a home bed to visit. */
function createBees(random) {
  const bees = [];
  for (let i = 0; i < 3; i += 1) {
    bees.push({
      x: 120 + random.next() * 700, y: 160 + random.next() * 380,
      target: Math.floor(random.next() * 12), pause: random.next() * 2,
    });
  }
  return bees;
}

/** A fresh world: day 1, Spring, an empty garden, the inherited pouch, three morning orders. */
export function createWorld(random) {
  const calendar = createCalendar();
  const economy = createEconomy();
  freshOrders(economy, random, calendar.day);
  return {
    random,
    calendar,
    beds: createBeds(),
    economy,
    bees: createBees(random),
    butterflies: [
      { x: 200, y: 140, phase: 0 }, { x: 700, y: 200, phase: 2.1 }, { x: 480, y: 480, phase: 4.2 },
    ],
    // The gardener: where they stand (garden coordinates), which tool is in hand,
    // which seed is selected, how much water the can holds.
    gardener: { x: 470, y: 560, tool: 1, seed: 'tomato', can: CAN_CAPACITY, moving: false },
    time: 0,
    over: false,
    festival: false,
    message: 'Welcome to Tansy & Thyme — plant a seed, water it, harvest it ripe.',
    messageUntil: 0,
    lastWateredAt: -99,
    audio: createAudio(),
    lastEvent: EVENT_NONE,
  };
}

/** Reset a world to day 1 (the same RNG stream continues; shots re-seed before staging). */
export function resetWorld(world) {
  const fresh = createWorld(world.random);
  Object.assign(world, fresh);
  return world;
}

/** Say something in the message line for a few seconds. */
function say(world, text, seconds = 4) {
  world.message = text;
  world.messageUntil = world.time + seconds;
}

/**
 * Use the gardener's current tool on a bed. Returns an event flag.
 * Planting spends a seed; watering spends can water; harvesting fills the basket.
 */
export function useToolOnBed(world, index) {
  const g = world.gardener;
  const plot = world.beds[index];
  if (!plot) return EVENT_NONE;
  const audio = world.audio;
  if (g.tool === 0) {
    // Trowel: plant the selected seed.
    if (plot.crop) {
      audio.error();
      say(world, 'That bed is already planted — pick another.');
      return EVENT_ERROR;
    }
    if (!spendSeed(world.economy, g.seed)) {
      audio.error();
      say(world, `No ${cropById(g.seed).name} seeds left — buy a packet below (B).`);
      return EVENT_ERROR;
    }
    plantSeed(plot, g.seed);
    audio.plant();
    say(world, `Planted ${cropById(g.seed).name} — water it so it grows.`);
    return EVENT_PLANTED;
  }
  if (g.tool === 1) {
    // Watering can.
    if (g.can <= 0) {
      audio.error();
      say(world, 'The can is empty — click the pond to refill it.');
      return EVENT_ERROR;
    }
    if (!waterPlot(plot)) {
      say(world, 'That bed is already soaked.');
      return EVENT_NONE;
    }
    g.can -= 1;
    world.lastWateredAt = world.time;
    audio.water();
    say(world, 'Watered — the soil will drink it overnight.');
    return EVENT_WATERED;
  }
  if (g.tool === 2) {
    // Harvest basket: weeds and aphids come off first, then the ripe crop.
    if (plot.weed) {
      pullWeed(plot);
      audio.weed();
      say(world, 'Weed pulled — the bed breathes again.');
      return EVENT_NONE;
    }
    if (plot.aphid) {
      shooAphids(plot);
      audio.weed();
      say(world, 'Aphids shooed off.');
      return EVENT_NONE;
    }
    if (!plotRipe(plot)) {
      audio.error();
      say(world, plot.crop
        ? `Not ripe yet — ${cropById(plot.crop).name} is ${['a seed', 'a sprout', 'leafy', 'flowering'][plotStage(plot)]}.`
        : 'Nothing to pick here yet.');
      return EVENT_ERROR;
    }
    const cropId = harvestPlot(plot);
    addToBasket(world.economy, cropId);
    audio.harvest();
    say(world, `Harvested ${cropById(cropId).name}! Sell it (S) or fill a market order.`);
    return EVENT_HARVEST;
  }
  // Shovel: pull weeds first, shoo aphids, then dig the bed clear.
  if (plot.weed) {
    pullWeed(plot);
    audio.weed();
    say(world, 'Weed pulled.');
    return EVENT_NONE;
  }
  if (plot.aphid) {
    shooAphids(plot);
    audio.weed();
    say(world, 'Aphids shooed off.');
    return EVENT_NONE;
  }
  if (clearPlot(plot)) {
    audio.weed();
    say(world, 'Bed dug clear — ready for a new seed.');
    return EVENT_NONE;
  }
  say(world, 'That bed is already empty soil.');
  return EVENT_NONE;
}

/** Refill the watering can at the pond. */
export function refillCan(world) {
  const g = world.gardener;
  if (g.can >= CAN_CAPACITY) {
    say(world, 'The can is already full.');
    return false;
  }
  g.can = CAN_CAPACITY;
  world.audio.water();
  say(world, 'Can refilled at the pond — 6 fresh waters.');
  return true;
}

/** Sell the whole basket. Returns an event flag. */
export function sellAll(world) {
  const earned = sellBasket(world.economy);
  if (earned > 0) {
    world.audio.coin();
    say(world, `Sold the basket for ${earned} coins!`);
    return EVENT_SOLD;
  }
  world.audio.error();
  say(world, 'The basket is empty — harvest something ripe first.');
  return EVENT_ERROR;
}

/** Deliver a market order by index. Returns an event flag. */
export function deliver(world, orderIndex) {
  const order = world.economy.orders[orderIndex];
  if (!order) return EVENT_ERROR;
  if (!canDeliver(world.economy, order)) {
    world.audio.error();
    say(world, 'The basket is short for that order — harvest more first.');
    return EVENT_ERROR;
  }
  const reward = deliverOrder(world.economy, orderIndex);
  world.audio.coin();
  say(world, `Order delivered — +${reward} coins!`);
  return EVENT_SOLD;
}

/** Buy a packet of the selected seed. */
export function buySelectedSeeds(world) {
  if (buySeeds(world.economy, world.gardener.seed)) {
    world.audio.coin();
    say(world, `Bought 3 ${cropById(world.gardener.seed).name} seeds.`);
    return true;
  }
  world.audio.error();
  say(world, 'Not enough coins for a seed packet yet.');
  return false;
}

/**
 * End the day: grow every bed overnight, roll weeds and aphids, deal the morning orders,
 * and advance the calendar. On day 28 the festival begins instead.
 */
export function endDay(world) {
  const season = seasonOf(world.calendar.day);
  const beeTargets = new Set();
  for (const bee of world.bees) {
    const plot = world.beds[bee.target];
    if (plot && plot.crop && plotStage(plot) === 3) beeTargets.add(bee.target);
  }
  let grew = 0;
  let wilted = 0;
  for (let i = 0; i < world.beds.length; i += 1) {
    const plot = world.beds[i];
    const result = growOvernight(plot, plot.crop ? seasonRate(cropById(plot.crop), season) : 1, beeTargets.has(i));
    if (result === 'grew') grew += 1;
    if (result === 'wilted') wilted += 1;
  }
  // Rain that fell during the day tops every bed up by one, ready for tomorrow.
  if (world.calendar.weather === 'rain') {
    for (const plot of world.beds) plot.water = Math.min(2, plot.water + 1);
  }
  // Weeds and aphids arrive overnight.
  for (const plot of world.beds) {
    const chance = plot.crop ? 0.07 : 0.16;
    if (!plot.weed && world.random.next() < chance) plot.weed = true;
    if (plot.crop && !plot.aphid && plotStage(plot) >= 2 && world.random.next() < 0.08) plot.aphid = true;
  }
  world.audio.dayEnd();
  if (isLastDay(world.calendar)) {
    world.over = true;
    world.festival = true;
    world.audio.festival();
    say(world, 'The Harvest Festival! The year is done — see how your garden did.', 999);
    return EVENT_FESTIVAL;
  }
  advanceDay(world.calendar, world.random);
  freshOrders(world.economy, world.random, world.calendar.day);
  world.gardener.can = CAN_CAPACITY;
  if (world.calendar.weather === 'rain') world.audio.rain();
  const parts = [];
  if (grew > 0) parts.push(`${grew} bed${grew === 1 ? '' : 's'} grew`);
  if (wilted > 0) parts.push(`${wilted} wilted — water them!`);
  if (world.calendar.weather === 'rain') parts.push('rain watered every bed');
  say(world, `Morning of Day ${world.calendar.day} (${seasonOf(world.calendar.day)}). ${parts.join(' · ') || 'A quiet night in the garden.'}`);
  return EVENT_DAY;
}

/** Festival score: coins + basket value. */
export function festivalScore(world) {
  return scoreOf(world.economy);
}

/** Has the gardener reached the festival goal? */
export function festivalWon(world) {
  return festivalScore(world) >= FESTIVAL_GOAL;
}

/** Step the ambient world forward (bees, butterflies, gardener drift). No rules change here. */
export function stepWorld(world, dt, input) {
  world.time += dt;
  const g = world.gardener;
  const speed = 420;
  let moved = false;
  if (input && input.pointerActive) {
    const px = input.pointerX;
    const py = input.pointerY;
    if (px >= GARDEN.x && px <= GARDEN.x + GARDEN.w && py >= GARDEN.y && py <= GARDEN.y + GARDEN.h) {
      const dx = px - g.x;
      const dy = py - g.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const stepLen = Math.min(dist, speed * dt);
        g.x += (dx / dist) * stepLen;
        g.y += (dy / dist) * stepLen;
        moved = true;
      }
    }
  }
  if (input) {
    if (input.directionX !== 0) {
      g.x = Math.max(GARDEN.x + 24, Math.min(GARDEN.x + GARDEN.w - 24, g.x + input.directionX * speed * dt));
      moved = true;
    }
    if (input.directionY !== 0) {
      g.y = Math.max(GARDEN.y + 24, Math.min(GARDEN.y + GARDEN.h - 24, g.y + input.directionY * speed * dt));
      moved = true;
    }
  }
  g.moving = moved;
  // Bees wander between beds, pausing over flowering ones.
  for (const bee of world.bees) {
    if (bee.pause > 0) {
      bee.pause -= dt;
      continue;
    }
    const r = bedRect(bee.target);
    const tx = r.x + r.w / 2;
    const ty = r.y + r.h / 2 - 20;
    const dx = tx - bee.x;
    const dy = ty - bee.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 12) {
      bee.pause = 1 + world.random.next() * 2;
      bee.target = Math.floor(world.random.next() * 12);
    } else {
      bee.x += (dx / dist) * 70 * dt;
      bee.y += (dy / dist) * 70 * dt + Math.sin(world.time * 9 + bee.target) * 12 * dt;
    }
  }
  for (const b of world.butterflies) {
    b.phase += dt * 0.7;
    b.x += Math.sin(b.phase) * 18 * dt;
    b.y += Math.cos(b.phase * 0.8) * 12 * dt;
  }
  if (world.messageUntil && world.time > world.messageUntil) {
    world.message = '';
    world.messageUntil = 0;
  }
  return EVENT_NONE;
}
