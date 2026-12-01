// The 12 beds: plant, water, harvest, weeds, aphids, wilt.
// One job: everything a plot of soil can be and do. The economy never touches a plot directly.

import { GRID, WILT_AFTER_DRY_DAYS, WILT_GROWTH_LOSS } from './config.js';
import { cropById, isRipe, stageOf } from './crops.js';

/** A fresh empty bed. water 0–2 (dry/moist/wet), growth in days, dryDays since last water. */
export function emptyPlot() {
  return {
    crop: null, growth: 0, water: 0, dryDays: 0,
    wilted: false, weed: false, aphid: false,
  };
}

/** The 12 beds, row-major: bed 0 is top-left, bed 11 bottom-right. */
export function createBeds() {
  const beds = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) beds.push(emptyPlot());
  return beds;
}

/** Stage of the crop in a plot (0 when empty). */
export function plotStage(plot) {
  if (!plot.crop) return 0;
  return stageOf(plot.growth, cropById(plot.crop));
}

/** Is this plot holding a ripe crop? */
export function plotRipe(plot) {
  return !!plot.crop && isRipe(plot.growth, cropById(plot.crop));
}

/**
 * Plant a seed in an empty plot. Returns false when the bed is taken (nothing changes).
 * The caller checks the seed pouch; this only changes the soil.
 */
export function plantSeed(plot, cropId) {
  if (plot.crop) return false;
  plot.crop = cropId;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.weed = false;
  plot.aphid = false;
  return true;
}

/** Water a plot: raises moisture to wet (2). Returns false when already wet. */
export function waterPlot(plot) {
  if (plot.water >= 2) return false;
  plot.water = 2;
  plot.dryDays = 0;
  if (plot.wilted) {
    plot.wilted = false;
    plot.growth = Math.max(0, plot.growth - WILT_GROWTH_LOSS);
  }
  return true;
}

/**
 * Pick a ripe crop. Returns the crop id, or null when nothing ripe is there.
 * Picking leaves the bed dug and ready: dry soil, no weeds, no aphids.
 */
export function harvestPlot(plot) {
  if (!plotRipe(plot)) return null;
  const cropId = plot.crop;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.weed = false;
  plot.aphid = false;
  return cropId;
}

/** Dig a bed clear (shovel): removes crop, weeds and aphids, leaves dry empty soil. */
export function clearPlot(plot) {
  const hadCrop = !!plot.crop;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 0;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.weed = false;
  plot.aphid = false;
  return hadCrop;
}

/** Pull a weed off a plot. Returns true when a weed was there. */
export function pullWeed(plot) {
  if (!plot.weed) return false;
  plot.weed = false;
  return true;
}

/** Shoo aphids off a plot. Returns true when aphids were there. */
export function shooAphids(plot) {
  if (!plot.aphid) return false;
  plot.aphid = false;
  return true;
}

/**
 * One night of growth for a plot, at the end of a day.
 * `rate` is the season rate for its crop (1 in season, 0.5 out); `bee` is true when a bee
 * visited this flowering plot today. Watered soil grows and dries by one; dry soil stalls,
 * and after enough dry days the plant wilts. Returns 'grew' | 'stalled' | 'wilted' | 'idle'.
 */
export function growOvernight(plot, rate, bee) {
  if (!plot.crop) return 'idle';
  if (plotRipe(plot)) {
    // A ripe crop waits in the bed; it still drinks, so it still dries.
    plot.water = Math.max(0, plot.water - 1);
    return 'idle';
  }
  if (plot.water <= 0) {
    plot.dryDays += 1;
    if (plot.dryDays >= WILT_AFTER_DRY_DAYS && !plot.wilted) {
      plot.wilted = true;
      return 'wilted';
    }
    return 'stalled';
  }
  let speed = rate;
  if (plot.weed) speed *= 0.5;
  if (plot.aphid) speed *= 0.5;
  if (bee) speed += 0.5;
  plot.growth = Math.min(cropById(plot.crop).days, plot.growth + speed);
  plot.water = Math.max(0, plot.water - 1);
  plot.dryDays = 0;
  return 'grew';
}
