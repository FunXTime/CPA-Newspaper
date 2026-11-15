"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { renderPage } from "@/lib/render";
import { submitInputs } from "@/lib/supabase/functions";
import { PopupHost, showPopup } from "@/components/Popup";
import Editor from "./Editor";
import Toolbar from "./Toolbar";

function isValidPage(page, totalPages) {
  return Number.isInteger(page) && page >= 1 && page <= totalPages;
}

function withDefaults(page, schema) {
  return {
    ...page,
    elements: Object.fromEntries(
      Object.entries(page.elements).map(([name, element]) => [
        name,
        { ...schema[element.type], ...element }
      ])
    )
  };
}

function applyPatch(element, patch) {
  const next = { ...element };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === "") delete next[key];
    else next[key] = value;
  }
  return next;
}

const round = (n) => Math.round(n * 10) / 10;

export default function Newspaper({ issue, schema, lastIssue }) {
  const searchParams = useSearchParams();
  const requestedPage = Number(searchParams.get("page"));
  const highlight = searchParams.has("highlight");
  const editing = searchParams.has("editor");

  const [draft, setDraft] = useState(issue);
  const [selected, setSelected] = useState(null);
  const canvasRef = useRef(null);
  const totalPages = draft.pages.length;

  const [pageNumber, setPageNumber] = useState(
    isValidPage(requestedPage, totalPages) ? requestedPage : 1
  );

  useEffect(() => {
    if (isValidPage(requestedPage, totalPages)) setPageNumber(requestedPage);
  }, [requestedPage, totalPages]);

  useEffect(() => {
    if (!editing) return;
    const [first] = Object.keys(draft.pages[pageNumber - 1]?.elements ?? {});
    setSelected(first ?? null);
  }, [editing, pageNumber]);

  const rawPage = draft.pages[pageNumber - 1];
  const currentPage = { ...withDefaults(rawPage, schema), page: pageNumber };
  const pageTypes = [...new Set(draft.pages.map((page) => page.type))];

  function updateElement(name, patch) {
    setDraft((d) => ({
      ...d,
      pages: d.pages.map((page, i) =>
        i !== pageNumber - 1
          ? page
          : {
              ...page,
              elements: {
                ...page.elements,
                [name]: applyPatch(page.elements[name], patch)
              }
            }
      )
    }));
  }

  function addElement(type) {
    const base = schema[type];
    if (!base) return;
    const existing = Object.keys(draft.pages[pageNumber - 1]?.elements ?? {});
    const name = (() => {
      let n = 1;
      while (existing.includes(`${type}${n}`)) n++;
      return `${type}${n}`;
    })();
    setDraft((d) => ({
      ...d,
      pages: d.pages.map((page, i) =>
        i !== pageNumber - 1
          ? page
          : {
              ...page,
              elements: {
                ...page.elements,
                [name]: { type, ...base }
              }
            }
      )
    }));
    setSelected(name);
  }

  function renameElement(oldName, newName) {
    if (!newName || newName === oldName) return;
    const elements = draft.pages[pageNumber - 1]?.elements ?? {};
    if (newName in elements) return; // silently block collisions
    setDraft((d) => ({
      ...d,
      pages: d.pages.map((page, i) => {
        if (i !== pageNumber - 1) return page;
        const { [oldName]: el, ...rest } = page.elements;
        return { ...page, elements: { ...rest, [newName]: el } };
      })
    }));
    setSelected(newName);
  }

  function removeElement(name) {
    setDraft((d) => ({
      ...d,
      pages: d.pages.map((page, i) => {
        if (i !== pageNumber - 1) return page;
        const { [name]: _, ...rest } = page.elements;
        return { ...page, elements: rest };
      })
    }));
    setSelected(null);
  }

  function startDrag(name, event) {
    document.activeElement?.blur();
    event.preventDefault();
    setSelected(name);
    const element = rawPage.elements[name];
    const rect = canvasRef.current.getBoundingClientRect();
    const start = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      x: element.x ?? schema[element.type]?.x ?? 0,
      y: element.y ?? schema[element.type]?.y ?? 0
    };
    const snap = (n) => Math.round(n * 2) / 2;
    const move = (e) => {
      updateElement(name, {
        x: snap(start.x + ((e.clientX - start.pointerX) / rect.width) * 100),
        y: snap(start.y + ((e.clientY - start.pointerY) / rect.height) * 100)
      });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden">
      <div
        ref={canvasRef}
        className="relative"
        style={{
          width: "min(100vw, calc(100vh * 2969 / 2109))",
          height: "min(100vh, calc(100vw * 2109 / 2969))",
          containerType: "size"
        }}
        onPointerDown={(e) => {
          if (editing && e.target === e.currentTarget) setSelected(null);
        }}
      >
        {pageTypes.map((type) => (
          <Image
            key={`preloader-${type}`}
            src={`/pages/${type}.png`}
            alt=""
            width={2969}
            height={2109}
            priority
            aria-hidden
            className="absolute h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
          />
        ))}

        <Image
          src={`/pages/${currentPage.type}.png`}
          alt={`Issue ${draft.issue} Page ${pageNumber}`}
          width={2969}
          height={2109}
          priority
          className="pointer-events-none h-full w-full select-none"
        />

        {renderPage(currentPage, {
          page: currentPage,
          highlight,
          inputsEnabled: draft.issue === lastIssue,
          editor: editing ? { selected, startDrag } : null,

          navigate(target) {
            if (target === totalPages + 1) setPageNumber(1);
            else if (isValidPage(target, totalPages)) setPageNumber(target);
          },

          async saveInput(keys) {
            const values = {};
            for (const key of keys) {
              const input = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
              if (!input) {
                console.error(`Input "${key}" not found.`);
                continue;
              }
              values[key] = input.value;
            }
            if (Object.keys(values).length === 0) return;
            if (Object.values(values).every((value) => value.trim() === "")) {
              showPopup({
                message: "You need to fill in something before you submit!",
                tone: "orange"
              });
              return;
            }
            const result = await submitInputs(draft.issue, pageNumber, values);
            if (result.ok) {
              for (const key of keys) {
                const input = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
                if (input) input.value = "";
              }
              showPopup({
                message: "Your response has been submitted!",
                tone: "blue"
              });
            } else {
              showPopup({
                message: result.error === "This issue is closed."
                  ? "Oops! This issue is closed. You can answer in the next issue!"
                  : "Oops! Your answer could not be sent; please try again.",
                tone: "orange"
              });
            }
          }
        })}

        <PopupHost />
      </div>

      {editing && (
        <>
          <Editor issue={draft} />
          <Toolbar
            issue={draft}
            schema={schema}
            pageNumber={pageNumber}
            setPageNumber={setPageNumber}
            selected={selected}
            setSelected={setSelected}
            updateElement={updateElement}
            addElement={addElement}
            removeElement={removeElement}
            renameElement={renameElement}
          />
        </>
      )}
    </div>
  );
}
