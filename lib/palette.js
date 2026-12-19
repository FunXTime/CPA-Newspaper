export const PALETTES = ["DEFAULT", "MM", "LC", "HW", "CC"];
export const PAGE_TYPES = ["landing", "regular"];
export const DEFAULT_PAGE_TYPE = "regular";
export const SPREAD_PAGE_TYPES = ["regular"];
export const PAGE_TITLE_KEYS = ["left_title", "right_title"];

export const pageImageUrl = (palette, type) => `/pages/${palette}/${type}.png`;

export const PALETTE_THEMES = {
  DEFAULT: {
    text: { dark: "#333333", light: "#ececec" },
    headingOutline: { dark: "#cccccc", light: "#444444" },
    fold: { paperColor: "#ffffff", behindColor: "#efefef", strokeColor: "#000000" }
  },
  MM: {
    text: { dark: "#333333", light: "#ececec" },
    headingOutline: { dark: "#cccccc", light: "#444444" },
    fold: { paperColor: "#ffffff", behindColor: "#efefef", strokeColor: "#000000" }
  },
  LC: {
    text: { dark: "#333333", light: "#ececec" },
    headingOutline: { dark: "#cccccc", light: "#444444" },
    fold: { paperColor: "#ffffff", behindColor: "#efefef", strokeColor: "#000000" }
  },
  HW: {
    text: { dark: "#333333", light: "#ececec" },
    headingOutline: { dark: "#cccccc", light: "#444444" },
    fold: { paperColor: "#ffffff", behindColor: "#efefef", strokeColor: "#000000" }
  },
  CC: {
    text: { dark: "#451316", light: "#ededed" },
    headingOutline: { dark: "#cccccc", light: "#451316" },
    fold: { paperColor: "#ededed", behindColor: "#d4d4d4", strokeColor: "#451316" }
  }
};

const getTheme = (palette) => PALETTE_THEMES[palette] ?? PALETTE_THEMES.DEFAULT;

export function getTextColor(palette, color) {
  const { text } = getTheme(palette);
  return Object.hasOwn(text, color) ? text[color] : color;
}

export function getHeadingOutlineColor(palette, color) {
  const { headingOutline } = getTheme(palette);
  return Object.hasOwn(headingOutline, color)
    ? headingOutline[color]
    : headingOutline.light;
}

export const getFoldColors = (palette) => getTheme(palette).fold;

export function dullColor(color, amount = 0.4) {
  const match = /^#([0-9a-f]{6})$/i.exec(color);
  if (!match) return color;
  const value = parseInt(match[1], 16);
  const mix = (channel) => Math.round(channel + (0x88 - channel) * amount);
  return `#${[value >> 16, (value >> 8) & 255, value & 255]
    .map((channel) => mix(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

export const getDullTextColor = (palette, color) =>
  dullColor(getTextColor(palette, color));
