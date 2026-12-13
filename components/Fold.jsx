const SHAPES = {
  idle: {
    viewBox: "223 75 153 446",
    behind: "M366 80 L371 514 L228 516 C258 505 278 476 282 444 C322 340 352 210 366 80 Z",
    flap: "M366 80 C348 200 295 310 228 381 C262 381 286 408 282 444 C322 340 352 210 366 80 Z"
  },
  hover: {
    viewBox: "155 64 233 464",
    behind: "M376 68 L384 522 L238 524 C262 522 276 502 278 480 C315 365 352 215 376 68 Z",
    flap: "M376 68 C315 210 235 345 159 439 C215 420 282 435 278 480 C315 365 352 215 376 68 Z"
  }
};

const VISIBILITY = {
  idle: "block group-hover:hidden group-active:hidden",
  hover: "hidden group-hover:block group-active:block"
};

function FoldShape({ state, fold, side }) {
  const shape = SHAPES[state];
  const size = fold[state];
  const reverse = side === "reverse";

  return (
    <svg
      viewBox={shape.viewBox}
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden
      className={`absolute max-h-full max-w-full ${VISIBILITY[state]}`}
      style={{
        width: `${size.width}cqw`,
        height: `${size.height}cqw`,
        bottom: `${fold.inset.y}cqw`,
        [reverse ? "left" : "right"]: `${fold.inset.x}cqw`,
        scale: reverse ? "-1 1" : undefined,
        overflow: "visible"
      }}
    >
      <g
        stroke={fold.strokeColor}
        strokeWidth={size.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={shape.behind} fill={fold.behindColor} />
        <path d={shape.flap} fill={fold.paperColor} />
      </g>
    </svg>
  );
}

export default function Fold({ fold, side }) {
  return (
    <>
      <FoldShape state="idle" fold={fold} side={side} />
      <FoldShape state="hover" fold={fold} side={side} />
    </>
  );
}
