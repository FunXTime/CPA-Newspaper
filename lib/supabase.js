"use server";

import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getIssue, getLastIssue } from "@/lib/data";
import { parseAction } from "@/lib/render";

const MAX_KEYS = 20;
const MAX_VALUE_LENGTH = 500;

let client;

// Not exported on purpose: a "use server" file only exposes its exports as
// callable endpoints, and the admin client must never be one of them.
function createAdminClient() {
  if (!process.env.SUPABASE_SECRET_KEY) throw new Error("SUPABASE_SECRET_KEY is not set.");
  client ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    }
  );
  return client;
}

export async function submitInputs(issueNumber, pageNumber, values) {
  try {
    if (
      !Number.isInteger(issueNumber) ||
      !Number.isInteger(pageNumber) ||
      typeof values !== "object" ||
      values === null ||
      Array.isArray(values)
    ) return { ok: false, error: "Invalid request." };

    if (issueNumber !== (await getLastIssue())) {
      return { ok: false, error: "This issue is closed." };
    }

    const issue = await getIssue(issueNumber);
    const page = issue.pages[pageNumber - 1];
    if (!page) return { ok: false, error: "Unknown page." };

    const allowed = new Set();
    for (const element of Object.values(page.elements)) {
      if (element.type === "input" && element.key) allowed.add(element.key);
      const action = parseAction(element.action);
      if (action?.type === "inputPopup") allowed.add(action.key);
    }

    const entries = Object.entries(values);
    if (entries.length === 0 || entries.length > MAX_KEYS) {
      return { ok: false, error: "Invalid request." };
    }

    const data = {};
    for (const [key, value] of entries) {
      if (!allowed.has(key) || typeof value !== "string") {
        return { ok: false, error: "Invalid request." };
      }
      data[key] = value.trim().slice(0, MAX_VALUE_LENGTH);
    }

    const { error } = await createAdminClient()
      .from("responses")
      .insert({ issue_id: issueNumber, data });

    if (error) {
      console.error("Supabase insert failed:", error.message);
      return { ok: false, error: "Could not save." };
    }
    return { ok: true };
  } catch (error) {
    console.error("submitInputs failed:", error);
    return { ok: false, error: "Could not save." };
  }
}
