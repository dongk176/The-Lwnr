"use client";

import { useEffect, useMemo, useState } from "react";

type VideoReleaseMediaProps = {
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
  badgeLabel?: string;
};

function getYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.replace("/", "").trim();
      return id || null;
    }

    if (host.includes("youtube.com")) {
      if (parsed.pathname === "/watch") {
        const id = parsed.searchParams.get("v")?.trim();
        return id || null;
      }

      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.replace("/shorts/", "").split("/")[0]?.trim();
        return id || null;
      }

      if (parsed.pathname.startsWith("/embed/")) {
        const id = parsed.pathname.replace("/embed/", "").split("/")[0]?.trim();
        return id || null;
      }

      if (parsed.pathname.startsWith("/live/")) {
        const id = parsed.pathname.replace("/live/", "").split("/")[0]?.trim();
        return id || null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function getYouTubeEmbedUrl(url: string): string | null {
  const id = getYouTubeId(url);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

function getYouTubeThumbnailCandidates(url: string): string[] {
  const id = getYouTubeId(url);
  if (!id) return [];

  return [
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi_webp/${id}/sddefault.webp`,
    `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`,
  ];
}

function buildAutoplayEmbedUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("autoplay", "1");
    parsed.searchParams.set("rel", "0");
    parsed.searchParams.set("modestbranding", "1");
    parsed.searchParams.set("playsinline", "1");
    return parsed.toString();
  } catch {
    return url;
  }
}

export default function VideoReleaseMedia({
  title,
  videoUrl,
  thumbnailUrl = "",
  badgeLabel = "",
}: VideoReleaseMediaProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);

  const embedUrl = useMemo(() => getYouTubeEmbedUrl(videoUrl), [videoUrl]);
  const playableEmbedUrl = useMemo(
    () => (embedUrl ? buildAutoplayEmbedUrl(embedUrl) : null),
    [embedUrl],
  );

  const thumbnails = useMemo(
    () =>
      Array.from(
        new Set([thumbnailUrl, ...getYouTubeThumbnailCandidates(videoUrl)].filter(Boolean) as string[]),
      ),
    [thumbnailUrl, videoUrl],
  );
  const currentThumbnail = thumbnails[thumbnailIndex] ?? null;

  useEffect(() => {
    setThumbnailIndex(0);
    setIsPlaying(false);
  }, [videoUrl, thumbnails.join("|")]);

  const moveToNextThumbnail = () => {
    setThumbnailIndex((prev) => (prev < thumbnails.length - 1 ? prev + 1 : thumbnails.length));
  };

  if (!isPlaying) {
    return (
      <button
        type="button"
        className="detail-card-video-trigger"
        onClick={() => setIsPlaying(true)}
        aria-label={`${title} play`}
      >
        {currentThumbnail ? (
          <img
            src={currentThumbnail}
            alt={title}
            className="detail-card-image"
            loading="lazy"
            decoding="async"
            onError={moveToNextThumbnail}
            onLoad={(event) => {
              const width = event.currentTarget.naturalWidth;
              const height = event.currentTarget.naturalHeight;
              const isLikelyPlaceholder = width <= 120 && height <= 90;
              const isLowResMaxres = currentThumbnail.includes("maxresdefault") && width <= 320;
              if (isLikelyPlaceholder || isLowResMaxres) {
                moveToNextThumbnail();
              }
            }}
          />
        ) : (
          <div className="detail-card-video-fallback">VIDEO</div>
        )}
        <span className="detail-card-video-overlay" />
        {badgeLabel ? <span className="detail-card-media-badge">{badgeLabel}</span> : null}
        <span className="detail-card-video-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="detail-card-video-play-icon">
            <path d="M5 3L19 12L5 21V3Z" />
          </svg>
        </span>
      </button>
    );
  }

  if (!playableEmbedUrl) {
    return (
      <a
        className="detail-card-image-link"
        href={videoUrl || undefined}
        target={videoUrl ? "_blank" : undefined}
        rel={videoUrl ? "noreferrer noopener" : undefined}
      >
        <div className="detail-card-video-fallback">OPEN VIDEO</div>
      </a>
    );
  }

  return (
    <iframe
      className="detail-card-video-frame"
      src={playableEmbedUrl}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
}
