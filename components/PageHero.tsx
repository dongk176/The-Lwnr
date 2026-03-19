type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
};

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="page-hero-media">
        <img alt={title} src={image} loading="eager" fetchPriority="high" decoding="async" />
        <div className="hero-scrim" />
      </div>

      <div className="page-hero-content">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
