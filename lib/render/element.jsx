import registry from "./registry";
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

export default function renderElement(element, context = {}) {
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
    rotate: `${(context.baseAngle ?? 0) + (global.rotation ?? 0)}deg`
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