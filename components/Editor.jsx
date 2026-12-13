"use client";

import { useEffect, useState } from "react";
import { fillIssue } from "@/lib/data/defaults";
import MonacoEditor from "./MonacoEditor";

const now = () => Math.floor(Date.now() / 1000);

export default function Editor({ issue, schema }) {
  const [position, setPosition] = useState({ x: 16, y: 16 });
  const [collapsed, setCollapsed] = useState(false);
  const [published, setPublished] = useState(now);

  useEffect(() => {
    const id = setInterval(() => setPublished(now()), 1000);
    return () => clearInterval(id);
  }, []);

  function startMove(event) {
    const start = { px: event.clientX, py: event.clientY, ...position };
    const move = (e) =>
      setPosition({
        x: Math.max(0, start.x + e.clientX - start.px),
        y: Math.max(0, start.y + e.clientY - start.py),
      });
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <aside
      className="fixed z-50 flex w-80 flex-col rounded-lg border border-edge-strong bg-panel text-ink shadow-2xl"
      style={{ left: position.x, top: position.y }}
    >
      <header
        className="flex cursor-move touch-none select-none items-center justify-between rounded-t-lg border-b border-edge bg-panel-raised px-3 py-2"
        onPointerDown={startMove}
      >
        <span className="text-sm font-semibold">Editor · Issue {issue.issue}</span>
        <button
          className="text-faint hover:text-ink"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand editor" : "Collapse editor"}
        >
          {collapsed ? "+" : "–"}
        </button>
      </header>

      {!collapsed && (
        <div className="h-96">
          <MonacoEditor
            language="json"
            value={JSON.stringify({ ...fillIssue(issue, schema), published }, null, 2)}
            readOnly
          />
        </div>
      )}
    </aside>
  );
}
