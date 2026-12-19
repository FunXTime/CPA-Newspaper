export const EMBED_PARAM = "embed";
export const EMBED_BASE_ANGLE = -1;

export function getEmbedAngle(searchParams) {
  return searchParams.has(EMBED_PARAM) ? EMBED_BASE_ANGLE : null;
}
