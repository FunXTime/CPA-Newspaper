import { getIssue, getSchema, getLastIssue } from "@/lib/data";
import { validatePage } from "@/lib/data/validation";
import Newspaper from "@/components/Newspaper";
import EmbedCompatibility from "@/components/EmbedCompatibility";

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const lastIssue = await getLastIssue();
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
      <Newspaper issue={issue} schema={schema} lastIssue={lastIssue} />
      <EmbedCompatibility />
    </>
  );
}