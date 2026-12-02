// Pure action-string parsing. No client-only imports, so this file is safe to
// use from both client components and server actions.

const TONE_PATTERN = /^(blue|orange)-([\s\S]*)$/;

// Splits an optional leading "<tone>-" off the rest of an action's arguments.
function splitTone(rest) {
  const match = rest.match(TONE_PATTERN);
  return match
    ? { tone: match[1], rest: match[2] }
    : { tone: "blue", rest };
}

export function parseAction(action) {
  if (typeof action !== "string" || action === "") return null;

  if (/^https?:\/\//.test(action)) return { type: "link", url: action };
  if (action === "nextPage") return { type: "nextPage" };

  const page = action.match(/^page-(\d+)$/);
  if (page) return { type: "page", target: Number(page[1]) };

  if (action.startsWith("saveInput-")) {
    const keys = action.slice("saveInput-".length).split(",");
    return { type: "saveInput", keys };
  }

  if (action.startsWith("popup-")) {
    const { tone, rest } = splitTone(action.slice("popup-".length));
    return { type: "popup", tone, message: rest };
  }

  if (action.startsWith("inputPopup-")) {
    const { tone, rest } = splitTone(action.slice("inputPopup-".length));
    const separator = rest.indexOf("-");
    const key = (separator === -1 ? rest : rest.slice(0, separator)).trim();
    const message = separator === -1 ? "" : rest.slice(separator + 1);
    if (key) return { type: "inputPopup", tone, key, message };
  }

  return { type: "unknown", action };
}
