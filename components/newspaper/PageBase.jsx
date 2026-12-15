import Image from "next/image";
import { getBleed, getPageSize, pageImageUrl } from "@/lib";

// The page image is not rotated here: the whole newspaper is rotated by its
// parent. `baseAngle` is only used to size the edge bleed that hides the gaps
// a rotation would otherwise expose.
export default function PageBase({ meta, palette, pageTypes, type, alt, baseAngle }) {
  const size = getPageSize(meta, type);
  const src = pageImageUrl(palette, type);
  const bleed = `${getBleed(baseAngle, size)}cqw`;

  return (
    <>
      {pageTypes.filter((other) => other !== type).map((other) => {
        const preload = getPageSize(meta, other);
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
        <div
          aria-hidden
          className="absolute"
          style={{
            inset: `calc(${bleed} * -1)`,
            borderStyle: "solid",
            borderColor: "transparent",
            borderWidth: bleed,
            borderImageSource: `url(${src})`,
            borderImageSlice: 1,
            borderImageRepeat: "stretch"
          }}
        />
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
