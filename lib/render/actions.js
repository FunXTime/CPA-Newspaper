"use client";
import { showPopup } from "@/components/Popup";

export function runAction(action, context = {}) {
  if (!action) return;
  const { navigate, page } = context;

  switch (true) {
    case /^https?:\/\//.test(action):
      window.open(action, "_blank", "noopener,noreferrer");
      break;

    case action === "nextPage":
      navigate?.(page.page + 1);
      break;

    case /^page-\d+$/.test(action):
      navigate?.(Number(action.slice(5)));
      break;

    case /^saveInput-/.test(action): {
      const keys = action.slice(10).split(",");
      context.saveInput?.(keys);
      break;
    }

    case /^popup-/.test(action): {
      const rest = action.slice(6);
      const match = rest.match(/^(blue|orange)-([\s\S]*)$/);
      showPopup({
        tone: match ? match[1] : "blue",
        message: match ? match[2] : rest
      });
      break;
    }

    default:
      console.error(`Unknown action: "${action}"`);
  }
}
