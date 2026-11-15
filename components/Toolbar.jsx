"use client";

import {
  useEffect, useLayoutEffect, useRef, useState
} from "react";
import Dropdown from "@/components/ElementPicker";

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function Detail({ label, value, isDefault }) {
  const text = value === "" ? "—" : String(value);
  return (
    <span
      className="flex max-w-full gap-1 rounded bg-base px-1.5 py-0.5 text-xs"
      title={`${label}: ${text}`}
    >
      <span className="text-faint">{label}</span>
      <span className={`max-w-[24ch] truncate ${isDefault ? "text-faint" : "text-ink"}`}>
        {text}
      </span>
    </span>
  );
}

function EditableDetail({ label, value, onCommit }) {
  const format = (value) => typeof value === "number" && Number.isInteger(value)
    ? value.toFixed(1) : String(value);
  const isNumber = typeof value === "number";
    const [text, setText] = useState(format(value));
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(format(value));
  }, [value]);
  function handleChange(event) {
    const raw = event.target.value;
    setText(raw);
    if (raw.trim() === "") return;
    if (isNumber) {
      const number = Number(raw);
      if (Number.isFinite(number)) onCommit(number);
    } else {
      onCommit(raw);
    }
  }
  function handleBlur() {
    focused.current = false;
    if (text.trim() === "") onCommit("");
    setText(format(value));
  }

  return (
    <label className="flex max-w-full items-center gap-1 rounded bg-base px-1.5 py-0.5 text-xs">
      <span className="text-faint">{label}</span>
      <input
        className="min-w-0 border-b border-transparent bg-transparent text-ink outline-none focus:border-accent"
        style={{ width: `${Math.min(Math.max(text.length, 2) + 1, 48)}ch` }}
        value={text}
        inputMode={isNumber ? "decimal" : undefined}
        spellCheck={false}
        onFocus={() => { focused.current = true; }}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      />
    </label>
  );
}

export default function Toolbar({
  issue, schema, pageNumber, setPageNumber, selected, setSelected, updateElement, addElement, renameElement, removeElement
}) {
  const [position, setPosition] = useState(null);
  const [copyStatus, setCopyStatus] = useState(null);
  const ref = useRef(null);
  const timer = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setPosition({
      x: Math.max(0, (window.innerWidth - el.offsetWidth) / 2),
      bottom: 16,
    });
  }, []);
  const element = selected ? issue.pages[pageNumber - 1]?.elements[selected] : null;
  const defaults = element ? schema[element.type] ?? {} : {};
  const detailKeys = element
    ? [...new Set([...Object.keys(defaults), ...Object.keys(element)])]
        .filter((key) => key !== "type")
        .sort((a, b) => (a === "content" ? -1 : b === "content" ? 1 : 0))
    : [];
  function startMove(event) {
    event.preventDefault();
    const start = { px: event.clientX, py: event.clientY, ...position };
    const move = (e) => setPosition({
      x: Math.max(0, start.x + e.clientX - start.px),
      bottom: Math.max(0, start.bottom - (e.clientY - start.py)),
    });
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
  async function copyJSON() {
    const stamped = { ...issue, published: Math.floor(Date.now() / 1000) };
    const ok = await copyText(JSON.stringify(stamped, null, 2));
    setCopyStatus(ok ? "Copied!" : "Copy failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyStatus(null), 1500);
  }
  const totalPages = issue.pages.length;
  function goToPage(target) {
    setPageNumber(target);
    setSelected(null);
  }
  const actions = [
    {
      id: "prev-page",
      label: "‹",
      title: "Previous page",
      disabled: pageNumber <= 1,
      onClick: () => goToPage(pageNumber - 1),
    },
    {
      id: "next-page",
      label: "›",
      title: "Next page",
      disabled: pageNumber >= totalPages,
      onClick: () => goToPage(pageNumber + 1),
    },
    {
      id: "copy-json",
      label: copyStatus ?? "Copy JSON",
      onClick: copyJSON
    },
    {
      id: "remove-element",
      label: "Remove element",
      title: "Remove selected element",
      disabled: !selected,
      onClick: () => removeElement(selected),
    },
  ];

  return (
    <div
      ref={ref}
      className="fixed z-50 flex w-max max-w-[50vw] flex-col-reverse gap-1 rounded-lg border border-edge-strong bg-panel p-1 text-ink shadow-2xl"
      style={{
        left: position?.x ?? 0,
        bottom: position?.bottom ?? 0,
        visibility: position ? "visible" : "hidden",
      }}
    >
      {element && (
        <div className="flex flex-wrap gap-1 border-t border-edge pt-1">
          <EditableDetail
            label="name"
            value={selected}
            onCommit={(v) => renameElement(selected, v)}
          />
          <Detail label="type" value={element.type} />
          {detailKeys.map((key) => (
            <EditableDetail
              key={`${selected}:${key}`}
              label={key}
              value={element[key] ?? defaults[key]}
              onCommit={(value) => updateElement(selected, { [key]: value })}
            />
          ))}
        </div>
      )}

      <div className="flex items-center gap-1">
        <div
          className="cursor-move touch-none select-none px-2 text-faint"
          onPointerDown={startMove}
          aria-label="Move toolbar"
        >
          ⋮⋮
        </div>
        {actions.map((action) => (
          <button
            key={action.id}
            title={action.title}
            disabled={action.disabled}
            className="rounded border border-edge bg-panel-raised px-2 py-1 text-sm hover:border-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-edge"
            onClick={action.onClick}
          >
            {action.label}
          </button>
        ))}
        <Dropdown schema={schema} onAdd={addElement} />
        <span className="px-1 text-xs text-faint">
          {pageNumber} / {totalPages}
        </span>
      </div>
    </div>
  );
}
