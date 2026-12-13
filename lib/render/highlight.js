const SOLID = "outline outline-2 outline-sky-400";
const DASHED = "outline outline-1 outline-dashed outline-sky-400/50";

export function getHighlightClass({ editing, highlight, selected = false }) {
  if (editing) return selected ? SOLID : DASHED;
  return highlight ? SOLID : "";
}
