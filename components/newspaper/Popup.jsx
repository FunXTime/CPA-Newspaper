"use client";

import { useState, useSyncExternalStore } from "react";

const TONES = {
  blue: {
    rim: "#e3f1ff",
    border: "#005387",
    top: "#0280cd",
    bottom: "#0280cd",
    innerGlow: "#19c5f7"
  },
  orange: {
    rim: "#ffe8bd",
    border: "#bd4a00",
    top: "#ff6600",
    bottom: "#ff6600",
    innerGlow: "#ffbe0f"
  }
};

const BUTTON_TONES = {
  blue: { 
    top: "#0280cd", 
    bottom: "#0280cd", 
    border: "#07498a",
    innerGlow: "#19c5f7",
    hover: "#00529b"
  },
  orange: { 
    top: "#ff6600", 
    bottom: "#ff6600",
    border: "#9c3b00",
    innerGlow: "#ffbe0f",
    hover: "#c94b01"
  }
};

let current = null;
let nextId = 0;
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());

/**
 * showPopup({
 *   message: "The connection is lost. Waddle on!",
 *   tone: "blue" | "orange",
 *   input: { placeholder: "Type here", maxLength: 500 },  // optional text box
 *   buttons: [{
 *     label: "Okay",
 *     tone: "blue" | "orange",
 *     requiresInput: false,        // disabled until the text box has content
 *     onClick: (value) => {}       // value is the text box's content
 *   }]
 * })
 * A button closes the popup after its onClick, unless onClick returns false
 * or onClick opened a different popup.
 */
export function showPopup({
  message,
  tone = "blue",
  input = null,
  buttons = [{ label: "Okay" }]
}) {
  current = { id: ++nextId, message, tone, input, buttons };
  emit();
}

export function hidePopup() {
  current = null;
  emit();
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function PopupHost() {
  const popup = useSyncExternalStore(subscribe, () => current, () => null);
  const [typed, setTyped] = useState({ id: null, text: "" });
  if (!popup) return null;

  const tone = TONES[popup.tone] ?? TONES.blue;
  const value = typed.id === popup.id ? typed.text : "";
  const isDisabled = (button) => button.requiresInput && value.trim() === "";
  const primary = popup.buttons.find((button) => button.requiresInput);

  function press(button) {
    if (isDisabled(button)) return;
    const result = button.onClick?.(value);
    if (result !== false && current === popup) hidePopup();
  }

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      {/* Oversized so the dimmed backdrop still covers everything when the page is rotated */}
      <div className="absolute bg-black/45" style={{ inset: "-100%" }} />
      <div
        className="font-burbank relative text-center select-none"
        style={{
          width: "50cqw",
          borderRadius: "2.5cqw",
          border: `0.35cqw solid ${tone.border}`,
          background: `linear-gradient(to bottom, ${tone.top} 0%, ${tone.bottom} 100%)`,
          padding: "4.8cqw 3.8cqw 3.6cqw",
          boxShadow: `
            0 0 0 0.35cqw rgba(255, 255, 255, 0.75), 
            0 0 0 0.7cqw rgba(255, 255, 255, 0.3),
            inset 0.25cqw 0.25cqw 0 0 ${tone.innerGlow}
          `
        }}
      >
        <p
          className="font-bold text-white tracking-normal break-words"
          style={{
            fontSize: "2.5cqw",
            lineHeight: 1.25,
            color: "#ffffff"
          }}
        >
          {popup.message}
        </p>

        {popup.input && (
          <input
            autoFocus
            value={value}
            maxLength={popup.input.maxLength ?? 500}
            placeholder={popup.input.placeholder}
            spellCheck={false}
            className="font-burbank font-bold block w-full outline-none truncate"
            style={{
              marginTop: "3cqw",
              padding: "1cqw 1.5cqw",
              fontSize: "2.25cqw",
              borderRadius: "2cqw",
              border: "0.35cqw solid #6b4a2f",
              background: "#f4e5bd",
              color: "#3b2a1a",
              boxShadow: "inset 0 0.4cqw 0.4cqw rgba(0, 0, 0, 0.25)",
              userSelect: "text"
            }}
            onChange={(e) => setTyped({ id: popup.id, text: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && primary) press(primary);
            }}
          />
        )}

        <div
          className="flex flex-wrap items-center justify-center"
          style={{ gap: "1.5cqw", marginTop: "3.5cqw" }}
        >
          {popup.buttons.map((button, index) => {
            const resolvedToneKey = button.tone || popup.tone || "orange";
            const colors = BUTTON_TONES[resolvedToneKey] ?? BUTTON_TONES.orange;
            return (
              <button
                key={button.label + index}
                disabled={isDisabled(button)}
                className="font-burbank font-bold text-white cursor-pointer outline-none disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  minWidth: "20cqw",
                  padding: "1cqw",
                  fontSize: "2.5cqw",
                  borderRadius: "2cqw",
                  border: `0.35cqw solid ${colors.border}`,
                  color: "#ffffff",
                  boxShadow: `inset 0.2cqw 0.15cqw 0 0 ${colors.innerGlow}`,
                  background: colors.top
                }}
                onMouseEnter={(e) => {
                  if (!isDisabled(button)) e.currentTarget.style.background = colors.hover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = colors.top;
                }}
                onClick={() => press(button)}
              >
                {button.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
