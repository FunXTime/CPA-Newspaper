// Both shapes keep their long side exactly vertical and their bottom edge
// exactly horizontal, so the corner is a true right angle.
const SHAPES = {
  default: {
    idle: {
      viewBox: "223 75 153 446",
      behind: "M366 80 L366 514 L228 514 C258 505 278 476 282 444 C322 340 352 210 366 80 Z",
      flap: "M366 80 C348 200 295 310 228 381 C262 381 286 408 282 444 C322 340 352 210 366 80 Z"
    },
    hover: {
      viewBox: "155 64 231 464",
      behind: "M376 68 L376 521 L238 521 C262 521 276 501 278 480 C315 365 352 215 376 68 Z",
      flap: "M376 68 C315 210 235 345 159 439 C215 420 282 435 278 480 C315 365 352 215 376 68 Z"
    }
  },
  landing: {
    idle: {
      viewBox: "223 75 233 446",
      behind: "M446 80 L446 434 A80 80 0 0 1 366 514 L228 514 C258 505 278 476 282 444 C349 340 407 210 446 80 Z",
      flap: "M446 80 C403 200 320 310 228 381 C262 381 286 408 282 444 C349 340 407 210 446 80 Z"
    },
    hover: {
      viewBox: "155 64 311 464",
      behind: "M456 68 L456 461 A60 60 0 0 1 396 521 L238 521 C262 521 276 501 278 480 C342 365 405 215 456 68 Z",
      flap: "M456 68 C370 210 262 345 159 439 C215 420 282 435 278 480 C342 365 405 215 456 68 Z"
    }
  }
};

const VISIBILITY = {
  idle: "block group-hover:hidden group-active:hidden",
  hover: "hidden group-hover:block group-active:block"
};

function FoldShape({ state, variant, fold, colors, side }) {
  const shape = SHAPES[variant][state];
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
        stroke={colors.strokeColor}
        strokeWidth={size.strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={shape.behind} fill={colors.behindColor} />
        <path d={shape.flap} fill={colors.paperColor} />
      </g>
    </svg>
  );
}

export default function Fold({ fold, colors, side, variant = "default" }) {
  return (
    <>
      <FoldShape state="idle" variant={variant} fold={fold} colors={colors} side={side} />
      <FoldShape state="hover" variant={variant} fold={fold} colors={colors} side={side} />
    </>
  );
}
