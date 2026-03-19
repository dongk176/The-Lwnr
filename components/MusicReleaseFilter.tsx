"use client";

import { useMemo, useState } from "react";

import VideoReleaseMedia from "@/components/VideoReleaseMedia";

type MusicFilterKey = "ALL" | "MUSIC" | "VIDEO";

type ReleaseItem = {
  id?: string | number;
  contentType: string;
  title: string;
  releaseType?: string | null;
  releaseYear?: string | number | null;
  streamingUrl?: string | null;
  thumbnail?: string;
};

type MusicReleaseFilterProps = {
  releases: ReleaseItem[];
};

const FILTERS: Array<{ key: MusicFilterKey; label: string }> = [
  { key: "ALL", label: "ALL" },
  { key: "MUSIC", label: "MUSIC" },
  { key: "VIDEO", label: "VIDEO" },
];

export default function MusicReleaseFilter({ releases }: MusicReleaseFilterProps) {
  const [filter, setFilter] = useState<MusicFilterKey>("ALL");

  const filteredReleases = useMemo(() => {
    if (filter === "ALL") return releases;
    return releases.filter((release) => release.contentType === filter);
  }, [filter, releases]);

  return (
    <>
      <div className="music-filter-row" role="tablist" aria-label="Release type filter">
        {FILTERS.map((item) => {
          const isActive = filter === item.key;

          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-pressed={isActive}
              className={`music-filter-button${isActive ? " is-active" : ""}`}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="detail-grid">
        {filteredReleases.map((release) => {
          const musicMetaLabel = [release.releaseType || "MUSIC", release.releaseYear]
            .filter(Boolean)
            .join(" / ");
          const metaLabel =
            release.contentType === "VIDEO"
              ? "VIDEO"
              : release.contentType === "OTHER"
                ? "OTHER"
                : musicMetaLabel;
          const showOverlayMeta = release.contentType === "VIDEO" || Boolean(release.thumbnail);

          return (
            <article
              key={release.id ?? `${release.title}-${release.releaseType}-${release.releaseYear}`}
              className="detail-card"
            >
              {release.contentType === "VIDEO" ? (
                <VideoReleaseMedia
                  title={release.title}
                  videoUrl={release.streamingUrl || ""}
                  thumbnailUrl={release.thumbnail}
                  badgeLabel={metaLabel}
                />
              ) : release.thumbnail ? (
                <a
                  className="detail-card-image-link detail-card-media-link"
                  href={release.streamingUrl || undefined}
                  target={release.streamingUrl ? "_blank" : undefined}
                  rel={release.streamingUrl ? "noreferrer noopener" : undefined}
                >
                  <img
                    className="detail-card-image"
                    src={release.thumbnail}
                    alt={`${release.title} thumbnail`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="detail-card-media-badge">{metaLabel}</span>
                </a>
              ) : null}
              {!showOverlayMeta ? <p className="eyebrow">{metaLabel}</p> : null}
              <h2>{release.title}</h2>
              <a
                className="text-link"
                href={release.streamingUrl || undefined}
                target={release.streamingUrl ? "_blank" : undefined}
                rel={release.streamingUrl ? "noreferrer noopener" : undefined}
              >
                {release.contentType === "VIDEO"
                  ? "WATCH VIDEO"
                  : release.contentType === "OTHER"
                    ? "OPEN LINK"
                    : "OPEN STREAM"}
              </a>
            </article>
          );
        })}
      </div>
    </>
  );
}
