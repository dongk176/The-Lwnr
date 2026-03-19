"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type HomeListenDialogProps = {
  spotifyHref: string;
  appleMusicHref: string;
  spotifyIconSrc: string;
  appleMusicIconSrc: string;
};

export default function HomeListenDialog({
  spotifyHref,
  appleMusicHref,
  spotifyIconSrc,
  appleMusicIconSrc,
}: HomeListenDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  return (
    <>
      <button type="button" className="button-primary" onClick={() => setIsOpen(true)}>
        LISTEN NOW
      </button>

      {isOpen ? (
        <>
          <button
            type="button"
            className="listen-dialog-backdrop"
            aria-label="Close streaming platform dialog"
            onClick={() => setIsOpen(false)}
          />
          <div
            className="listen-dialog-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Choose streaming platform"
          >
            <p className="listen-dialog-title">CHOOSE PLATFORM</p>
            <div className="listen-dialog-actions">
              <a
                className="button-primary listen-platform-link"
                href={spotifyHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
              >
                <Image
                  className="listen-platform-icon"
                  src={spotifyIconSrc}
                  alt=""
                  width={22}
                  height={22}
                  aria-hidden="true"
                />
                <span>SPOTIFY</span>
              </a>
              <a
                className="button-secondary listen-platform-link"
                href={appleMusicHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
              >
                <Image
                  className="listen-platform-icon"
                  src={appleMusicIconSrc}
                  alt=""
                  width={22}
                  height={22}
                  aria-hidden="true"
                />
                <span>APPLE MUSIC</span>
              </a>
            </div>
            <button type="button" className="listen-dialog-close" onClick={() => setIsOpen(false)}>
              CLOSE
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}
