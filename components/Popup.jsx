"use client";

import { useSyncExternalStore } from "react";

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
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener());

/**
 * showPopup({
 *   message: "The connection is lost. Waddle on!",
 *   tone: "blue" | "orange",
 *   buttons: [{ label: "Okay", tone: "blue" | "orange", onClick: () => {} }]
 * })
 * A button closes the popup after its onClick, unless onClick returns false.
 */
export function showPopup({ message, tone = "blue", buttons = [{ label: "Okay" }] }) {
  current = { message, tone, buttons };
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
  if (!popup) return null;

  const tone = TONES[popup.tone] ?? TONES.blue;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/45"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="font-burbank text-center select-none"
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
                className="font-burbank font-bold text-white cursor-pointer outline-none active:scale-95 transition-colors duration-150"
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
                  e.currentTarget.style.background = colors.hover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = colors.top;
                }}
                onClick={() => {
                  if (button.onClick?.() !== false) hidePopup();
                }}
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
