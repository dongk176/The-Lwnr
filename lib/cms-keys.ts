export const cmsKeys = {
  homeHeroTitleLine1: "home.hero.title.line1",
  homeHeroTitleLine2: "home.hero.title.line2",
  homeHeroCopy: "home.hero.copy",
  homeAboutKicker: "home.about.kicker",
  homeAboutLogoSrc: "home.about.logo.src",
  homeAboutBody1: "home.about.body.1",
  homeAboutBody2: "home.about.body.2",
  homeAboutBody3: "home.about.body.3",
  homeNewsSectionTitle: "home.news.section.title",
  contactInquiryLine: "contact.inquiry.line",
  contactEmail: "contact.email",
  contactInstagramHandle: "contact.instagram.handle",
  contactInstagramHref: "contact.instagram.href",
} as const;

export const homeContentKeys = [
  cmsKeys.homeHeroTitleLine1,
  cmsKeys.homeHeroTitleLine2,
  cmsKeys.homeHeroCopy,
  cmsKeys.homeAboutKicker,
  cmsKeys.homeAboutLogoSrc,
  cmsKeys.homeAboutBody1,
  cmsKeys.homeAboutBody2,
  cmsKeys.homeAboutBody3,
  cmsKeys.homeNewsSectionTitle,
] as const;

export const contactContentKeys = [
  cmsKeys.contactInquiryLine,
  cmsKeys.contactEmail,
  cmsKeys.contactInstagramHandle,
  cmsKeys.contactInstagramHref,
] as const;
