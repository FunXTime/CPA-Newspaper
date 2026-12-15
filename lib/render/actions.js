import { showPopup } from "@/components/newspaper/Popup";
import { submitInputs } from "@/lib/supabase";

/* ------------------------------- Parsing ------------------------------- */

const TONE_PATTERN = /^(blue|orange)-([\s\S]*)$/;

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

/* ------------------------------- Handlers ------------------------------- */

export const handlers = {
  link({ url }) {
    window.open(url, "_blank", "noopener,noreferrer");
  },

  nextPage(_action, { navigate, page }) {
    navigate?.(page.page + 1);
  },

  page({ target }, { navigate }) {
    navigate?.(target);
  },

  saveInput({ keys }, { saveInput }) {
    saveInput?.(keys);
  },

  popup({ tone, message }) {
    showPopup({ tone, message });
  },

  inputPopup({ tone, key, message }, { submitValues }) {
    showPopup({
      tone,
      message,
      input: { placeholder: "Write something here!" },
      buttons: [
        {
          label: "Submit",
          requiresInput: true,
          onClick: (value) => submitValues?.({ [key]: value })
        },
        {
          label: "Cancel"
        }
      ]
    });
  }
};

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

/* ------------------------------ Submission ------------------------------ */

export async function submitResponses({ issue, page, values }) {
  if (Object.keys(values).length === 0) return false;

  if (Object.values(values).every((value) => value.trim() === "")) {
    showPopup({
      message: "You need to fill in something before you submit!",
      tone: "orange"
    });
    return false;
  }

  const result = await submitInputs(issue, page, values);
  if (result.ok) {
    showPopup({
      message: "Your response has been submitted!",
      tone: "blue"
    });
    return true;
  }

  showPopup({
    message: result.error === "This issue is closed."
      ? "Oops! This issue is closed. You can answer in the next issue!"
      : "Oops! Your answer could not be sent; please try again.",
    tone: "orange"
  });
  return false;
}
