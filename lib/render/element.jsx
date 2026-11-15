import registry from "./registry";
import { runAction } from "./actions";

const CANVAS_RATIO = 2969 / 2109;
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

export default function renderElement(element, context = {}) {
  const { id, type, ...elementData } = element;
  const Renderer = registry[type];
  if (!Renderer) throw new Error(`Unknown element type "${type}".`);
  const editor = context.editor;
  const global = {};
  const props = {};

  for (const [key, value] of Object.entries(elementData)) {
    if (GLOBAL_PROPERTIES.includes(key)) global[key] = value;
    else props[key] = value;
  }

  const className = [
    "newspaper-element",
    "absolute",
    global.className,
    !editor && context.highlight && "outline outline-2 outline-sky-400",
    editor && "cursor-move touch-none [&_*]:pointer-events-none",
    editor && (editor.selected === id
      ? "outline outline-2 outline-sky-400"
      : "outline outline-1 outline-dashed outline-sky-400/50")
  ].filter(Boolean).join(" ");

  let height = global.height;
  if (global.width && global.aspectRatio) {
    height = (global.width / global.aspectRatio) * CANVAS_RATIO;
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