// The 8 crops of Tansy & Thyme: seasons, schedules, prices.
// One job: everything a crop is — the beds and the economy read this, never hard-code a crop.

/** Season ids, in year order. */
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = ['#7cb85c', '#e8a91c', '#d97b2f', '#7fa8c9'];

/**
 * Each crop: id, name, emoji-free glyph drawn by render, days to ripen, seed cost, sale price,
 * the seasons it loves (full speed there, half speed elsewhere), and a one-line flavour note.
 * Days are the growth needed at full speed; a ripe crop waits in the bed until picked.
 */
export const CROPS = [
  {
    id: 'lettuce', name: 'Lettuce', glyph: 'leaf', days: 2, seedCost: 3, sellPrice: 8,
    seasons: ['Spring', 'Autumn'], note: 'Quick and cool-loving',
  },
  {
    id: 'pea', name: 'Pea', glyph: 'vine', days: 3, seedCost: 4, sellPrice: 12,
    seasons: ['Spring'], note: 'Climbs fast in spring',
  },
  {
    id: 'carrot', name: 'Carrot', glyph: 'tops', days: 3, seedCost: 4, sellPrice: 14,
    seasons: ['Spring', 'Autumn'], note: 'Sweet after a chill',
  },
  {
    id: 'kale', name: 'Kale', glyph: 'curly', days: 4, seedCost: 5, sellPrice: 16,
    seasons: ['Autumn', 'Winter'], note: 'Frost makes it sweeter',
  },
  {
    id: 'tomato', name: 'Tomato', glyph: 'bush', days: 4, seedCost: 6, sellPrice: 18,
    seasons: ['Summer'], note: 'Needs the long sun',
  },
  {
    id: 'sunflower', name: 'Sunflower', glyph: 'sun', days: 5, seedCost: 5, sellPrice: 22,
    seasons: ['Summer'], note: 'Tall as the gardener',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', glyph: 'round', days: 6, seedCost: 8, sellPrice: 34,
    seasons: ['Autumn'], note: 'The festival prize',
  },
  {
    id: 'moonpetal', name: 'Moonpetal', glyph: 'glow', days: 7, seedCost: 12, sellPrice: 60,
    seasons: ['Autumn', 'Winter'], note: 'Blooms only under cold moons',
  },
];

/** Look a crop up by id; throws on an unknown id so a typo fails loudly in tests. */
export function cropById(id) {
  const crop = CROPS.find((c) => c.id === id);
  if (!crop) throw new Error(`unknown crop: ${id}`);
  return crop;
}

/** Growth rate multiplier for a crop in a season: 1 in season, 0.5 out of it. */
export function seasonRate(crop, season) {
  return crop.seasons.includes(season) ? 1 : 0.5;
}

/** Stage (0–4) from growth progress 0..days: thresholds at 0, 25%, 50%, 75%, 100%. */
export function stageOf(growth, crop) {
  if (growth <= 0) return 0;
  const ratio = growth / crop.days;
  if (ratio >= 1) return 4;
  if (ratio >= 0.75) return 3;
  if (ratio >= 0.5) return 2;
  if (ratio >= 0.25) return 1;
  return 0;
}

/** Whether a crop is ripe and ready to pick. */
export function isRipe(growth, crop) {
  return growth >= crop.days;
}
