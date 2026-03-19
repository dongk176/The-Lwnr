import ContactSection from "@/components/ContactSection";
import HomeListenDialog from "@/components/HomeListenDialog";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { socials } from "@/app/site-data";
import { getHomeContent, getTourDatesContent } from "@/lib/content";

export const revalidate = 600;

export default async function HomePage() {
  const [homeContent, tourDates] = await Promise.all([
    getHomeContent(),
    getTourDatesContent(),
  ]);
  const spotifyHref =
    socials.find((social) => social.label === "Spotify")?.href ||
    "https://open.spotify.com/artist/0yNNkhJwkQQuJnAx96tVuk?si=RHOOy96rQ6-dUCLUfzIh_w";
  const spotifyIconSrc =
    socials.find((social) => social.label === "Spotify")?.iconSrc ||
    "/sns%20icons/spotify.png";
  const appleMusicHref =
    socials.find((social) => social.label === "Apple Music")?.href ||
    "https://music.apple.com/kr/artist/the-lwnr/1673631739";
  const appleMusicIconSrc =
    socials.find((social) => social.label === "Apple Music")?.iconSrc ||
    "/sns%20icons/apple%20music.png";

  return (
    <main className="site-shell">
      <div aria-hidden="true" className="grain-overlay" />
      <SiteHeader />

      <section className="hero-section">
        <div className="hero-media">
          <img
            alt="THE LWNR performing live under harsh stage lights"
            src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1600&q=80"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="hero-scrim" />
        </div>

        <div className="hero-content">
          <h1 className="hero-title">
            {homeContent.heroTitleLine1}
            <br />
            {homeContent.heroTitleLine2}
          </h1>
          <p className="hero-copy">{homeContent.heroCopy}</p>
          <div className="hero-actions">
            <HomeListenDialog
              spotifyHref={spotifyHref}
              appleMusicHref={appleMusicHref}
              spotifyIconSrc={spotifyIconSrc}
              appleMusicIconSrc={appleMusicIconSrc}
            />
            <a className="button-secondary" href="/tour">
              SEE DATES
            </a>
          </div>
        </div>

        <div className="scroll-indicator">SCROLL DOWN [ ↓ ]</div>
      </section>

      <section className="about-section">
        <div className="about-kicker">{homeContent.aboutKicker}</div>
        <div className="about-grid">
          <img className="about-logo" alt="THE LWNR logo" src={homeContent.aboutLogoSrc} loading="lazy" decoding="async" />
          <div className="about-copy">
            <p>{homeContent.aboutBody1}</p>
            <p>{homeContent.aboutBody2}</p>
            <p>{homeContent.aboutBody3}</p>
            <a className="text-link" href="/about">
              READ FULL PROFILE
            </a>
          </div>
        </div>
      </section>

      <section className="news-section">
        <div className="section-pad">
          <h2 className="section-title light">{homeContent.newsSectionTitle}</h2>
          <div className="news-grid">
            {tourDates.slice(0, 3).map((show) => (
              show.link ? (
                <a
                  key={`${show.city}-${show.date}`}
                  className="news-card"
                  href={show.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{show.date}</span>
                  <h3>{show.city}</h3>
                  <p>{show.venue}</p>
                </a>
              ) : (
                <article key={`${show.city}-${show.date}`} className="news-card">
                  <span>{show.date}</span>
                  <h3>{show.city}</h3>
                  <p>{show.venue}</p>
                </article>
              )
            ))}
          </div>
          <a className="text-link dark-link" href="/tour">
            VIEW ALL DATES
          </a>
        </div>
      </section>

      <section className="split-section">
        <article className="split-panel music-panel">
          <img
            alt="Vinyl record in monochrome lighting"
            src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80"
            loading="lazy"
            decoding="async"
          />
          <div className="panel-overlay" />
          <div className="panel-content">
            <p className="eyebrow">NEW MUSIC</p>
            <h2>
              NEW
              <br />
              RECORDS
            </h2>
            <a className="button-primary" href="/music">
              STREAM NOW
            </a>
          </div>
        </article>

        <article className="split-panel store-panel">
          <img
            alt="Band merchandise hanging under stark light"
            src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80"
            loading="lazy"
            decoding="async"
          />
          <div className="panel-overlay" />
          <div className="panel-content">
            <p className="eyebrow">LIMITED DROP</p>
            <h2>
              WEAR
              <br />
              THE VOID
            </h2>
            <a className="button-primary" href="/store">
              SHOP MERCH
            </a>
          </div>
        </article>
      </section>

      <ContactSection
        id="contact"
        idPrefix="home-contact"
        description="For bookings, collaborations, and project inquiries, send us the details and timeline."
      />
      <SiteFooter />
    </main>
  );
}
