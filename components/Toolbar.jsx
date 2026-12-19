"use client";

import {
  useEffect, useLayoutEffect, useRef, useState
} from "react";
import Dropdown from "@/components/ElementPicker";
import { fillIssue } from "@/lib";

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

const NEWLINE_MARK = "↵";

function EditableDetail({ label, value, onCommit }) {
  const multiline = label === "content";
  const isNumber = typeof value === "number";
  const format = (value) => {
    if (typeof value === "number" && Number.isInteger(value)) return value.toFixed(1);
    const text = String(value);
    return multiline ? text.replaceAll("\n", NEWLINE_MARK) : text;
  };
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
      onCommit(multiline ? raw.replaceAll(NEWLINE_MARK, "\n") : raw);
    }
  }
  function handleBlur() {
    focused.current = false;
    if (text.trim() === "") onCommit("");
    setText(format(value));
  }
  function handleKeyDown(event) {
    const input = event.currentTarget;
    if (event.key === "Escape") {
      input.blur();
      return;
    }
    if (event.key !== "Enter") return;
    if (!multiline) {
      input.blur();
      return;
    }
    event.preventDefault();
    const { selectionStart: start, selectionEnd: end } = input;
    const next = `${text.slice(0, start)}${NEWLINE_MARK}${text.slice(end)}`;
    setText(next);
    onCommit(next.replaceAll(NEWLINE_MARK, "\n"));
    requestAnimationFrame(() => input.setSelectionRange(start + 1, start + 1));
  }

  return (
    <label className="flex max-w-full items-center gap-1 rounded bg-base px-1.5 py-0.5 text-xs">
      <span className="text-faint">{label}</span>
      <input
        className="min-w-0 border-b border-transparent bg-transparent text-ink outline-none select-text focus:border-accent"
        style={{ width: `${Math.min(Math.max(text.length, 2) + 1, 48)}ch` }}
        value={text}
        inputMode={isNumber ? "decimal" : undefined}
        spellCheck={false}
        onFocus={() => { focused.current = true; }}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
    </label>
  );
}

const SELECT_OPTIONS = {
  textAlign: ["left", "center", "right"],
  objectFit: ["cover", "contain", "fill", "none", "scale-down"]
};

function SelectDetail({ label, value, options, onCommit }) {
  return (
    <label className="flex max-w-full items-center gap-1 rounded bg-base px-1.5 py-0.5 text-xs">
      <span className="text-faint">{label}</span>
      <select
        className="bg-transparent text-ink outline-none"
        value={value}
        onChange={(e) => onCommit(e.target.value)}
      >
        {(options.includes(value) ? options : [value, ...options]).map((option) => (
          <option key={option} value={option} className="bg-panel">{option}</option>
        ))}
      </select>
    </label>
  );
}

const BUTTON_CLASS = "rounded border border-edge bg-panel-raised px-2 py-1 text-sm hover:border-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-edge";

function ToolbarButton({ title, disabled, onClick, children }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      className={BUTTON_CLASS}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default function Toolbar({
  issue, schema, pageNumber, setPageNumber, selected, setSelected,
  selectedTitle, updatePage, updateElement, addElement, renameElement, removeElement,
  selectedShortcut, addShortcut, removeShortcut, renameShortcut, setShortcutAction,
  addPage, removePage, rotated, setRotated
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
  const defaults = element ? schema.elements[element.type] ?? {} : {};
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
    const stamped = { ...fillIssue(issue, schema), published: Math.floor(Date.now() / 1000) };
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

  return (
    <div
      ref={ref}
      className="fixed z-50 flex w-max max-w-[50vw] flex-col-reverse gap-1 rounded-lg border border-edge-strong bg-panel p-1 text-ink shadow-2xl select-none"
      style={{
        left: position?.x ?? 0,
        bottom: position?.bottom ?? 0,
        visibility: position ? "visible" : "hidden",
      }}
    >
      {selectedTitle && (
        <div className="flex flex-wrap gap-1 border-t border-edge pt-1">
          <Detail label="name" value={selectedTitle} />
          <Detail label="type" value="page title" />
          <EditableDetail
            key={`${pageNumber}:${selectedTitle}`}
            label="content"
            value={issue.pages[pageNumber - 1]?.[selectedTitle]?.content ?? ""}
            onCommit={(value) => updatePage({
              [selectedTitle]: { ...issue.pages[pageNumber - 1]?.[selectedTitle], content: value }
            })}
          />
          <SelectDetail
            label="textAlign"
            value={
              issue.pages[pageNumber - 1]?.[selectedTitle]?.align ??
              schema.pageTitles?.[selectedTitle]?.textAlign ??
              "left"
            }
            options={SELECT_OPTIONS.textAlign}
            onCommit={(value) => updatePage({
              [selectedTitle]: { ...issue.pages[pageNumber - 1]?.[selectedTitle], align: value }
            })}
          />
        </div>
      )}

      {element && (
        <div className="flex flex-wrap gap-1 border-t border-edge pt-1">
          <EditableDetail
            label="name"
            value={selected}
            onCommit={(v) => renameElement(selected, v)}
          />
          <Detail label="type" value={element.type} />
          {detailKeys.map((key) =>
            SELECT_OPTIONS[key] ? (
              <SelectDetail
                key={`${selected}:${key}`}
                label={key}
                value={element[key] ?? defaults[key] ?? SELECT_OPTIONS[key][0]}
                options={SELECT_OPTIONS[key]}
                onCommit={(value) => updateElement(selected, { [key]: value })}
              />
            ) : (
              <EditableDetail
                key={`${selected}:${key}`}
                label={key}
                value={element[key] ?? defaults[key]}
                onCommit={(value) => updateElement(selected, { [key]: value })}
              />
            )
          )}
        </div>
      )}

      {selectedShortcut !== null && (
        <div className="flex flex-wrap gap-1 border-t border-edge pt-1">
          {selectedShortcut !== "" && (
            <>
              <Detail label="type" value="shortcut" />
              <EditableDetail
                label="label"
                value={selectedShortcut}
                onCommit={(value) => renameShortcut(selectedShortcut, value)}
              />
              <EditableDetail
                label="action"
                value={issue.navigationMenu?.[selectedShortcut] ?? ""}
                onCommit={(value) => setShortcutAction(selectedShortcut, value)}
              />
            </>
          )}
          <ToolbarButton
            title="Add a shortcut after the selected one"
            onClick={addShortcut}
          >
            Add shortcut
          </ToolbarButton>
          <ToolbarButton
            title="Remove the selected shortcut"
            disabled={selectedShortcut === ""}
            onClick={removeShortcut}
          >
            Remove shortcut
          </ToolbarButton>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1">
        <div
          className="cursor-move touch-none select-none px-2 text-faint"
          onPointerDown={startMove}
          aria-label="Move toolbar"
        >
          ⋮⋮
        </div>
        <ToolbarButton
          title="Previous page"
          disabled={pageNumber <= 1}
          onClick={() => goToPage(pageNumber - 1)}
        >
          ‹
        </ToolbarButton>
        <ToolbarButton title="Add a page after this one" onClick={addPage}>
          +
        </ToolbarButton>
        <ToolbarButton
          title="Delete this page"
          disabled={totalPages <= 1}
          onClick={removePage}
        >
          −
        </ToolbarButton>
        <ToolbarButton
          title="Next page (wraps to the first page)"
          onClick={() => goToPage(pageNumber >= totalPages ? 1 : pageNumber + 1)}
        >
          ›
        </ToolbarButton>
        <ToolbarButton title="Copy the issue JSON" onClick={copyJSON}>
          {copyStatus ?? "Copy JSON"}
        </ToolbarButton>
        <Dropdown schema={schema.elements} onAdd={addElement} />
        <ToolbarButton
          title="Remove selected element"
          disabled={!selected}
          onClick={() => removeElement(selected)}
        >
          Remove element
        </ToolbarButton>
        <span className="px-1 text-xs text-faint">
          Page {pageNumber} of {totalPages}
        </span>
        <label className="flex items-center gap-1 px-1 text-xs text-faint">
          <input
            type="checkbox"
            checked={rotated}
            onChange={(e) => setRotated(e.target.checked)}
          />
          Preview base angle
        </label>
      </div>
    </div>
  );
}
