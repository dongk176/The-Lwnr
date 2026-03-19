import PageHero from "@/components/PageHero";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getMerchItemsContent, getPageHeroContent } from "@/lib/content";

export const revalidate = 600;

export default async function StorePage() {
  const [hero, merchItems] = await Promise.all([
    getPageHeroContent("store"),
    getMerchItemsContent(),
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
          {merchItems.map((item) => (
            <article key={`${item.name}-${item.price}`} className="detail-card">
              {item.image ? (
                <a
                  className="detail-card-image-link"
                  href={item.link || undefined}
                  target={item.link ? "_blank" : undefined}
                  rel={item.link ? "noreferrer noopener" : undefined}
                >
                  <img
                    className="detail-card-image"
                    src={item.image}
                    alt={`${item.name} image`}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              ) : null}
              <p className="eyebrow">{item.price}</p>
              <h2>{item.name}</h2>
              <p>{item.body}</p>
              <a
                className="button-primary compact-button"
                href={item.link || undefined}
                target={item.link ? "_blank" : undefined}
                rel={item.link ? "noreferrer noopener" : undefined}
              >
                BUY NOW
              </a>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
