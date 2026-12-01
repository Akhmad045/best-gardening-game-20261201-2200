// Tuning numbers, palette and layout for Tansy & Thyme.
// One job: every number the rest of the game agrees on lives here.

/** Fixed logical field; the canvas scales to the window. */
export const FIELD = { width: 1280, height: 720 };

/** Fixed simulation step, seconds. */
export const STEP = 1 / 60;

/** localStorage key for the best festival score. */
export const BEST_KEY = 'tansy-and-thyme-best';

/** The year: 7 days per season, 28 days, festival at the end of day 28. */
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const FESTIVAL_GOAL = 300;

/** Garden grid: 4 columns x 3 rows of beds. */
export const GRID = { cols: 4, rows: 3 };
/** Bed rectangles, computed from the garden area in render; kept here as the source of truth. */
export const GARDEN = { x: 36, y: 96, w: 872, h: 500 };
export const BED_GAP = 14;
/** Right panel (tools, orders, basket, goal) and bottom bar (seed packets). */
export const PANEL = { x: 928, y: 96, w: 316, h: 500 };
export const SEED_BAR = { x: 36, y: 612, w: 872, h: 84 };
export const POND = { x: 940, y: 612, w: 304, h: 84 };

/** Tools, in toolbar order. */
export const TOOL_TROWEL = 0;
export const TOOL_CAN = 1;
export const TOOL_BASKET = 2;
export const TOOL_SHOVEL = 3;
export const TOOLS = [
  { id: TOOL_TROWEL, name: 'Trowel', key: '1', hint: 'Plant the selected seed' },
  { id: TOOL_CAN, name: 'Watering Can', key: '2', hint: 'Water a bed (6 waters, refill at the pond)' },
  { id: TOOL_BASKET, name: 'Harvest Basket', key: '3', hint: 'Pick ripe crops' },
  { id: TOOL_SHOVEL, name: 'Shovel', key: '4', hint: 'Clear a bed, pull weeds' },
];

/** Watering-can capacity; refills free at the pond. */
export const CAN_CAPACITY = 6;

/** A bed left dry this many mornings in a row wilts (revivable, loses growth). */
export const WILT_AFTER_DRY_DAYS = 2;
/** Growth lost when a wilted plant is revived. */
export const WILT_GROWTH_LOSS = 0.5;
/** A flowering crop with a bee on it grows this much faster. */
export const BEE_BOOST = 0.5;
/** A weedy bed grows this much slower. */
export const WEED_SLOW = 0.5;
/** An aphid-struck crop grows this much slower until shooed. */
export const APHID_SLOW = 0.5;

/** Daily chances (per bed, rolled at End Day). */
export const WEED_CHANCE_EMPTY = 0.16;
export const WEED_CHANCE_PLANTED = 0.07;
export const APHID_CHANCE = 0.08;

/** Weather roll per day: sun / rain / cloud. Rain waters every bed +1. */
export const WEATHER = {
  SUN: 'sun',
  RAIN: 'rain',
  CLOUD: 'cloud',
};
export const WEATHER_CHANCE = { sun: 0.6, rain: 0.25, cloud: 0.15 };

/** Starting coins and the seed pouch the gardener inherits. */
export const START_COINS = 40;
export const START_SEEDS = {
  lettuce: 4, pea: 4, carrot: 3, kale: 2, tomato: 2, sunflower: 2, pumpkin: 1, moonpetal: 1,
};
/** Buying a packet adds this many seeds. */
export const SEED_PACK_SIZE = 3;

/** Market orders: how many are offered each morning, and the bonus over market price. */
export const ORDER_COUNT = 3;
export const ORDER_BONUS = 1.5;

/** Growth stages: 0 seed, 1 sprout, 2 leafy, 3 flowering, 4 ripe. */
export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Flowering', 'Ripe'];
export const STAGE_COUNT = 5;

/** Festival titles by final coins. */
export function festivalTitle(coins) {
  if (coins >= 300) return 'Master Gardener';
  if (coins >= 200) return 'Green Thumb';
  if (coins >= 100) return 'Gardener';
  return 'Sprout';
}

export const PALETTE = {
  skySpring: '#bfe6c8',
  skySummer: '#a8dcf0',
  skyAutumn: '#f2cf9a',
  skyWinter: '#cdd8e8',
  grass: '#7cb85c',
  grassDark: '#5da244',
  soil: '#6b4a2f',
  soilDark: '#54371f',
  soilWet: '#4a2f1c',
  furrow: '#7d5a38',
  fence: '#a9805a',
  cottageWall: '#f3e3c2',
  cottageRoof: '#b65c4a',
  wood: '#8a6a44',
  pond: '#7cc4de',
  pondDeep: '#4a9ec2',
  hud: '#2f3b2a',
  hudPanel: '#fdf6e3',
  hudPanelEdge: '#c9b489',
  ink: '#2e2a1e',
  inkSoft: '#6b6250',
  gold: '#e8a91c',
  coin: '#f5c542',
  water: '#4aa8dd',
  bee: '#f2c230',
  red: '#c0392b',
  white: '#fffdf5',
};
