import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Film, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MediaItem {
  kind: "image" | "video";
  src: string;
}

function toItems(images: string[], videos: string[]): MediaItem[] {
  return [
    ...(images ?? []).map((src) => ({ kind: "image" as const, src })),
    ...(videos ?? []).map((src) => ({ kind: "video" as const, src })),
  ];
}

function MediaPlaceholder({ className }: { className?: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-white/5">
      <ImageIcon className={cn("text-white/30", className)} />
    </div>
  );
}

/**
 * Hero gallery: cycles through an event's images and videos with side
 * arrows, a counter badge and a thumbnail strip. `overlay` is rendered
 * above the media (pointer-events none) so it never blocks the controls.
 */
export function MediaGallery({
  images,
  videos = [],
  alt = "",
  overlay,
  aspect = "aspect-[21/9]",
  className,
}: {
  images: string[];
  videos?: string[];
  alt?: string;
  overlay?: ReactNode;
  aspect?: string;
  className?: string;
}) {
  const items = toItems(images, videos);
  const [index, setIndex] = useState(0);
  const current = items[Math.min(index, Math.max(items.length - 1, 0))];

  return (
    <div className={cn("relative w-full overflow-hidden", aspect, className)}>
      {items.length === 0 ? (
        <MediaPlaceholder className="h-16 w-16 sm:h-24 sm:w-24" />
      ) : current.kind === "video" ? (
        <video
          key={current.src}
          src={current.src}
          controls
          className="h-full w-full bg-black object-cover"
        />
      ) : (
        <img
          key={current.src}
          src={current.src}
          alt={alt}
          className="h-full w-full object-cover"
        />
      )}

      {overlay && (
        <div className="pointer-events-none absolute inset-0 z-10">{overlay}</div>
      )}

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setIndex((i) => Math.max(i - 1, 0))}
            disabled={index <= 0}
            aria-label="Previous media"
            className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => Math.min(i + 1, items.length - 1))}
            disabled={index >= items.length - 1}
            aria-label="Next media"
            className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute right-3 top-3 z-20 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {index + 1}/{items.length}
          </div>
        </>
      )}

      {items.length > 1 && (
        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {items.map((item, i) => (
            <button
              key={`${item.kind}-${item.src}`}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Go to media ${i + 1}`}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full transition",
                i === index
                  ? "bg-white text-black"
                  : "bg-black/60 text-white hover:bg-black/80"
              )}
            >
              {item.kind === "video" ? (
                <Film className="h-3.5 w-3.5" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Compact image switcher for cards: cycles through images with small side
 * arrows and a counter. Click events are swallowed so wrapping links still
 * navigate.
 */
export function CardMediaSwitcher({
  images,
  alt = "",
  placeholder,
  className,
}: {
  images: string[];
  alt?: string;
  placeholder?: ReactNode;
  className?: string;
}) {
  const count = images.length;
  const [index, setIndex] = useState(0);
  const current = count === 0 ? null : images[Math.min(index, count - 1)];

  const step = (dir: 1 | -1) => {
    if (count === 0) return;
    setIndex((i) => (i + dir + count) % count);
  };

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {current ? (
        <img
          src={current}
          alt={alt}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        placeholder ?? <MediaPlaceholder />
      )}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              stop(e);
              step(-1);
            }}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              stop(e);
              step(1);
            }}
            aria-label="Next image"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
            {index + 1}/{count}
          </div>
        </>
      )}
    </div>
  );
}