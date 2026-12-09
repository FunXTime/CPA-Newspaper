import { preload } from "react-dom";
import { getIssue, getSchema, getLatest } from "@/lib/data";
import { validatePage } from "@/lib/data/validation";
import { PAGE_TYPES, pageImageUrl } from "@/lib/palette";
import Newspaper from "@/components/Newspaper";
import EmbedCompatibility from "@/components/EmbedCompatibility";

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const { lastIssue, palette } = await getLatest();

  for (const type of PAGE_TYPES) {
    for (const flip of [false, true]) {
      preload(pageImageUrl(palette, type, flip), {
        as: "image",
        fetchPriority: "high"
      });
    }
  }

  const requestedIssue = Number(params.issue);
  const issueNumber = (
    Number.isInteger(requestedIssue) &&
    requestedIssue >= 1
  ) ? requestedIssue : lastIssue;

  const issue = await getIssue(issueNumber);
  const schema = await getSchema(issue.schema);
  issue.pages.forEach((page) => validatePage(page, schema));

  return (
    <>
      <Newspaper issue={issue} schema={schema} lastIssue={lastIssue} palette={palette} />
      <EmbedCompatibility />
    </>
  );
}