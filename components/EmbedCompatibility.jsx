"use client";

import { useSearchParams } from "next/navigation";

export default function EmbedCompatibility() {
  const searchParams = useSearchParams();
  const isEmbedded = searchParams.has("embed");

  return (
    <>
    {isEmbedded && (
      <div>okay we get it</div>
    )}
    </>
  );
}
