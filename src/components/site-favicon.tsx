import { useEffect, useRef, useState } from "react";
import { faviconProxyUrl } from "@/lib/image-proxy";
import { siteHost, siteInitial } from "@/lib/site-url";
import { cn } from "@/lib/utils";

type FaviconStage = "primary" | "fallback" | "failed";

export function SiteFavicon({
  name,
  url,
  className,
  imageClassName,
  initialClassName,
  fetchFavicon = true,
  eager = false,
}: {
  name: string;
  url: string;
  className?: string;
  imageClassName?: string;
  initialClassName?: string;
  fetchFavicon?: boolean;
  eager?: boolean;
}) {
  const host = siteHost(url);
  const [stage, setStage] = useState<FaviconStage>("primary");
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setStage("primary");
  }, [host]);

  const handleError = () => {
    setStage((current) => (current === "primary" ? "fallback" : "failed"));
  };

  useEffect(() => {
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) handleError();
  });

  const showImage = fetchFavicon && Boolean(host) && stage !== "failed";

  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-white",
        className,
      )}
    >
      {showImage ? (
        <img
          key={`${host}:${stage}`}
          ref={imageRef}
          src={faviconProxyUrl(host, stage === "fallback")}
          alt=""
          width={24}
          height={24}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className={cn("image-fade-in object-contain", imageClassName)}
          onError={handleError}
        />
      ) : (
        <span
          className={cn("font-display font-semibold leading-none", initialClassName)}
          aria-hidden="true"
        >
          {siteInitial(name)}
        </span>
      )}
    </span>
  );
}
