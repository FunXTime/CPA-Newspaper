import { preload } from "react-dom";
import { getIssue, getSchema, getLatest, validatePage } from "@/lib/data";
import { PAGE_TYPES, pageImageUrl } from "@/lib";
import Newspaper from "@/components/newspaper/Newspaper";

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const telemetry = process.env.TELEMETRY?.trim().toLowerCase() !== "false";
  const { lastIssue, palette } = await getLatest();

  for (const type of PAGE_TYPES) {
    preload(pageImageUrl(palette, type), {
      as: "image",
      fetchPriority: "high"
    });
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
    <Newspaper
      issue={issue}
      schema={schema}
      lastIssue={lastIssue}
      palette={palette}
      telemetry={telemetry}
    />
  );
}