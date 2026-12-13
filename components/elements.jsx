"use client";

import NextImage from "next/image";
import { runAction } from "@/lib/render/actions";

const TEXT_COLORS = {
  dark: "#333333",
  light: "#ececec"
}
const HEADING_STROKES = {
  light: "#444444",
  dark: "#cccccc"
};
const DEFAULT_STROKE = HEADING_STROKES["light"];
const INTERACTABLE_STYLE = `
  h-full
  w-full
  block
  rounded-2xl
  border-2
  border-[#6b4a2f]
  bg-[#f4e5bd]
  px-[0.5em]
  py-[0.5em]
  font-burbank
  text-[#3b2a1a]
  truncate
  outline-none
`;

export function Heading({ content, size, color }) {
  return (
    <h1
      className="font-burbank uppercase font-bold whitespace-pre-line"
      style={{
        fontSize: `${size}cqw`,
        color: TEXT_COLORS[color] ?? color,
        WebkitTextStroke: `0.2em ${HEADING_STROKES[color] ?? DEFAULT_STROKE}`,
        paintOrder: "stroke fill",
        strokeLinejoin: "round"
      }}
    >
      {content}
    </h1>
  );
}

export function Text({ content, size, color }) {
  return (
    <p
      className="font-burbank font-bold whitespace-pre-line"
      style={{
        fontSize: `${size}cqw`,
        color: TEXT_COLORS[color] ?? color
      }}
    >
      {content}
    </p>
  );
}

export function Image({ src, objectFit }) {
  return (
    <NextImage
      src={src}
      alt=""
      fill
      unoptimized
      style={{ objectFit }}
    />
  );
}

export function Button({ label, size, disabled, onClick }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="paper-button font-burbank truncate"
      style={{ fontSize: `${size}cqw` }}
    >
      {label}
    </button>
  );
}

export function Input({ inputKey, placeholder, size, disabled }) {
  return (
    <input
      name={inputKey}
      data-key={inputKey}
      placeholder={placeholder}
      disabled={disabled}
      className={`
        ${INTERACTABLE_STYLE}
        shadow-[inset_0_5px_5px_rgba(0,0,0,0.25)]
        placeholder:text-[#8b7355]
        focus:border-[#4d321f]
        focus:shadow-[inset_0_5px_5px_rgba(0,0,0,0.25),0_0_0_2px_rgba(107,74,47,0.2)]
      `}
      style={{ fontSize: `${size}cqw` }}
    />
  );
}

export function Clickbox({ action, context }) {
  return (
    <button
      className="h-full w-full block cursor-pointer opacity-0"
      aria-label="Clickbox"
      onClick={() => runAction(action, context)}
    />
  );
}
