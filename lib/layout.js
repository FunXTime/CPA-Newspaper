const DEGREES_TO_RADIANS = Math.PI / 180;
const BLEED_MARGIN = 1.25;

export function getBleed(rotation, { width, height }) {
  const angle = Math.abs(rotation) * DEGREES_TO_RADIANS;
  const reach = (Math.sin(angle) * Math.max(width, height)) / 2;
  return (reach / width) * 100 * BLEED_MARGIN;
}

export function getPageSize(meta, type) {
  return meta.pages[type];
}

export function getCanvasStyle({ width, height }) {
  return {
    width: `min(100dvw, calc(100dvh * ${width} / ${height}), ${width}px)`,
    height: `min(100dvh, calc(100dvw * ${height} / ${width}), ${height}px)`,
    containerType: "size"
  };
}
