"use client";

import NextImage from "next/image";
import { getHeadingOutlineColor, getTextColor, runAction } from "@/lib";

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
  text-[#3b2a1a]
  truncate
  outline-none
  select-text
`;

export function Heading({ content, size, color, textAlign, context }) {
  const palette = context?.palette;
  return (
    <h1
      className="uppercase font-bold whitespace-pre-line"
      style={{
        fontSize: `${size}cqw`,
        textAlign,
        color: getTextColor(palette, color),
        WebkitTextStroke: `0.2em ${getHeadingOutlineColor(palette, color)}`,
        paintOrder: "stroke fill",
        strokeLinejoin: "round"
      }}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}

export function Text({ content, size, color, textAlign, context }) {
  return (
    <p
      className="font-medium whitespace-pre-line"
      style={{
        fontSize: `${size}cqw`,
        textAlign,
        color: getTextColor(context?.palette, color)
      }}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}

export function Image({ src, objectFit }) {
  return (
    <NextImage
      className="rounded-md"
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
      className="paper-button truncate"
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
      maxLength={500}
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

export const registry = {
  heading: Heading,
  text: Text,
  image: Image,
  input: Input,
  button: Button,
  clickbox: Clickbox
};
