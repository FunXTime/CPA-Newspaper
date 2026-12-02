"use client";

import { parseAction } from "./parse";
import { handlers } from "./handlers";

export function runAction(action, context = {}) {
  if (!action) return;

  const parsed = parseAction(action);
  const handler = handlers[parsed?.type];
  if (!handler) {
    console.error(`Unknown action: "${action}"`);
    return;
  }
  handler(parsed, context);
}
