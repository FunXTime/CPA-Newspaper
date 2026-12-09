import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  validateIssue,
  validatePage,
  validateSchema,
  validateLatest
} from "./validation";

const DATA_DIR = path.join(process.cwd(), "data");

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
