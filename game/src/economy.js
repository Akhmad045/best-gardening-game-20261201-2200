// Coins, seeds, the harvest basket and the market orders.
// One job: everything the gardener owns and owes. The beds never touch money.

import { ORDER_BONUS, ORDER_COUNT, SEED_PACK_SIZE, START_COINS, START_SEEDS } from './config.js';
import { CROPS, cropById } from './crops.js';

/** A fresh purse: starting coins, the inherited seed pouch, an empty basket, no orders yet. */
export function createEconomy() {
  return {
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {},
    orders: [],
    sold: 0,
    harvested: 0,
    earned: 0,
  };
}

/** How many of a seed the pouch holds. */
export function seedCount(economy, cropId) {
  return economy.seeds[cropId] ?? 0;
}

/** Take one seed out of the pouch. False when none is left. */
export function spendSeed(economy, cropId) {
  if (seedCount(economy, cropId) <= 0) return false;
  economy.seeds[cropId] -= 1;
  return true;
}

/** Buy a packet (3 seeds) of a crop. False when the gardener cannot afford it. */
export function buySeeds(economy, cropId) {
  const crop = cropById(cropId);
  const price = crop.seedCost * SEED_PACK_SIZE;
  if (economy.coins < price) return false;
  economy.coins -= price;
  economy.seeds[cropId] = seedCount(economy, cropId) + SEED_PACK_SIZE;
  return true;
}

/** Price of one seed packet of a crop. */
export function packPrice(cropId) {
  return cropById(cropId).seedCost * SEED_PACK_SIZE;
}

/** Drop a harvested crop into the basket. */
export function addToBasket(economy, cropId) {
  economy.basket[cropId] = (economy.basket[cropId] ?? 0) + 1;
  economy.harvested += 1;
}

/** Coins the whole basket would fetch at market price. */
export function basketValue(economy) {
  let value = 0;
  for (const [cropId, count] of Object.entries(economy.basket)) {
    value += cropById(cropId).sellPrice * count;
  }
  return value;
}

/** How many items sit in the basket. */
export function basketCount(economy) {
  return Object.values(economy.basket).reduce((a, b) => a + b, 0);
}

/** Sell the whole basket at market price. Returns the coins earned (0 when empty). */
export function sellBasket(economy) {
  const value = basketValue(economy);
  if (value <= 0) return 0;
  economy.basket = {};
  economy.coins += value;
  economy.sold += value;
  economy.earned += value;
  return value;
}

/** One market order: { crop, qty, reward }. Reward is 1.5x the market value, rounded. */
export function makeOrder(random, day) {
  // Later days ask for more: qty grows from 2 to 4 across the year.
  const qty = 2 + Math.min(2, Math.floor(day / 10));
  const crop = CROPS[Math.floor(random.next() * CROPS.length)];
  const reward = Math.round(crop.sellPrice * qty * ORDER_BONUS);
  return { crop: crop.id, qty, reward };
}

/** Deal three fresh orders for the morning. */
export function freshOrders(economy, random, day) {
  economy.orders = [];
  const used = new Set();
  for (let i = 0; i < ORDER_COUNT; i += 1) {
    let order = makeOrder(random, day);
    let guard = 0;
    while (used.has(order.crop) && guard < 12) {
      order = makeOrder(random, day);
      guard += 1;
    }
    used.add(order.crop);
    economy.orders.push(order);
  }
  return economy.orders;
}

/** Can the basket fill this order right now? */
export function canDeliver(economy, order) {
  return (economy.basket[order.crop] ?? 0) >= order.qty;
}

/**
 * Deliver an order from the basket. Returns the reward, or 0 when the basket is short.
 * The delivered crops leave the basket; the reward is pure bonus on top of market price.
 */
export function deliverOrder(economy, orderIndex) {
  const order = economy.orders[orderIndex];
  if (!order || !canDeliver(economy, order)) return 0;
  economy.basket[order.crop] -= order.qty;
  if (economy.basket[order.crop] <= 0) delete economy.basket[order.crop];
  economy.coins += order.reward;
  economy.earned += order.reward;
  economy.orders.splice(orderIndex, 1);
  return order.reward;
}

/** The festival score: coins in hand plus the basket's market value. */
export function scoreOf(economy) {
  return economy.coins + basketValue(economy);
}
