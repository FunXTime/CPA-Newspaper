"use client";

import Fold from "./Fold";
import { getHighlightClass } from "@/lib/render/highlight";

function FlipArea({ area, fold, side, label, onClick, editing, highlight }) {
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
      <Fold fold={fold} side={side} />
    </button>
  );
}

export default function FlipAreas({
  meta, baseAngle, hasPrevious, onForward, onReverse, editing, highlight
}) {
  const shared = { fold: meta.fold, editing, highlight };

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ rotate: `${baseAngle}deg` }}
    >
      <FlipArea
        {...shared}
        area={meta.flipForwardArea}
        side="forward"
        label="Next page"
        onClick={onForward}
      />
      {hasPrevious && (
        <FlipArea
          {...shared}
          area={meta.flipReverseArea}
          side="reverse"
          label="Previous page"
          onClick={onReverse}
        />
      )}
    </div>
  );
}
