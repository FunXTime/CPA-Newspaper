import { PALETTES } from "@/lib/palette";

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
  if (!page.elements) throw new Error("Page is missing an elements object.");
  for (const [id, element] of Object.entries(page.elements)) {
    if (
      element.type.startsWith("_") || !(element.type in schema)
    ) throw new Error(`Element "${id}" has an invalid type "${element.type}".`);
  }
}

export function validateSchema(schema) {
  if (
    typeof schema !== "object" ||
    schema === null ||
    Array.isArray(schema)
  ) throw new Error("Invalid schema.");
  const area = schema._meta?.flipArea;
  if (!area || ["x", "y", "width", "height"].some((k) => typeof area[k] !== "number"))
    throw new Error("Schema is missing _meta.flipArea.");
}
