"use client";

import Fold from "./Fold";
import { getFoldColors, getHighlightClass } from "@/lib";

function FlipArea({
  config: { hitbox: area, indicator: fold },
  colors, variant, side, label, onClick, editing, highlight
}) {
  const className = [
    "group absolute block",
    editing ? "pointer-events-none" : "pointer-events-auto cursor-pointer",
    getHighlightClass({ editing, highlight })
  ].filter(Boolean).join(" ");

  return (
    <button
      type="button"
      aria-label={label}
      tabIndex={editing ? -1 : 0}
      onClick={onClick}
      className={className}
      style={{
        left: `${area.x}%`,
        top: `${area.y}%`,
        width: `${area.width}%`,
        height: `${area.height}%`
      }}
    >
      <Fold fold={fold} colors={colors} variant={variant} side={side} />
    </button>
  );
}

export default function FlipAreas({
  schema, palette, type, hasPrevious, onForward, onReverse, editing, highlight
}) {
  const colors = getFoldColors(palette);
  const landing = type === "landing";
  const shared = { colors, editing, highlight };

  return (
    <div className="pointer-events-none absolute inset-0 z-[999]">
      <FlipArea
        {...shared}
        config={landing ? schema.fold.forwardLanding : schema.fold.forward}
        variant={landing ? "landing" : "default"}
        side="forward"
        label="Next page"
        onClick={onForward}
      />
      {hasPrevious && (
        <FlipArea
          {...shared}
          config={schema.fold.backward}
          variant="default"
          side="reverse"
          label="Previous page"
          onClick={onReverse}
        />
      )}
    </div>
  );
}
