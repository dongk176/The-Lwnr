"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navItems, socials } from "@/app/site-data";

export default function SiteHeader() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 961px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEsc);
    }

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <header className="site-header">
      <div className="header-desktop">
        <nav aria-label="Main navigation" className="main-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={isActive ? "is-active" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="social-links" aria-label="Social links">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              title={social.label}
            >
              <Image src={social.iconSrc} alt="" width={36} height={36} aria-hidden="true" />
              <span className="sr-only">{social.label}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="header-mobile">
        <Link href="/" className="mobile-logo-link" aria-label="THE LWNR home">
          <Image
            src="/logo/moblie%20logo.png"
            alt="THE LWNR"
            width={280}
            height={100}
            className="mobile-logo"
            priority
          />
        </Link>
        <button
          type="button"
          className={`mobile-menu-button ${isMobileMenuOpen ? "is-open" : ""}`}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-bottom-sheet"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
        >
          <span className="mobile-menu-lines" aria-hidden="true">
            <span>ㅡ</span>
            <span>ㅡ</span>
            <span>ㅡ</span>
          </span>
        </button>
      </div>

      <button
        type="button"
        aria-label="Close menu"
        className={`mobile-menu-backdrop ${isMobileMenuOpen ? "is-open" : ""}`}
        onClick={closeMobileMenu}
      />

      <div
        id="mobile-bottom-sheet"
        className={`mobile-bottom-sheet ${isMobileMenuOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="mobile-bottom-sheet-handle" />
        <nav aria-label="Mobile navigation" className="mobile-sheet-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={isActive ? "is-active" : undefined}
                onClick={closeMobileMenu}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mobile-sheet-socials" aria-label="Mobile social links">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              title={social.label}
              onClick={closeMobileMenu}
            >
              <Image src={social.iconSrc} alt="" width={36} height={36} aria-hidden="true" />
              <span className="sr-only">{social.label}</span>
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
