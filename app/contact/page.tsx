import ContactSection from "@/components/ContactSection";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const revalidate = 600;

export default async function ContactPage() {
  return (
    <main className="site-shell page-no-hero-shell">
      <div aria-hidden="true" className="grain-overlay" />
      <SiteHeader />

      <ContactSection
        idPrefix="contact-page"
        description="Use the form below for bookings, collaborations, and project inquiries."
      />

      <SiteFooter />
    </main>
  );
}
