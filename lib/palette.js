export const PALETTES = ["DEFAULT", "MM", "LC", "HW", "CC"];
export const PAGE_TYPES = ["landing", "regular"];

export const pageImageUrl = (palette, type, flip = false) =>
  `/pages/${palette}/${type}${flip ? "-flip" : ""}.png`;
