export function validateIssue(issue) {
  if (!issue.schema) throw new Error("Issue is missing a schema version.");
}

export function validatePage(page, schema) {
  if (!page.elements) throw new Error("Page is missing an elements object.");
  for (const [id, element] of Object.entries(page.elements)) {
    if (
      !(element.type in schema)
    ) throw new Error(`Element "${id}" has an invalid type "${element.type}".`);
  }
}

export function validateSchema(schema) {
  if (
    typeof schema !== "object" ||
    schema === null ||
    Array.isArray(schema)
  ) throw new Error("Invalid schema.");
}
