"use client";

import Image from "next/image";
import { useState } from "react";
import { youtubeVideoId } from "@/lib/youtube";
import type { MediaAsset } from "@/lib/project-schema";

function mediaLabel(media: MediaAsset, index: number) {
  return (
    media.caption ||
    (media.kind === "image"
      ? media.alt
      : media.kind === "video"
        ? media.title
        : `Clip ${index + 1}`)
  );
}

export function ClipPlayer({
  id,
  title,
  poster,
}: {
  id: string;
  title: string;
  poster?: string;
}) {
  const [playing, setPlaying] = useState(false);
  if (playing)
    return (
      <iframe
        ref={(element) => element?.focus({ preventScroll: true })}
        className="project-film"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  return (
    <button
      type="button"
      className="film-preview"
      onClick={() => setPlaying(true)}
      aria-label={`Play ${title}`}
    >
      <Image
        src={poster ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        width={480}
        height={360}
        sizes="(max-width: 760px) 90vw, 560px"
        unoptimized={!poster || poster.startsWith("/portfolio-media/")}
      />
      <span className="film-play" aria-hidden="true">
        ▶
      </span>
    </button>
  );
}

export function WorkGallery({
  gallery,
  event = false,
}: {
  gallery: MediaAsset[];
  event?: boolean;
}) {
  if (!gallery.length) return null;
  const onlyClips = gallery.every((media) => media.kind !== "image");
  return (
    <section className="work-media" aria-labelledby="work-media-title">
      <h2 id="work-media-title">
        {onlyClips && event ? "Event films" : "Project gallery"}
      </h2>
      <div className="work-media-grid">
        {gallery.map((media, index) => {
          const label = mediaLabel(media, index);
          return (
            <figure
              key={`${media.kind === "youtube" ? media.url : media.src}-${index}`}
            >
              {media.kind === "image" ? (
                <a href={media.src} aria-label={`Open full image: ${label}`}>
                  <Image
                    src={media.src}
                    alt={media.alt}
                    width={media.width}
                    height={media.height}
                    unoptimized={media.src.startsWith("/portfolio-media/")}
                    sizes="(max-width: 700px) 92vw, 45vw"
                  />
                </a>
              ) : media.kind === "youtube" ? (
                <ClipPlayer id={youtubeVideoId(media.url)!} title={label} />
              ) : (
                <video
                  controls
                  playsInline
                  preload="none"
                  {...{ loading: "lazy" }}
                  poster={media.poster.src}
                  width={media.poster.width}
                  height={media.poster.height}
                  aria-label={media.title}
                  src={media.src}
                >
                  {media.captionsSrc && (
                    <track
                      kind="captions"
                      src={media.captionsSrc}
                      srcLang="en"
                      label="Captions"
                      default
                    />
                  )}
                </video>
              )}
              <figcaption>
                <span>{label}</span>
                {media.kind === "youtube" && (
                  <a href={media.url} aria-label={`Watch ${label} on YouTube`}>
                    YouTube
                  </a>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
