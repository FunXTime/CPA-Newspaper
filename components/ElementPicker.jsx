"use client";

import { useState, useRef, useEffect } from "react";
import Icon from "./Icons";

export default function Dropdown({ schema, onAdd }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function handleAdd(type) {
    onAdd(type, { ...schema[type] });
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded border border-edge bg-panel-raised px-2 py-1 text-sm hover:border-accent"
      >
        <span className="text-faint">+</span> Add element
        <span className={`ml-0.5 text-xs text-faint transition-transform duration-150 ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-1 w-40 rounded-lg border border-edge-strong bg-panel shadow-2xl">
          <p className="border-b border-edge px-3 py-1.5 text-xs text-faint">
            Select an element type
          </p>
          <ul className="p-1">
            {Object.keys(schema).filter((t) => !t.startsWith("_")).map((type) => (
              <li key={type}>
                <button
                  onClick={() => handleAdd(type)}
                  className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-ink transition-colors hover:bg-panel-raised hover:text-accent"
                >
                  <Icon name={`el-${type}`} className="h-3.5 w-3.5 shrink-0 text-faint" />
                  {type}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
