"use client";

import { getHighlightClass } from "@/lib";

const TITLE_COLOR = "#999999";
const BRACE_COLOR = "#3d3d3d";
const PLACEHOLDER = "No Page Title";

// Text inside { } is recolored; the braces themselves are not shown.
function renderTitle(text) {
  return text.split(/(\{[^{}]*\})/).map((part, index) =>
    /^\{[^{}]*\}$/.test(part)
      ? <span key={index} style={{ color: BRACE_COLOR }}>{part.slice(1, -1)}</span>
      : part
  );
}

// Page titles belong to the page itself (like folds and flip areas), not to
// its elements. Their box and size come from schema.meta.pageTitles.
export default function PageTitles({
  config, page, editing, highlight, selected, onSelect
}) {
  if (!config) return null;

  return Object.entries(config).map(([key, layout]) => {
    const { size, x, y, width, height, rotation = 0 } = layout;
    const text = page[key] ?? "";
    if (text === "" && !editing) return null;
    const textAlign = page[`${key}Align`] || layout.textAlign || "left";

    const className = [
      "absolute",
      editing && "cursor-pointer touch-none [&_*]:pointer-events-none",
      getHighlightClass({ editing, highlight, selected: selected === key })
    ].filter(Boolean).join(" ");

    return (
      <div
        key={key}
        className={className}
        style={{
          left: `${x}cqw`,
          top: `${y}cqh`,
          width: `${width}cqw`,
          height: `${height}cqh`,
          rotate: `${rotation}deg`
        }}
        onPointerDown={editing ? (event) => onSelect(key, event) : undefined}
      >
        <h1
          className="burbank h-full w-full overflow-hidden font-bold whitespace-pre-line"
          style={{
            fontSize: `${size}cqw`,
            color: TITLE_COLOR,
            textAlign,
            opacity: text === "" ? 0.5 : undefined
          }}
        >
          {text === "" ? PLACEHOLDER : renderTitle(text)}
        </h1>
      </div>
    );
  });
}
