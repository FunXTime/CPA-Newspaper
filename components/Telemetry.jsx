"use client";

import { useEffect, useRef } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { recordSession } from "@/lib/supabase";

export function SessionTelemetry({ enabled, issueNumber, pageNumber, source }) {
  const session = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    session.current ??= {
      id: crypto.randomUUID(),
      start: Math.floor(Date.now() / 1000),
      source,
      pages: []
    };
    const current = session.current;
    let since = Date.now();

    function close() {
      const elapsed = Date.now() - since;
      since = Date.now();
      if (elapsed < 300) return;
      current.pages.push({ [pageNumber]: Math.round(elapsed / 1000) });
      recordSession(issueNumber, current);
    }

    function handleVisibility() {
      if (document.hidden) close();
      else since = Date.now();
    }

    if (current.pages.length === 0) recordSession(issueNumber, current);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      if (!document.hidden) close();
    };
  }, [enabled, issueNumber, pageNumber, source]);

  return null;
}

export default function Telemetry() {
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
