import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  PALETTES,
  PAGE_TYPES,
  PAGE_TITLE_KEYS,
  SPREAD_PAGE_TYPES
} from "@/lib/palette";

const DATA_DIR = path.join(process.cwd(), "data");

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

function validateFoldEntry(entry, name) {
  if (!isObject(entry)) throw new Error(`Schema is missing ${name}.`);
  if (!isArea(entry.hitbox))
    throw new Error(`${name}.hitbox needs numeric x, y, width and height.`);
  if (!isObject(entry.indicator) || !isSize(entry.indicator.idle) || !isSize(entry.indicator.hover))
    throw new Error(`${name}.indicator needs idle and hover sizes with width, height and strokeWidth.`);
}

function validateFold(fold) {
  if (!isObject(fold)) throw new Error("Schema is missing fold.");
  for (const name of ["forwardLanding", "forward", "backward"])
    validateFoldEntry(fold[name], `fold.${name}`);
}

function validatePageTitles(pageTitles) {
  if (!isObject(pageTitles)) throw new Error("Schema is missing pageTitles.");
  for (const key of PAGE_TITLE_KEYS) {
    const layout = pageTitles[key];
    if (
      !isObject(layout) ||
      !["size", "x", "y", "width", "height"].every((prop) => isNumber(layout[prop])) ||
      (layout.textAlign !== undefined && !TEXT_ALIGNS.includes(layout.textAlign))
    ) throw new Error(`pageTitles.${key} needs numeric size, x, y, width and height, and an optional textAlign (${TEXT_ALIGNS.join(", ")}).`);
  }
}

function validatePageSeparator(separator) {
  if (
    !isArea(separator) ||
    ["gray", "darkGray", "veryDarkGray"].some((key) => typeof separator[key] !== "string")
  ) throw new Error("pageSeparator needs numeric x, y, width and height, and gray, darkGray and veryDarkGray colors.");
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
  if (!Object.hasOwn(schema.pageTypes, page.type)) throw new Error(`Page has an invalid type "${page.type}".`);
  if (!page.elements) throw new Error("Page is missing an elements object.");
  if (SPREAD_PAGE_TYPES.includes(page.type)) {
    for (const key of PAGE_TITLE_KEYS) {
      const title = page[key];
      if (title === undefined) continue;
      if (!isObject(title))
        throw new Error(`Page "${key}" must be an object with content and align.`);
      if (title.content !== undefined && typeof title.content !== "string")
        throw new Error(`Page "${key}.content" must be a string.`);
      if (title.align !== undefined && !TEXT_ALIGNS.includes(title.align))
        throw new Error(`Page "${key}.align" must be one of ${TEXT_ALIGNS.join(", ")}.`);
    }
  }
  for (const [id, element] of Object.entries(page.elements)) {
    if (!Object.hasOwn(schema.elements, element.type))
      throw new Error(`Element "${id}" has an invalid type "${element.type}".`);
  }
}

function validateNavigationLayout(layout) {
  const numeric = ["x", "y", "width", "size", "rotation"];
  if (!isObject(layout) || numeric.some((key) => !isNumber(layout[key])) || typeof layout.color !== "string")
    throw new Error("navigationMenu needs numeric x, y, width, size, rotation and a color.");
}

export function validateSchema(schema) {
  if (!isObject(schema)) throw new Error("Invalid schema.");
  if (!isObject(schema.elements)) throw new Error("Schema is missing elements.");
  if (typeof schema.baseRotation !== "number")
    throw new Error("Schema is missing baseRotation.");
  for (const type of PAGE_TYPES) {
    const size = schema.pageTypes?.[type];
    if (!(size?.width > 0 && size?.height > 0))
      throw new Error(`Schema is missing pageTypes.${type} dimensions.`);
  }
  validatePageTitles(schema.pageTitles);
  validateNavigationLayout(schema.navigationMenu);
  validateFold(schema.fold);
  validatePageSeparator(schema.pageSeparator);
}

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
