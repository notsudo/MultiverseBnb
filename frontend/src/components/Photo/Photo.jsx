import { useEffect, useState } from "react";

const WIDTHS = [400, 800, 1200];

// wsrv.nl is a free image CDN: it resizes, converts to WebP and caches.
export const resized = (url, width) =>
  `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&output=webp&q=75&we`;

// Hosts can block the CDN or delete the file, so step down one source at a time:
// resized, then the original, then our own artwork.
const Photo = ({ src, alt, sizes = "100vw", eager = false, className }) => {
  const isRemote = /^https?:\/\//.test(src || "");
  const [step, setStep] = useState(0);
  useEffect(() => setStep(0), [src]);

  const sources = isRemote ? ["resized", "original"] : src?.startsWith("/") ? ["original"] : [];
  const source = sources[step];

  return (
    <img
      className={className}
      alt={alt}
      sizes={source === "resized" ? sizes : undefined}
      srcSet={
        source === "resized"
          ? WIDTHS.map((w) => `${resized(src, w)} ${w}w`).join(", ")
          : undefined
      }
      src={
        source === "resized"
          ? resized(src, 800)
          : source === "original"
          ? src
          : "/lost-in-the-multiverse.svg"
      }
      loading={eager ? "eager" : "lazy"}
      fetchpriority={eager ? "high" : undefined}
      decoding="async"
      onError={() => source && setStep(step + 1)}
    />
  );
};

export default Photo;
