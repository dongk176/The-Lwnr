import {
  aboutDetailCards,
  contactInfo,
  homeContentDefaults,
  merchItems,
  newsItems,
  pageHeroDefaults,
  releases,
  tourDates,
  type PageHeroKey,
} from "@/app/site-data";
import { contactContentKeys, cmsKeys, homeContentKeys } from "@/lib/cms-keys";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { resolveAssetUrl } from "@/lib/storage";

type BlockMap = Record<string, string>;

function getYouTubeVideoId(url: string): string {
  if (!url) return "";

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();

    if (host.includes("youtu.be")) {
      return parsed.pathname.replace("/", "").split("/")[0] || "";
    }

    if (host.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return v;

      const segments = parsed.pathname.split("/").filter(Boolean);
      if (segments[0] === "embed" || segments[0] === "shorts") {
        return segments[1] || "";
      }
    }
  } catch {
    return "";
  }

  return "";
}

function withReleaseThumbnailFallback<T extends {
  contentType?: string;
  streamingUrl?: string;
  thumbnail?: string;
}>(items: T[]): T[] {
  return items.map((item) => {
    if (item.thumbnail) return item;
    if (item.contentType !== "VIDEO") return item;

    const videoId = getYouTubeVideoId(item.streamingUrl || "");
    if (!videoId) return item;

    return {
      ...item,
      thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    };
  });
}

async function getBlockMap(keys: readonly string[]): Promise<BlockMap> {
  if (!isDatabaseConfigured()) return {};

  try {
    const rows = await prisma.contentBlock.findMany({
      where: { key: { in: [...keys] } },
    });

    return rows.reduce<BlockMap>((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
  } catch {
    return {};
  }
}

export async function getHomeContent() {
  const blocks = await getBlockMap(homeContentKeys);
  const rawAboutLogo = blocks[cmsKeys.homeAboutLogoSrc] || homeContentDefaults.aboutLogoSrc;
  const resolvedAboutLogo = (await resolveAssetUrl(rawAboutLogo)) || rawAboutLogo;

  return {
    heroTitleLine1: blocks[cmsKeys.homeHeroTitleLine1] || homeContentDefaults.heroTitleLine1,
    heroTitleLine2: blocks[cmsKeys.homeHeroTitleLine2] || homeContentDefaults.heroTitleLine2,
    heroCopy: blocks[cmsKeys.homeHeroCopy] || homeContentDefaults.heroCopy,
    aboutKicker: blocks[cmsKeys.homeAboutKicker] || homeContentDefaults.aboutKicker,
    aboutLogoSrc: resolvedAboutLogo,
    aboutBody1: blocks[cmsKeys.homeAboutBody1] || homeContentDefaults.aboutBody1,
    aboutBody2: blocks[cmsKeys.homeAboutBody2] || homeContentDefaults.aboutBody2,
    aboutBody3: blocks[cmsKeys.homeAboutBody3] || homeContentDefaults.aboutBody3,
    newsSectionTitle: blocks[cmsKeys.homeNewsSectionTitle] || homeContentDefaults.newsSectionTitle,
  };
}

export async function getContactInfoContent() {
  const blocks = await getBlockMap(contactContentKeys);

  return {
    inquiryLine: blocks[cmsKeys.contactInquiryLine] || contactInfo.inquiryLine,
    email: blocks[cmsKeys.contactEmail] || contactInfo.email,
    instagramHandle: blocks[cmsKeys.contactInstagramHandle] || contactInfo.instagramHandle,
    instagramHref: blocks[cmsKeys.contactInstagramHref] || contactInfo.instagramHref,
  };
}

export async function getPageHeroContent(pageKey: PageHeroKey) {
  const fallback = pageHeroDefaults[pageKey];
  if (!isDatabaseConfigured()) return fallback;

  try {
    const row = await prisma.pageHeroContent.findUnique({
      where: { pageKey },
    });

    if (!row) return fallback;

    const resolvedImage = (await resolveAssetUrl(row.image)) || fallback.image;

    return {
      eyebrow: row.eyebrow,
      title: row.title,
      description: row.description,
      image: resolvedImage,
    };
  } catch {
    return fallback;
  }
}

export async function getAboutDetailCards() {
  if (!isDatabaseConfigured()) return [...aboutDetailCards];

  try {
    const rows = await prisma.aboutDetailCard.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) return [...aboutDetailCards];

    return rows.map((row) => ({
      id: row.id,
      eyebrow: row.eyebrow,
      title: row.title,
      body: row.body,
    }));
  } catch {
    return [...aboutDetailCards];
  }
}

export async function getNewsItemsContent() {
  if (!isDatabaseConfigured()) return [...newsItems];

  try {
    const rows = await prisma.newsItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    if (rows.length === 0) return [...newsItems];

    return rows.map((row) => ({
      id: row.id,
      date: row.dateLabel,
      title: row.title,
      body: row.body,
    }));
  } catch {
    return [...newsItems];
  }
}

export async function getTourDatesContent() {
  if (!isDatabaseConfigured()) return [...tourDates];

  try {
    const rows = await prisma.tourDate.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) return [...tourDates];

    return rows.map((row) => ({
      id: row.id,
      city: row.city,
      venue: row.venue,
      date: row.dateLabel,
      status: row.status,
      link: row.link,
    }));
  } catch {
    return [...tourDates];
  }
}

export async function getReleaseItemsContent() {
  if (!isDatabaseConfigured()) return withReleaseThumbnailFallback([...releases]);

  try {
    const rows = await prisma.releaseItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) return withReleaseThumbnailFallback([...releases]);

    return Promise.all(
      rows.map(async (row) => {
        const resolvedThumbnail = (await resolveAssetUrl(row.thumbnail)) || row.thumbnail;
        const videoId =
          row.contentType === "VIDEO" && !resolvedThumbnail
            ? getYouTubeVideoId(row.streamingUrl)
            : "";

        return {
          id: row.id,
          contentType: row.contentType,
          title: row.title,
          releaseType: row.releaseType,
          releaseYear: row.releaseYear,
          streamingUrl: row.streamingUrl,
          thumbnail:
            resolvedThumbnail || (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : ""),
        };
      }),
    );
  } catch {
    return withReleaseThumbnailFallback([...releases]);
  }
}

export async function getMerchItemsContent() {
  if (!isDatabaseConfigured()) return [...merchItems];

  try {
    const rows = await prisma.merchItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) return [...merchItems];

    return Promise.all(
      rows.map(async (row) => ({
        id: row.id,
        name: row.name,
        price: row.price,
        body: row.body,
        link: row.link,
        image: (await resolveAssetUrl(row.image)) || row.image,
      })),
    );
  } catch {
    return [...merchItems];
  }
}
