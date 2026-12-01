// The 28-day year: day, season, weather.
// One job: the calendar the whole game plants by — never keep a second copy of the date.

import { DAYS_PER_SEASON, TOTAL_DAYS, WEATHER, WEATHER_CHANCE } from './config.js';
import { SEASONS } from './crops.js';

/** A fresh calendar: day 1, Spring, sunny morning. */
export function createCalendar() {
  return { day: 1, weather: WEATHER.SUN, rainedToday: false };
}

/** Season name for a day number (1-based). */
export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

/** Day within its season (1–7). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Is this the last day of the year? The festival follows its evening. */
export function isLastDay(calendar) {
  return calendar.day >= TOTAL_DAYS;
}

/**
 * Roll tomorrow's weather from the seeded RNG.
 * Returns the weather id; rain is the only one that waters the beds.
 */
export function rollWeather(random) {
  const roll = random.next();
  if (roll < WEATHER_CHANCE.rain) return WEATHER.RAIN;
  if (roll < WEATHER_CHANCE.rain + WEATHER_CHANCE.cloud) return WEATHER.CLOUD;
  return WEATHER.SUN;
}

/** Advance to the next day with a freshly rolled weather. */
export function advanceDay(calendar, random) {
  calendar.day += 1;
  calendar.weather = rollWeather(random);
  calendar.rainedToday = calendar.weather === WEATHER.RAIN;
  return calendar;
}

/** A short label for the HUD: "Day 9 · Summer · Day 2 of 7 · Sunny". */
export function dayLabel(calendar) {
  const season = seasonOf(calendar.day);
  const weatherName = calendar.weather === WEATHER.RAIN ? 'Rainy'
    : calendar.weather === WEATHER.CLOUD ? 'Cloudy' : 'Sunny';
  return `Day ${calendar.day} · ${season} · ${weatherName}`;
}
