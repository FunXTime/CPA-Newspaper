"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { renderPage } from "@/lib/render";
import { submitResponses } from "@/lib/render/actions/submit";
import { fillPage } from "@/lib/data/defaults";
import { getCanvasStyle, getPageSize } from "@/lib/layout";
import { DEFAULT_PAGE_TYPE } from "@/lib/palette";
import { PopupHost } from "@/components/Popup";
import Editor from "./Editor";
import Toolbar from "./Toolbar";
import FlipAreas from "./FlipAreas";
import PageBase from "./PageBase";
import NavigationMenu from "./NavigationMenu";

function isValidPage(page, totalPages) {
  return Number.isInteger(page) && page >= 1 && page <= totalPages;
}

function applyPatch(element, patch) {
  const next = { ...element };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === "") delete next[key];
    else next[key] = value;
  }
  return next;
}

export default function Newspaper({ issue, schema, lastIssue, palette }) {
  const searchParams = useSearchParams();
  const requestedPage = Number(searchParams.get("page"));
  const highlight = searchParams.has("highlight");
  const editing = searchParams.has("editor");

  const [draft, setDraft] = useState(issue);
  const [selected, setSelected] = useState(null);
  const [rotated, setRotated] = useState(true);
  const canvasRef = useRef(null);
  const totalPages = draft.pages.length;
  const { meta } = schema;
  const baseAngle = editing && !rotated ? 0 : meta.baseRotation;

  const [pageNumber, setPageNumber] = useState(
    isValidPage(requestedPage, totalPages) ? requestedPage : 1
  );

  const issuePageCount = issue.pages.length;
  useEffect(() => {
    if (isValidPage(requestedPage, issuePageCount)) setPageNumber(requestedPage);
  }, [requestedPage, issuePageCount]);

  useEffect(() => {
    if (!editing) return;
    const [first] = Object.keys(draft.pages[pageNumber - 1]?.elements ?? {});
    setSelected(first ?? null);
  }, [editing, pageNumber]);

  const rawPage = draft.pages[pageNumber - 1];
  const currentPage = { ...fillPage(rawPage, schema), page: pageNumber };
  const pageTypes = [...new Set(draft.pages.map((page) => page.type))];
  const pageSize = getPageSize(meta, currentPage.type);
  const canvasStyle = getCanvasStyle(pageSize);

  function navigate(target) {
    if (target === totalPages + 1) setPageNumber(1);
    else if (isValidPage(target, totalPages)) setPageNumber(target);
  }

  function addPage() {
    setDraft((d) => ({
      ...d,
      pages: [
        ...d.pages.slice(0, pageNumber),
        { type: DEFAULT_PAGE_TYPE, elements: {} },
        ...d.pages.slice(pageNumber)
      ]
    }));
    setPageNumber(pageNumber + 1);
    setSelected(null);
  }

  function removePage() {
    if (totalPages <= 1) return;
    const hasElements = Object.keys(rawPage.elements).length > 0;
    if (hasElements && !window.confirm(`Delete page ${pageNumber}?`)) return;
    setDraft((d) => ({
      ...d,
      pages: d.pages.filter((_, i) => i !== pageNumber - 1)
    }));
    setPageNumber(Math.min(pageNumber, totalPages - 1));
    setSelected(null);
  }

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
    const base = schema.elements[type];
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
    if (newName in elements) return;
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
      x: element.x ?? schema.elements[element.type]?.x ?? 0,
      y: element.y ?? schema.elements[element.type]?.y ?? 0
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

  const renderContext = {
    page: currentPage,
    canvasRatio: pageSize.width / pageSize.height,
    baseAngle,
    highlight,
    inputsEnabled: draft.issue === lastIssue,
    editor: editing ? { selected, startDrag } : null,
    navigate,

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
      const ok = await submitResponses({
        issue: draft.issue,
        page: pageNumber,
        values
      });
      if (!ok) return;
      for (const key of keys) {
        const input = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
        if (input) input.value = "";
      }
    },

    submitValues(values) {
      return submitResponses({
        issue: draft.issue,
        page: pageNumber,
        values
      });
    }
  };

  return (
    <div className="flex h-dvh w-dvw items-center justify-center overflow-hidden">
      <div
        ref={canvasRef}
        className="relative"
        style={canvasStyle}
        onPointerDown={(e) => {
          if (editing && e.target === e.currentTarget) setSelected(null);
        }}
      >
        <PageBase
          meta={meta}
          palette={palette}
          pageTypes={pageTypes}
          type={currentPage.type}
          alt={`Issue ${draft.issue} Page ${pageNumber}`}
          baseAngle={baseAngle}
        />

        <FlipAreas
          meta={meta}
          baseAngle={baseAngle}
          hasPrevious={pageNumber > 1}
          onForward={() => navigate(pageNumber + 1)}
          onReverse={() => navigate(pageNumber - 1)}
          editing={editing}
          highlight={highlight}
        />

        {currentPage.type === "landing" && (
          <NavigationMenu
            items={schema.navigationMenu}
            layout={meta.navigationMenu}
            context={renderContext}
            editing={editing}
            highlight={highlight}
            baseAngle={baseAngle}
          />
        )}

        {renderPage(currentPage, renderContext)}

        <PopupHost />
      </div>

      {editing && (
        <>
          <Editor issue={draft} schema={schema} />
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
            addPage={addPage}
            removePage={removePage}
            rotated={rotated}
            setRotated={setRotated}
          />
        </>
      )}
    </div>
  );
}
