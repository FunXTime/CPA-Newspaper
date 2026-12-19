import { registry } from "@/components/newspaper/elements";
import { runAction } from "./actions";
import { getHighlightClass } from "./highlight";
import { fillLikes } from "./likes";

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
const FONT_CLASS = /(^|\s)(akira|burbank)(\s|$)/;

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

  for (const key of ["content", "label"]) {
    if (typeof props[key] === "string") {
      props[key] = fillLikes(props[key], context.likes);
    }
  }

  const className = [
    "newspaper-element",
    "absolute",
    FONT_CLASS.test(global.className ?? "") ? null : "burbank",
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
