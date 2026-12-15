import { registry } from "@/components/newspaper/elements";
import { runAction } from "./actions";
import { getHighlightClass } from "./highlight";

const GLOBAL_PROPERTIES = [
  "key",
  "className",
  "action",
  "width",
  "height",
  "aspectRatio",
  "x",
  "y",
  "rotation"
];
const FONT_CLASS = /(^|\s)(akira|burbank|myriad)(\s|$)/;

export function renderElement(element, context = {}) {
  const { id, type, ...elementData } = element;
  const Renderer = registry[type];
  if (!Renderer) throw new Error(`Unknown element type "${type}".`);
  const editor = context.editor;
  const canvasRatio = context.canvasRatio;
  const global = {};
  const props = {};

  for (const [key, value] of Object.entries(elementData)) {
    if (GLOBAL_PROPERTIES.includes(key)) global[key] = value;
    else props[key] = value;
  }

  const className = [
    "newspaper-element",
    "absolute",
    FONT_CLASS.test(global.className ?? "") ? null : type === "heading" ? "burbank" : "myriad",
    global.className,
    global.className,
    editor && "cursor-move touch-none [&_*]:pointer-events-none",
    getHighlightClass({
      editing: Boolean(editor),
      highlight: context.highlight,
      selected: editor?.selected === id
    })
  ].filter(Boolean).join(" ");

  let height = global.height;
  if (global.width && global.aspectRatio) {
    height = (global.width / global.aspectRatio) * canvasRatio;
  }

  // The base angle is applied once, to the whole newspaper. An element's own
  // rotation stacks on top of it through the rotated parent.
  const style = {
    left: `${global.x}cqw`,
    top: `${global.y}cqh`,
    rotate: `${global.rotation ?? 0}deg`
  };
  if (global.action && !editor) style.cursor = "pointer";
  if (global.width) style.width = `${global.width}cqw`;
  if (height) style.height = `${height}cqh`;

  if (type === "input" && context.inputsEnabled === false) {
    props.disabled = true;
  }

  return (
    <div
      key={id}
      className={className}
      style={style}
      onPointerDown={editor ? (e) => editor.startDrag(id, e) : undefined}
      onClick={!editor && global.action
        ? () => runAction(global.action, context)
        : undefined}
    >
      <Renderer
        {...props}
        {...(type === "input" && { inputKey: global.key })}
        context={context}
      />
    </div>
  );
}

export function renderPage(page, context = {}) {
  return Object.entries(page.elements).map(([id, element]) =>
    renderElement({
      id,
      ...element
    }, context)
  );
}
