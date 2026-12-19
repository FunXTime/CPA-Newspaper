import { SPREAD_PAGE_TYPES } from "./palette";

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
  if (SPREAD_PAGE_TYPES.includes(type)) {
    for (const [key, layout] of Object.entries(schema.pageTitles)) {
      titles[key] = {
        content: page[key]?.content ?? "",
        align: page[key]?.align ?? layout.textAlign ?? "left"
      };
    }
  }
  return {
    type,
    ...rest,
    ...titles,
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
