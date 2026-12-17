"use client";

import { getDullTextColor, getHighlightClass, runAction } from "@/lib";

export default function NavigationMenu({
  items, layout, context, editing, highlight
}) {
  const entries = Object.entries(items);
  if (entries.length === 0) return null;
  const { x, y, width, size, rotation } = layout;
  const color = getDullTextColor(context?.palette, layout.color);
  const className = [
    "absolute",
    editing && "pointer-events-none",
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
      {entries.map(([label, action], index) => (
        <button
          key={label}
          type="button"
          tabIndex={editing ? -1 : 0}
          onClick={() => runAction(action, context)}
          className="font-burbank font-bold block w-full cursor-pointer rounded-none border-0 px-[0.3em] py-[0.08em] text-left hover:bg-black/15"
          // One line above every button, plus one below the last. No overlapping
          // negative margins, so lines never double up or round to different widths.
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
