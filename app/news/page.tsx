import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getNewsItemsContent, getPageHeroContent } from "@/lib/content";

export const revalidate = 600;

export default async function NewsPage() {
  const [hero, newsItems] = await Promise.all([
    getPageHeroContent("news"),
    getNewsItemsContent(),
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
        <div className="listing-grid">
          {newsItems.map((item) => (
            <article key={`${item.date}-${item.title}`} className="listing-card">
              <span>{item.date}</span>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
