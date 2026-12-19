export function getPageSize(schema, type) {
  return schema.pageTypes[type];
}

export function getCanvasStyle({ width, height }) {
  return {
    width: `min(100dvw, calc(100dvh * ${width} / ${height}), ${width}px)`,
    height: `min(100dvh, calc(100dvw * ${height} / ${width}), ${height}px)`,
    containerType: "size"
  };
}
