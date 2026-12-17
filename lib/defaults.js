// Client-safe helpers that fill in schema defaults. These live outside
// lib/data.js because the editor (client components) needs them, and
// lib/data.js reads from disk with node:fs.
const isEmpty = (value) => value === undefined || value === "";

export function fillElement(element, schema) {
  const defaults = schema.elements[element.type] ?? {};
  const filled = { type: element.type };
  for (const [key, fallback] of Object.entries(defaults)) {
    filled[key] = isEmpty(element[key]) ? fallback : element[key];
  }
  for (const [key, value] of Object.entries(element)) {
    if (!Object.hasOwn(filled, key)) filled[key] = value;
  }
  return filled;
}

export function fillPage(page, schema) {
  const { type, elements, ...rest } = page;
  const titles = {};
  for (const [key, layout] of Object.entries(schema.meta.pageTitles?.[type] ?? {})) {
    titles[key] = page[key] ?? "";
    titles[`${key}Align`] = page[`${key}Align`] ?? layout.textAlign ?? "left";
  }
  return {
    type,
    ...titles,
    ...rest,
    elements: Object.fromEntries(
      Object.entries(elements).map(([name, element]) => [
        name,
        fillElement(element, schema)
      ])
    )
  };
}

export function fillIssue(issue, schema) {
  const { pages, ...rest } = issue;
  return {
    ...rest,
    navigationMenu: rest.navigationMenu ?? {},
    pages: pages.map((page) => fillPage(page, schema))
  };
}
