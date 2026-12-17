// Server-side data access and validation. This file reads from disk with
// node:fs, so it must only be imported from server code (it is intentionally
// not re-exported by lib/index.js, which client components import from).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PALETTES, PAGE_TYPES } from "@/lib/palette";

const DATA_DIR = path.join(process.cwd(), "data");

/* ----------------------------- Validation ----------------------------- */

const AREA_KEYS = ["x", "y", "width", "height"];
const TEXT_ALIGNS = ["left", "center", "right"];

const isObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isArea = (area) =>
  isObject(area) && AREA_KEYS.every((key) => typeof area[key] === "number");

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

const isSize = (size) =>
  isObject(size) &&
  isNumber(size.width) && isNumber(size.height) && isNumber(size.strokeWidth) &&
  size.width > 0 && size.height > 0 && size.strokeWidth > 0;

function validateFoldConfig(fold, name) {
  if (!isObject(fold)) throw new Error(`Schema is missing ${name}.`);
  if (!isSize(fold.idle) || !isSize(fold.hover))
    throw new Error(`${name} needs idle and hover sizes with width, height and strokeWidth.`);
  if (!isObject(fold.inset) || !isNumber(fold.inset.x) || !isNumber(fold.inset.y))
    throw new Error(`${name}.inset must have numeric x and y.`);
}

function validateFold(fold) {
  validateFoldConfig(fold, "meta.fold");
  validateFoldConfig(fold?.landingForward, "meta.fold.landingForward");
}

function validatePageTitles(pageTitles) {
  if (pageTitles === undefined) return;
  if (!isObject(pageTitles)) throw new Error("meta.pageTitles must be an object.");
  for (const [type, titles] of Object.entries(pageTitles)) {
    if (!PAGE_TYPES.includes(type))
      throw new Error(`meta.pageTitles has an invalid page type "${type}".`);
    if (!isObject(titles)) throw new Error(`meta.pageTitles.${type} must be an object.`);
    for (const [key, layout] of Object.entries(titles)) {
      if (
        !isObject(layout) ||
        !["size", "x", "y", "width", "height"].every((prop) => isNumber(layout[prop])) ||
        (layout.textAlign !== undefined && !TEXT_ALIGNS.includes(layout.textAlign))
      ) throw new Error(`meta.pageTitles.${type}.${key} needs numeric size, x, y, width and height, and an optional textAlign (${TEXT_ALIGNS.join(", ")}).`);
    }
  }
}

export function validateLatest(latest) {
  if (!Number.isInteger(latest?.lastIssue))
    throw new Error("latest.json: \"lastIssue\" must be an integer.");
  if (!PALETTES.includes(latest.palette))
    throw new Error(`latest.json: "palette" must be one of ${PALETTES.join(", ")}.`);
}

export function validateIssue(issue) {
  if (!issue.schema) throw new Error("Issue is missing a schema version.");
  const menu = issue.navigationMenu;
  if (menu !== undefined && (!isObject(menu) || Object.values(menu).some((action) => typeof action !== "string")))
    throw new Error("Issue navigationMenu must map display texts to action strings.");
}

export function validatePage(page, schema) {
  if (!Object.hasOwn(schema.meta.pages, page.type)) throw new Error(`Page has an invalid type "${page.type}".`);
  if (!page.elements) throw new Error("Page is missing an elements object.");
  for (const key of Object.keys(schema.meta.pageTitles?.[page.type] ?? {})) {
    if (page[key] !== undefined && typeof page[key] !== "string")
      throw new Error(`Page "${key}" must be a string.`);
    const align = page[`${key}Align`];
    if (align !== undefined && !TEXT_ALIGNS.includes(align))
      throw new Error(`Page "${key}Align" must be one of ${TEXT_ALIGNS.join(", ")}.`);
  }
  for (const [id, element] of Object.entries(page.elements)) {
    if (!Object.hasOwn(schema.elements, element.type))
      throw new Error(`Element "${id}" has an invalid type "${element.type}".`);
  }
}

function validateNavigationLayout(layout) {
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
  if (!isArea(meta.landingFlipForwardArea))
    throw new Error("Schema is missing meta.landingFlipForwardArea.");
  if (!isArea(meta.flipReverseArea))
    throw new Error("Schema is missing meta.flipReverseArea.");
  validateFold(meta.fold);
  validatePageTitles(meta.pageTitles);
  validateNavigationLayout(meta.navigationMenu);
}

/* ------------------------------ Data access ------------------------------ */

export async function getIssue(issueNumber) {
  const file = path.join(DATA_DIR, "issues", `issue-${issueNumber}.json`);
  const issue = JSON.parse(await readFile(file, "utf8"));
  validateIssue(issue);
  return issue;
}

export async function getPage(issueNumber, pageNumber) {
  const issue = await getIssue(issueNumber);
  const page = issue.pages[pageNumber - 1];
  if (!page) throw new Error(`Issue ${issueNumber} does not contain page ${pageNumber}.`);
  const schema = await getSchema(issue.schema);
  validatePage(page, schema);
  return page;
}

export async function getSchema(version) {
  const file = path.join(DATA_DIR, "schemas", `${version}.json`);
  const schema = JSON.parse(await readFile(file, "utf8"));
  validateSchema(schema);
  return schema;
}

export async function getLatest() {
  const file = path.join(DATA_DIR, "latest.json");
  const latest = JSON.parse(await readFile(file, "utf8"));
  validateLatest(latest);
  return latest;
}

export async function getLastIssue() {
  return (await getLatest()).lastIssue;
}

export async function getPalette() {
  return (await getLatest()).palette;
}
