"use client";

import { getDullTextColor, getHighlightClass, runAction } from "@/lib";

export default function NavigationMenu({
  items, layout, context, editing, highlight, selected, onSelect
}) {
  const entries = Object.entries(items);
  if (entries.length === 0 && !editing) return null;
  const { x, y, width, size, rotation } = layout;
  const color = getDullTextColor(context?.palette, layout.color);
  const className = [
    "absolute",
    getHighlightClass({ editing, highlight })
  ].filter(Boolean).join(" ");
  const line = `0.12em solid ${color}`;

  return (
    <nav
      aria-label="Navigation menu"
      className={className}
      style={{
        left: `${x}cqw`,
        top: `${y}cqh`,
        width: `${width}cqw`,
        rotate: `${rotation}deg`,
        fontSize: `${size}cqw`,
        color
      }}
    >
      {entries.length === 0 && (
        <p
          onPointerDown={editing ? (event) => onSelect("", event) : undefined}
          className={[
            "px-[0.3em] py-[0.08em] italic",
            editing && "cursor-default touch-none select-none",
            selected === "" && getHighlightClass({ editing, highlight, selected: true })
          ].filter(Boolean).join(" ")}
        >
          No shortcuts
        </p>
      )}
      {entries.map(([label, action], index) => (
        <button
          key={label}
          type="button"
          tabIndex={editing ? -1 : 0}
          onPointerDown={editing ? (event) => onSelect(label, event) : undefined}
          onClick={editing ? undefined : () => runAction(action, context)}
          className={[
            "font-burbank font-bold block w-full rounded-none border-0 px-[0.3em] py-[0.08em] text-left hover:bg-black/15",
            editing ? "cursor-default touch-none select-none" : "cursor-pointer",
            selected === label && getHighlightClass({ editing, highlight, selected: true })
          ].filter(Boolean).join(" ")}
          style={{
            borderTop: line,
            borderBottom: index === entries.length - 1 ? line : undefined
          }}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
