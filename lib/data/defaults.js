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
  return {
    ...page,
    elements: Object.fromEntries(
      Object.entries(page.elements).map(([name, element]) => [
        name,
        fillElement(element, schema)
      ])
    )
  };
}

export function fillIssue(issue, schema) {
  return {
    ...issue,
    pages: issue.pages.map((page) => fillPage(page, schema))
  };
}
