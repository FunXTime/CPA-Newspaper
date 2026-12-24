export const EMBED_PARAM = "embed";
export const EMBED_BASE_ANGLE = -1;
export const EMBED_SOURCES = ["cpab", "cpa-popup", "cpa"];
export const TRANSPARENT_EMBED_SOURCES = ["cpab", "cpa-popup"];

export function getEmbedSource(value) {
  return EMBED_SOURCES.includes(value) ? value : null;
}

export function getEmbedAngle(searchParams) {
  return searchParams.has(EMBED_PARAM) ? EMBED_BASE_ANGLE : null;
}
