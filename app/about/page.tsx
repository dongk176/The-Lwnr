import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getAboutDetailCards, getPageHeroContent } from "@/lib/content";

export const revalidate = 600;

export default async function AboutPage() {
  const [hero, cards] = await Promise.all([
    getPageHeroContent("about"),
    getAboutDetailCards(),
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
        <div className="detail-grid">
          {cards.map((card, index) => (
            <article key={"id" in card ? card.id : `${card.title}-${index}`} className="detail-card">
              <p className="eyebrow">{card.eyebrow}</p>
              <h2>{card.title}</h2>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
