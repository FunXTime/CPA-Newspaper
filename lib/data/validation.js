import { PALETTES, PAGE_TYPES } from "@/lib/palette";

const AREA_KEYS = ["x", "y", "width", "height"];

const isObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isArea = (area) =>
  isObject(area) && AREA_KEYS.every((key) => typeof area[key] === "number");

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

const isSize = (size) =>
  isObject(size) &&
  isNumber(size.width) && isNumber(size.height) && isNumber(size.strokeWidth) &&
  size.width > 0 && size.height > 0 && size.strokeWidth > 0;

function validateFold(fold) {
  if (!isObject(fold)) throw new Error("Schema is missing meta.fold.");
  if (!isSize(fold.idle) || !isSize(fold.hover))
    throw new Error("meta.fold needs idle and hover sizes with width, height and strokeWidth.");
  if (!isObject(fold.inset) || !isNumber(fold.inset.x) || !isNumber(fold.inset.y))
    throw new Error("meta.fold.inset must have numeric x and y.");
  if (["behindColor", "paperColor", "strokeColor"].some((key) => typeof fold[key] !== "string"))
    throw new Error("meta.fold needs behindColor, paperColor and strokeColor.");
}

export function validateLatest(latest) {
  if (!Number.isInteger(latest?.lastIssue))
    throw new Error("latest.json: \"lastIssue\" must be an integer.");
  if (!PALETTES.includes(latest.palette))
    throw new Error(`latest.json: "palette" must be one of ${PALETTES.join(", ")}.`);
}

export function validateIssue(issue) {
  if (!issue.schema) throw new Error("Issue is missing a schema version.");
}

export function validatePage(page, schema) {
  if (!Object.hasOwn(schema.meta.pages, page.type)) throw new Error(`Page has an invalid type "${page.type}".`);
  if (!page.elements) throw new Error("Page is missing an elements object.");
  for (const [id, element] of Object.entries(page.elements)) {
    if (!Object.hasOwn(schema.elements, element.type))
      throw new Error(`Element "${id}" has an invalid type "${element.type}".`);
  }
}

function validateNavigationMenu(menu, layout) {
  if (!isObject(menu) || Object.values(menu).some((action) => typeof action !== "string"))
    throw new Error("Schema navigationMenu must map display texts to action strings.");
  const numeric = ["x", "y", "width", "size", "rotation"];
  if (!isObject(layout) || numeric.some((key) => !isNumber(layout[key])) || typeof layout.color !== "string")
    throw new Error("meta.navigationMenu needs numeric x, y, width, size, rotation and a color.");
}

export function validateSchema(schema) {
  if (!isObject(schema)) throw new Error("Invalid schema.");
  const { meta, elements } = schema;
  if (!isObject(meta)) throw new Error("Schema is missing meta.");
  if (!isObject(elements)) throw new Error("Schema is missing elements.");
  if (typeof meta.baseRotation !== "number")
    throw new Error("Schema is missing meta.baseRotation.");
  for (const type of PAGE_TYPES) {
    const size = meta.pages?.[type];
    if (!(size?.width > 0 && size?.height > 0))
      throw new Error(`Schema is missing meta.pages.${type} dimensions.`);
  }
  if (!isArea(meta.flipForwardArea))
    throw new Error("Schema is missing meta.flipForwardArea.");
  if (!isArea(meta.flipReverseArea))
    throw new Error("Schema is missing meta.flipReverseArea.");
  validateFold(meta.fold);
  validateNavigationMenu(schema.navigationMenu, meta.navigationMenu);
}
