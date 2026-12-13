"use client";

import { runAction } from "@/lib/render/actions";
import { getHighlightClass } from "@/lib/render/highlight";

export default function NavigationMenu({
  items, layout, context, editing, highlight, baseAngle
}) {
  const entries = Object.entries(items);
  if (entries.length === 0) return null;
  const { x, y, width, size, color, rotation } = layout;
  const className = [
    "absolute",
    editing && "pointer-events-none",
    getHighlightClass({ editing, highlight })
  ].filter(Boolean).join(" ");

  return (
    <nav
      aria-label="Navigation menu"
      className={className}
      style={{
        left: `${x}cqw`,
        top: `${y}cqh`,
        width: `${width}cqw`,
        rotate: `${baseAngle + rotation}deg`,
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
          className="font-burbank font-bold block w-full cursor-pointer rounded-none border-y-[0.12em] px-[0.4em] py-[0.2em] text-left hover:bg-black/15"
          style={{ borderColor: color, marginTop: index === 0 ? 0 : "-0.12em" }}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
