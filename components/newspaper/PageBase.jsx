import Image from "next/image";
import { getPageSize, pageImageUrl } from "@/lib";

export default function PageBase({ schema, palette, pageTypes, type, alt }) {
  const size = getPageSize(schema, type);
  const src = pageImageUrl(palette, type);

  return (
    <>
      {pageTypes.filter((other) => other !== type).map((other) => {
        const preload = getPageSize(schema, other);
        return (
          <Image
            key={`preloader-${other}`}
            src={pageImageUrl(palette, other)}
            alt=""
            width={preload.width}
            height={preload.height}
            priority
            unoptimized
            aria-hidden
            className="absolute h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
          />
        );
      })}

      <div className="pointer-events-none absolute inset-0 select-none">
        <Image
          src={src}
          alt={alt}
          width={size.width}
          height={size.height}
          priority
          unoptimized
          className="h-full w-full"
        />
      </div>
    </>
  );
}
