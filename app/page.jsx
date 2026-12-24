import { preload } from "react-dom";
import { getIssue, getSchema, getLatest, validatePage } from "@/lib/data";
import {
  PAGE_TYPES,
  PALETTES,
  TRANSPARENT_EMBED_SOURCES,
  getEmbedSource,
  pageImageUrl
} from "@/lib";
import Newspaper from "@/components/newspaper/Newspaper";

const firstValue = (value) => Array.isArray(value) ? value[0] : value;

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const telemetry = process.env.TELEMETRY?.trim().toLowerCase() !== "false";
  const { lastIssue, palette: latestPalette } = await getLatest();
  const requestedPalette = firstValue(params.palette)?.toUpperCase();
  const palette = PALETTES.includes(requestedPalette) ? requestedPalette : latestPalette;
  const source = getEmbedSource(firstValue(params.embed));
  const transparent = TRANSPARENT_EMBED_SOURCES.includes(source);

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
    <>
      {transparent && <style>{"html body { background: transparent; }"}</style>}
      <Newspaper
        issue={issue}
        schema={schema}
        lastIssue={lastIssue}
        palette={palette}
        telemetry={telemetry}
      />
    </>
  );
}