"use server";

import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getIssue, getLastIssue } from "@/lib/data";
import { parseAction } from "@/lib/render";
import { getEmbedSource } from "@/lib/embed";

const MAX_KEYS = 20;
const MAX_VALUE_LENGTH = 500;
const MAX_IDENTIFIER_LENGTH = 100;
const MAX_VISITS = 200;

let client;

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

export async function getLikeCounts(issueNumber) {
  try {
    if (!Number.isInteger(issueNumber)) return null;
    const { data, error } = await createAdminClient()
      .from("likes")
      .select("identifier, count")
      .eq("issue_id", issueNumber);
    if (error) {
      console.error("Supabase likes read failed:", error.message);
      return null;
    }
    return Object.fromEntries(data.map((row) => [row.identifier, row.count]));
  } catch (error) {
    console.error("getLikeCounts failed:", error);
    return null;
  }
}

export async function addLike(issueNumber, identifier) {
  try {
    if (
      !Number.isInteger(issueNumber) ||
      typeof identifier !== "string" ||
      identifier === "" ||
      identifier.length > MAX_IDENTIFIER_LENGTH
    ) return { ok: false };

    if (issueNumber !== (await getLastIssue())) return { ok: false };

    const issue = await getIssue(issueNumber);
    const known = issue.pages.some((page) =>
      Object.values(page.elements).some((element) => {
        const action = parseAction(element.action);
        return action?.type === "addLike" && action.identifier === identifier;
      })
    );
    if (!known) return { ok: false };

    const { data, error } = await createAdminClient().rpc("increment_like", {
      p_issue_id: issueNumber,
      p_identifier: identifier
    });
    if (error) {
      console.error("Supabase like failed:", error.message);
      return { ok: false };
    }
    return { ok: true, count: data };
  } catch (error) {
    console.error("addLike failed:", error);
    return { ok: false };
  }
}

export async function recordSession(issueNumber, session) {
  if (process.env.TELEMETRY?.trim().toLowerCase() === "false") return;
  try {
    if (!Number.isInteger(issueNumber) || typeof session !== "object" || session === null) return;
    const { id, start, source, pages } = session;
    if (
      typeof id !== "string" || id === "" || id.length > 40 ||
      !Number.isInteger(start) ||
      !Array.isArray(pages) || pages.length > MAX_VISITS
    ) return;

    const issue = await getIssue(issueNumber);
    const clean = [];
    for (const visit of pages) {
      const entries = visit && typeof visit === "object" ? Object.entries(visit) : [];
      if (entries.length !== 1) return;
      const [[page, seconds]] = entries;
      if (
        !Number.isInteger(Number(page)) ||
        !issue.pages[Number(page) - 1] ||
        !Number.isFinite(seconds) || seconds < 0
      ) return;
      clean.push({ [page]: Math.min(Math.round(seconds), 86400) });
    }

    const { error } = await createAdminClient().rpc("upsert_session", {
      p_issue_id: issueNumber,
      p_session: { id, start, source: getEmbedSource(source), pages: clean }
    });
    if (error) console.error("Supabase stats failed:", error.message);
  } catch (error) {
    console.error("recordSession failed:", error);
  }
}
