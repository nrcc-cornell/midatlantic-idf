// Shared color scale for the county change-factor map and its legend.
// Values are median change factors. 1.0 = white (no change), below 1.0 shifts
// yellow -> brown, above 1.0 shifts green -> blue -> purple.
// Values outside DOMAIN are clamped to the end colors.

// export const DOMAIN = [0.9, 1.6];
// const LEGEND_TICKS = [0.9, 1.0, 1.2, 1.4, 1.6];
export const DOMAIN = [0.9, 2.0];
const LEGEND_TICKS = [0.9, 1.0, 1.1, 1.4, 1.7, 2.0];

const NEUTRAL = 1.0;
const NEUTRAL_COLOR = "#ffffff";

// Colors for each arm, ordered from the neutral point outward. Stop values are
// computed from DOMAIN, so only these lists (not the domain) need editing when
// the palette changes.
const LOW_COLORS = ["#fe9929", "#fec44f", "#fee391", "#fff7bc"]; // DOMAIN[0] -> just below 1.0

// Upper arm stops, each at a fraction of the distance from NEUTRAL to DOMAIN[1]
// (0 = NEUTRAL, 1 = DOMAIN[1]). The greens are packed close to NEUTRAL so the
// white-to-green transition is short; blue and purple keep even spacing.
const HIGH_STOPS = [
  { color: "#c7e9c0", at: 0.05 },
  { color: "#74c476", at: 0.1 },
  { color: "#238b45", at: 0.15 },
  { color: "#2171b5", at: 2 / 3 },
  { color: "#6a51a3", at: 5 / 6 },
  { color: "#3f007d", at: 1 },
];

// Low arm spans [DOMAIN[0], 1.0), evenly spaced.
const buildColorStops = () => {
  const [min, max] = DOMAIN;
  const low = LOW_COLORS.map((color, i) => ({
    value: min + ((NEUTRAL - min) * i) / LOW_COLORS.length,
    color,
  }));
  const high = HIGH_STOPS.map(({ color, at }) => ({
    value: NEUTRAL + (max - NEUTRAL) * at,
    color,
  }));
  return [...low, { value: NEUTRAL, color: NEUTRAL_COLOR }, ...high];
};

// Piecewise-linear stops, sorted by value. Interpolated in RGB space.
const COLOR_STOPS = buildColorStops();

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const STOPS = COLOR_STOPS.map(({ value, color }) => ({
  value,
  rgb: hexToRgb(color),
}));

export const getColor = (median) => {
  const value = Math.min(Math.max(median, DOMAIN[0]), DOMAIN[1]);

  let upper = STOPS.findIndex((stop) => stop.value >= value);
  if (upper <= 0) upper = 1;
  const lo = STOPS[upper - 1];
  const hi = STOPS[upper];

  const t = (value - lo.value) / (hi.value - lo.value);
  const [r, g, b] = lo.rgb.map((c, i) => Math.round(c + t * (hi.rgb[i] - c)));
  return `rgba(${r}, ${g}, ${b}, 1)`;
};

export const getLegendGradient = () => {
  const [min, max] = DOMAIN;
  const stops = COLOR_STOPS.map(({ value, color }) => {
    const pct = ((value - min) / (max - min)) * 100;
    return `${color} ${pct.toFixed(2)}%`;
  });
  return `linear-gradient(90deg, ${stops.join(", ")})`;
};

// Legend tick values: the domain minimum, the neutral point, the green and blue
// stops on the upper arm, and the domain maximum. Returned in ascending order
// with no duplicates or undefined entries.
export const getLegendTicks = () => {
  const unique = LEGEND_TICKS.filter((tick, i) => LEGEND_TICKS.indexOf(tick) === i);
  return unique.sort((a, b) => a - b);
};

// Position (percent from the left edge of the bar) for a value on the scale.
export const getLegendPosition = (value) =>
  ((value - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0])) * 100;
