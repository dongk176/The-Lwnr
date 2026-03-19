import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getPageHeroContent, getTourDatesContent } from "@/lib/content";

export const revalidate = 600;

export default async function TourPage() {
  const [hero, tourDates] = await Promise.all([
    getPageHeroContent("tour"),
    getTourDatesContent(),
  ]);

  return (
    <main className="site-shell">
      <div aria-hidden="true" className="grain-overlay" />
      <SiteHeader />

      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.description}
        image={hero.image}
      />

      <section className="page-section">
        <div className="tour-list large-tour-list">
          {tourDates.map((show) => (
            show.link ? (
              <a
                key={`${show.city}-${show.date}`}
                className="tour-item tour-item-link"
                href={show.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div>
                  <h3>{show.city}</h3>
                  <p>{show.venue}</p>
                </div>
                <div className="tour-meta">
                  <span>{show.date}</span>
                  <strong>{show.status}</strong>
                </div>
              </a>
            ) : (
              <article key={`${show.city}-${show.date}`} className="tour-item">
                <div>
                  <h3>{show.city}</h3>
                  <p>{show.venue}</p>
                </div>
                <div className="tour-meta">
                  <span>{show.date}</span>
                  <strong>{show.status}</strong>
                </div>
              </article>
            )
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
