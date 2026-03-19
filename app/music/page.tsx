import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import MusicReleaseFilter from "@/components/MusicReleaseFilter";
import { getReleaseItemsContent } from "@/lib/content";

export const revalidate = 600;

export default async function MusicPage() {
  const releases = await getReleaseItemsContent();

  return (
    <main className="site-shell page-no-hero-shell music-page-shell">
      <div aria-hidden="true" className="grain-overlay" />
      <SiteHeader />

      <section className="page-section music-page-section">
        <MusicReleaseFilter releases={releases} />
      </section>

      <SiteFooter />
    </main>
  );
}
