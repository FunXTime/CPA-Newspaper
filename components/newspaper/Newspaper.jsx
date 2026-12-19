"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  DEFAULT_PAGE_TYPE,
  SPREAD_PAGE_TYPES,
  fillPage,
  getCanvasStyle,
  getEmbedAngle,
  getPageSize,
  renderPage,
  submitResponses
} from "@/lib";
import Editor from "@/components/Editor";
import Toolbar from "@/components/Toolbar";
import { PopupHost } from "./Popup";
import FlipAreas from "./FlipAreas";
import PageBase from "./PageBase";
import PageSeparator from "./PageSeparator";
import PageTitles from "./PageTitles";
import NavigationMenu from "./NavigationMenu";
import { addLike as submitLike, getLikeCounts, recordSession } from "@/lib/supabase";

const LIKE_POLL_MS = 10000;

function parseAngle(value) {
  if (value === null || value.trim() === "") return null;
  const angle = Number(value);
  return Number.isFinite(angle) ? angle : null;
}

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

export default function Newspaper({ issue, schema, lastIssue, palette, telemetry }) {
  const searchParams = useSearchParams();
  const requestedPage = Number(searchParams.get("page"));
  const highlight = searchParams.has("highlight");
  const editing = searchParams.has("editor");
  const angleOverride =
    parseAngle(searchParams.get("angle")) ?? getEmbedAngle(searchParams);

  const [draft, setDraft] = useState(issue);
  const [selected, setSelectedElement] = useState(null);
  const [selectedTitle, setSelectedTitle] = useState(null);
  const [selectedShortcut, setSelectedShortcut] = useState(null);
  const [rotated, setRotated] = useState(true);
  const [likes, setLikes] = useState({});
  const canvasRef = useRef(null);
  const session = useRef(null);
  const totalPages = draft.pages.length;
  const baseAngle = editing && !rotated ? 0 : (angleOverride ?? schema.baseRotation);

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
    setSelectedTitle(null);
    setSelectedShortcut(null);
  }, [editing, pageNumber]);

  useEffect(() => {
    const sources = new Set();
    const images = [];
    for (const page of issue.pages) {
      for (const element of Object.values(page.elements)) {
        if (element.type === "image" && element.src) sources.add(element.src);
      }
    }
    function preload() {
      for (const src of sources) {
        const image = new window.Image();
        image.src = src;
        images.push(image);
      }
    }
    if (document.readyState === "complete") preload();
    else window.addEventListener("load", preload, { once: true });
    return () => window.removeEventListener("load", preload);
  }, [issue]);

  useEffect(() => {
    let active = true;
    async function refresh() {
      const counts = await getLikeCounts(issue.issue);
      if (active && counts) setLikes(counts);
    }
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, LIKE_POLL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [issue.issue]);

  useEffect(() => {
    if (editing || !telemetry) return;
    session.current ??= {
      id: crypto.randomUUID(),
      start: Math.floor(Date.now() / 1000),
      pages: []
    };
    const current = session.current;
    let since = Date.now();

    function close() {
      const elapsed = Date.now() - since;
      since = Date.now();
      if (elapsed < 300) return;
      current.pages.push({ [pageNumber]: Math.round(elapsed / 1000) });
      recordSession(issue.issue, current);
    }

    function handleVisibility() {
      if (document.hidden) close();
      else since = Date.now();
    }

    if (current.pages.length === 0) recordSession(issue.issue, current);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      if (!document.hidden) close();
    };
  }, [pageNumber, editing, telemetry, issue.issue]);

  const rawPage = draft.pages[pageNumber - 1];
  const currentPage = { ...fillPage(rawPage, schema), page: pageNumber };
  const pageTypes = [...new Set(draft.pages.map((page) => page.type))];
  const pageSize = getPageSize(schema, currentPage.type);
  const isSpread = SPREAD_PAGE_TYPES.includes(currentPage.type);
  const canvasStyle = getCanvasStyle(pageSize);

  function setSelected(name) {
    setSelectedElement(name);
    if (name) {
      setSelectedTitle(null);
      setSelectedShortcut(null);
    }
  }

  function selectTitle(key, event) {
    document.activeElement?.blur();
    event.preventDefault();
    setSelectedTitle(key);
    setSelectedElement(null);
    setSelectedShortcut(null);
  }

  function focusShortcut(label) {
    setSelectedShortcut(label);
    setSelectedElement(null);
    setSelectedTitle(null);
  }

  function selectShortcut(label, event) {
    document.activeElement?.blur();
    event.preventDefault();
    focusShortcut(label);
  }

  function setNavigationMenu(entries) {
    setDraft((d) => ({ ...d, navigationMenu: Object.fromEntries(entries) }));
  }

  function addShortcut() {
    const entries = Object.entries(draft.navigationMenu ?? {});
    let n = 1;
    while (entries.some(([label]) => label === `Shortcut ${n}`)) n++;
    const label = `Shortcut ${n}`;
    const index = entries.findIndex(([l]) => l === selectedShortcut);
    entries.splice(index === -1 ? entries.length : index + 1, 0, [label, "nextPage"]);
    setNavigationMenu(entries);
    focusShortcut(label);
  }

  function renameShortcut(oldLabel, newLabel) {
    const entries = Object.entries(draft.navigationMenu ?? {});
    if (!newLabel || newLabel === oldLabel || entries.some(([l]) => l === newLabel)) return;
    setNavigationMenu(entries.map(([l, action]) => [l === oldLabel ? newLabel : l, action]));
    setSelectedShortcut(newLabel);
  }

  function setShortcutAction(label, action) {
    setNavigationMenu(
      Object.entries(draft.navigationMenu ?? {}).map(([l, a]) => [l, l === label ? action : a])
    );
  }

  function removeShortcut() {
    if (!selectedShortcut) return;
    setNavigationMenu(
      Object.entries(draft.navigationMenu ?? {}).filter(([l]) => l !== selectedShortcut)
    );
    setSelectedShortcut(null);
  }

  function updatePage(patch) {
    setDraft((d) => ({
      ...d,
      pages: d.pages.map((page, i) =>
        i !== pageNumber - 1 ? page : { ...page, ...patch }
      )
    }));
  }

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
    const radians = (baseAngle * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const move = (e) => {
      const dx = e.clientX - start.pointerX;
      const dy = e.clientY - start.pointerY;
      updateElement(name, {
        x: snap(start.x + ((dx * cos + dy * sin) / rect.width) * 100),
        y: snap(start.y + ((dy * cos - dx * sin) / rect.height) * 100)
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
    palette,
    highlight,
    inputsEnabled: draft.issue === lastIssue,
    editor: editing ? { selected, startDrag } : null,
    navigate,
    likes,

    async addLike(identifier) {
      const storageKey = `liked:${draft.issue}:${identifier}`;
      try {
        if (sessionStorage.getItem(storageKey)) return;
        sessionStorage.setItem(storageKey, "1");
      } catch {}

      setLikes((current) => ({
        ...current,
        [identifier]: (current[identifier] ?? 0) + 1
      }));
      const result = await submitLike(draft.issue, identifier);
      if (result.ok) {
        setLikes((current) => ({ ...current, [identifier]: result.count }));
      } else {
        try {
          sessionStorage.removeItem(storageKey);
        } catch {}
        setLikes((current) => ({
          ...current,
          [identifier]: Math.max(0, (current[identifier] ?? 1) - 1)
        }));
      }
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
        className="relative select-none"
        style={canvasStyle}
      >
        <div
          className="absolute inset-0"
          style={{ rotate: `${baseAngle}deg` }}
          onPointerDown={(e) => {
            if (editing && e.target === e.currentTarget) {
              setSelected(null);
              setSelectedTitle(null);
              setSelectedShortcut(null);
            }
          }}
        >
          <PageBase
            schema={schema}
            palette={palette}
            pageTypes={pageTypes}
            type={currentPage.type}
            alt={`Issue ${draft.issue} Page ${pageNumber}`}
          />

          <FlipAreas
            schema={schema}
            palette={palette}
            type={currentPage.type}
            hasPrevious={pageNumber > 1}
            onForward={() => navigate(pageNumber + 1)}
            onReverse={() => navigate(pageNumber - 1)}
            editing={editing}
            highlight={highlight}
          />

          {currentPage.type === "landing" && (
            <NavigationMenu
              items={draft.navigationMenu ?? {}}
              layout={schema.navigationMenu}
              context={renderContext}
              editing={editing}
              highlight={highlight}
              selected={selectedShortcut}
              onSelect={selectShortcut}
            />
          )}

          <PageTitles
            config={isSpread ? schema.pageTitles : null}
            page={currentPage}
            context={renderContext}
            editing={editing}
            highlight={highlight}
            selected={selectedTitle}
            onSelect={selectTitle}
          />

          {renderPage(currentPage, renderContext)}

          {isSpread && <PageSeparator config={schema.pageSeparator} />}

          <PopupHost />
        </div>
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
            selectedTitle={selectedTitle}
            selectedShortcut={selectedShortcut}
            addShortcut={addShortcut}
            removeShortcut={removeShortcut}
            renameShortcut={renameShortcut}
            setShortcutAction={setShortcutAction}
            updatePage={updatePage}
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
