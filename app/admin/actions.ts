"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth";
import {
  aboutDetailCards,
  contactInfo,
  homeContentDefaults,
  merchItems,
  newsItems,
  pageHeroDefaults,
  releases,
  tourDates,
} from "@/app/site-data";
import { cmsKeys } from "@/lib/cms-keys";
import { uploadFileAsset } from "@/lib/storage";
import { prisma } from "@/lib/db";

const RELEASE_TYPE_OPTIONS = ["Full Album", "E.P", "Single"] as const;
const RELEASE_CONTENT_TYPE_OPTIONS = ["MUSIC", "VIDEO", "OTHER"] as const;

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getReleaseTypeField(formData: FormData, key: string): string {
  const value = getStringField(formData, key);
  if (RELEASE_TYPE_OPTIONS.includes(value as (typeof RELEASE_TYPE_OPTIONS)[number])) {
    return value;
  }
  return "";
}

function getReleaseContentTypeField(formData: FormData, key: string): string {
  const value = getStringField(formData, key).toUpperCase();
  if (RELEASE_CONTENT_TYPE_OPTIONS.includes(value as (typeof RELEASE_CONTENT_TYPE_OPTIONS)[number])) {
    return value;
  }
  return "";
}

function isYouTubeUrl(url: string): boolean {
  return /(?:youtube\.com|youtu\.be)/i.test(url);
}

function getSortOrder(formData: FormData, key = "sortOrder"): number {
  const raw = getStringField(formData, key);
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.floor(parsed));
}

function getYearField(formData: FormData, key: string): number {
  const raw = getStringField(formData, key);
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return NaN;
  const year = Math.floor(parsed);
  if (year < 1900 || year > 2100) return NaN;
  return year;
}

function getImageFile(formData: FormData, key: string): File | null {
  const value = formData.get(key);
  if (!(value instanceof File) || value.size <= 0) return null;
  if (!value.type.startsWith("image/")) {
    throw new Error("Only image files are allowed.");
  }
  if (value.size > 10 * 1024 * 1024) {
    throw new Error("Image size must be 10MB or less.");
  }
  return value;
}

async function requireAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(token)) {
    throw new Error("Admin authentication required.");
  }
}

async function upsertBlock(key: string, value: string) {
  await prisma.contentBlock.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

function revalidateAllContentPaths() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/news");
  revalidatePath("/music");
  revalidatePath("/tour");
  revalidatePath("/store");
  revalidatePath("/contact");
  revalidatePath("/admin");
}

export async function updateHomeContent(formData: FormData) {
  await requireAdminSession();
  const currentLogo = getStringField(formData, "homeAboutLogoCurrent");
  const logoFile = getImageFile(formData, "homeAboutLogoFile");
  const uploadedLogo = logoFile ? await uploadFileAsset({ file: logoFile, folder: "home" }) : "";
  const nextLogo = uploadedLogo || currentLogo;

  if (!nextLogo) {
    throw new Error("About logo image is required.");
  }

  await Promise.all([
    upsertBlock(cmsKeys.homeHeroTitleLine1, getStringField(formData, "homeHeroTitleLine1")),
    upsertBlock(cmsKeys.homeHeroTitleLine2, getStringField(formData, "homeHeroTitleLine2")),
    upsertBlock(cmsKeys.homeHeroCopy, getStringField(formData, "homeHeroCopy")),
    upsertBlock(cmsKeys.homeAboutKicker, getStringField(formData, "homeAboutKicker")),
    upsertBlock(cmsKeys.homeAboutLogoSrc, nextLogo),
    upsertBlock(cmsKeys.homeAboutBody1, getStringField(formData, "homeAboutBody1")),
    upsertBlock(cmsKeys.homeAboutBody2, getStringField(formData, "homeAboutBody2")),
    upsertBlock(cmsKeys.homeAboutBody3, getStringField(formData, "homeAboutBody3")),
    upsertBlock(cmsKeys.homeNewsSectionTitle, getStringField(formData, "homeNewsSectionTitle")),
  ]);

  revalidateAllContentPaths();
}

export async function updateContactInfo(formData: FormData) {
  await requireAdminSession();

  await Promise.all([
    upsertBlock(cmsKeys.contactInquiryLine, getStringField(formData, "contactInquiryLine")),
    upsertBlock(cmsKeys.contactEmail, getStringField(formData, "contactEmail")),
    upsertBlock(cmsKeys.contactInstagramHandle, getStringField(formData, "contactInstagramHandle")),
    upsertBlock(cmsKeys.contactInstagramHref, getStringField(formData, "contactInstagramHref")),
  ]);

  revalidateAllContentPaths();
}

export async function upsertPageHeroContent(formData: FormData) {
  await requireAdminSession();

  const pageKey = getStringField(formData, "pageKey");
  const eyebrow = getStringField(formData, "eyebrow");
  const title = getStringField(formData, "title");
  const description = getStringField(formData, "description");
  const currentImage = getStringField(formData, "currentImage");
  const imageFile = getImageFile(formData, "imageFile");
  const uploadedImage =
    imageFile && pageKey
      ? await uploadFileAsset({ file: imageFile, folder: `hero-${pageKey}` })
      : "";
  const image = uploadedImage || currentImage;

  if (!pageKey || !eyebrow || !title || !description || !image) {
    throw new Error("All hero fields are required.");
  }

  await prisma.pageHeroContent.upsert({
    where: { pageKey },
    update: { eyebrow, title, description, image },
    create: { pageKey, eyebrow, title, description, image },
  });

  revalidateAllContentPaths();
}

export async function createAboutDetailCard(formData: FormData) {
  await requireAdminSession();

  const eyebrow = getStringField(formData, "eyebrow");
  const title = getStringField(formData, "title");
  const body = getStringField(formData, "body");
  const sortOrder = getSortOrder(formData);

  if (!eyebrow || !title || !body) {
    throw new Error("All fields are required.");
  }

  await prisma.aboutDetailCard.create({
    data: { eyebrow, title, body, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function updateAboutDetailCard(formData: FormData) {
  await requireAdminSession();

  const id = getStringField(formData, "id");
  const eyebrow = getStringField(formData, "eyebrow");
  const title = getStringField(formData, "title");
  const body = getStringField(formData, "body");
  const sortOrder = getSortOrder(formData);

  if (!id || !eyebrow || !title || !body) {
    throw new Error("All fields are required.");
  }

  await prisma.aboutDetailCard.update({
    where: { id },
    data: { eyebrow, title, body, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function deleteAboutDetailCard(formData: FormData) {
  await requireAdminSession();
  const id = getStringField(formData, "id");
  if (!id) return;

  await prisma.aboutDetailCard.delete({ where: { id } });
  revalidateAllContentPaths();
}

export async function createNewsItem(formData: FormData) {
  await requireAdminSession();

  const dateLabel = getStringField(formData, "dateLabel");
  const title = getStringField(formData, "title");
  const body = getStringField(formData, "body");
  const sortOrder = getSortOrder(formData);

  if (!dateLabel || !title || !body) {
    throw new Error("All fields are required.");
  }

  await prisma.newsItem.create({
    data: { dateLabel, title, body, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function updateNewsItem(formData: FormData) {
  await requireAdminSession();

  const id = getStringField(formData, "id");
  const dateLabel = getStringField(formData, "dateLabel");
  const title = getStringField(formData, "title");
  const body = getStringField(formData, "body");
  const sortOrder = getSortOrder(formData);

  if (!id || !dateLabel || !title || !body) {
    throw new Error("All fields are required.");
  }

  await prisma.newsItem.update({
    where: { id },
    data: { dateLabel, title, body, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function deleteNewsItem(formData: FormData) {
  await requireAdminSession();
  const id = getStringField(formData, "id");
  if (!id) return;

  await prisma.newsItem.delete({ where: { id } });
  revalidateAllContentPaths();
}

export async function createTourDate(formData: FormData) {
  await requireAdminSession();

  const city = getStringField(formData, "city");
  const venue = getStringField(formData, "venue");
  const dateLabel = getStringField(formData, "dateLabel");
  const status = getStringField(formData, "status");
  const link = getStringField(formData, "link");
  const sortOrder = getSortOrder(formData);

  if (!city || !venue || !dateLabel || !status) {
    throw new Error("All fields are required.");
  }

  await prisma.tourDate.create({
    data: { city, venue, dateLabel, status, link, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function updateTourDate(formData: FormData) {
  await requireAdminSession();

  const id = getStringField(formData, "id");
  const city = getStringField(formData, "city");
  const venue = getStringField(formData, "venue");
  const dateLabel = getStringField(formData, "dateLabel");
  const status = getStringField(formData, "status");
  const link = getStringField(formData, "link");
  const sortOrder = getSortOrder(formData);

  if (!id || !city || !venue || !dateLabel || !status) {
    throw new Error("All fields are required.");
  }

  await prisma.tourDate.update({
    where: { id },
    data: { city, venue, dateLabel, status, link, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function deleteTourDate(formData: FormData) {
  await requireAdminSession();
  const id = getStringField(formData, "id");
  if (!id) return;

  await prisma.tourDate.delete({ where: { id } });
  revalidateAllContentPaths();
}

export async function createReleaseItem(formData: FormData) {
  await requireAdminSession();

  const contentType = getReleaseContentTypeField(formData, "contentType");
  const title = getStringField(formData, "title");
  const releaseType = getReleaseTypeField(formData, "releaseType");
  const releaseYear = getYearField(formData, "releaseYear");
  const musicStreamingUrl = getStringField(formData, "streamingUrl");
  const mediaUrl = getStringField(formData, "mediaUrl");
  const primaryUrl = contentType === "MUSIC" ? musicStreamingUrl : mediaUrl;
  const thumbnailFile = getImageFile(formData, "thumbnailFile");
  const thumbnail = thumbnailFile
    ? (await uploadFileAsset({ file: thumbnailFile, folder: "release-thumbnail" })) || ""
    : "";
  const sortOrder = getSortOrder(formData);

  if (!contentType || !title || !primaryUrl) {
    throw new Error("All fields are required.");
  }
  if (contentType === "MUSIC" && (!releaseType || !Number.isFinite(releaseYear))) {
    throw new Error("Music requires type and year.");
  }
  if (contentType === "VIDEO" && !isYouTubeUrl(primaryUrl)) {
    throw new Error("Video URL must be a YouTube link.");
  }

  await prisma.releaseItem.create({
    data: {
      contentType,
      title,
      releaseType: contentType === "MUSIC" ? releaseType : "Single",
      releaseYear: contentType === "MUSIC" ? releaseYear : new Date().getFullYear(),
      streamingUrl: primaryUrl,
      thumbnail,
      sortOrder,
    },
  });

  revalidateAllContentPaths();
}

export async function updateReleaseItem(formData: FormData) {
  await requireAdminSession();

  const id = getStringField(formData, "id");
  const contentType = getReleaseContentTypeField(formData, "contentType");
  const title = getStringField(formData, "title");
  const releaseType = getReleaseTypeField(formData, "releaseType");
  const releaseYear = getYearField(formData, "releaseYear");
  const musicStreamingUrl = getStringField(formData, "streamingUrl");
  const mediaUrl = getStringField(formData, "mediaUrl");
  const primaryUrl = contentType === "MUSIC" ? musicStreamingUrl : mediaUrl;
  const currentThumbnail = getStringField(formData, "currentThumbnail");
  const thumbnailFile = getImageFile(formData, "thumbnailFile");
  const uploadedThumbnail = thumbnailFile
    ? (await uploadFileAsset({ file: thumbnailFile, folder: "release-thumbnail" })) || ""
    : "";
  const thumbnail = uploadedThumbnail || currentThumbnail;
  const sortOrder = getSortOrder(formData);

  if (!id || !contentType || !title || !primaryUrl) {
    throw new Error("All fields are required.");
  }
  if (contentType === "MUSIC" && (!releaseType || !Number.isFinite(releaseYear))) {
    throw new Error("Music requires type and year.");
  }
  if (contentType === "VIDEO" && !isYouTubeUrl(primaryUrl)) {
    throw new Error("Video URL must be a YouTube link.");
  }

  await prisma.releaseItem.update({
    where: { id },
    data: {
      contentType,
      title,
      releaseType: contentType === "MUSIC" ? releaseType : "Single",
      releaseYear: contentType === "MUSIC" ? releaseYear : new Date().getFullYear(),
      streamingUrl: primaryUrl,
      thumbnail,
      sortOrder,
    },
  });

  revalidateAllContentPaths();
}

export async function deleteReleaseItem(formData: FormData) {
  await requireAdminSession();
  const id = getStringField(formData, "id");
  if (!id) return;

  await prisma.releaseItem.delete({ where: { id } });
  revalidateAllContentPaths();
}

export async function createMerchItem(formData: FormData) {
  await requireAdminSession();

  const name = getStringField(formData, "name");
  const price = getStringField(formData, "price");
  const body = getStringField(formData, "body");
  const link = getStringField(formData, "link");
  const imageFile = getImageFile(formData, "imageFile");
  const image = imageFile
    ? (await uploadFileAsset({ file: imageFile, folder: "merch" })) || ""
    : "";
  const sortOrder = getSortOrder(formData);

  if (!name || !price || !body) {
    throw new Error("All fields are required.");
  }

  await prisma.merchItem.create({
    data: { name, price, body, link, image, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function updateMerchItem(formData: FormData) {
  await requireAdminSession();

  const id = getStringField(formData, "id");
  const name = getStringField(formData, "name");
  const price = getStringField(formData, "price");
  const body = getStringField(formData, "body");
  const link = getStringField(formData, "link");
  const currentImage = getStringField(formData, "currentImage");
  const imageFile = getImageFile(formData, "imageFile");
  const uploadedImage = imageFile
    ? (await uploadFileAsset({ file: imageFile, folder: "merch" })) || ""
    : "";
  const image = uploadedImage || currentImage;
  const sortOrder = getSortOrder(formData);

  if (!id || !name || !price || !body) {
    throw new Error("All fields are required.");
  }

  await prisma.merchItem.update({
    where: { id },
    data: { name, price, body, link, image, sortOrder },
  });

  revalidateAllContentPaths();
}

export async function deleteMerchItem(formData: FormData) {
  await requireAdminSession();
  const id = getStringField(formData, "id");
  if (!id) return;

  await prisma.merchItem.delete({ where: { id } });
  revalidateAllContentPaths();
}

export async function seedInitialContent() {
  await requireAdminSession();

  await Promise.all([
    upsertBlock(cmsKeys.homeHeroTitleLine1, homeContentDefaults.heroTitleLine1),
    upsertBlock(cmsKeys.homeHeroTitleLine2, homeContentDefaults.heroTitleLine2),
    upsertBlock(cmsKeys.homeHeroCopy, homeContentDefaults.heroCopy),
    upsertBlock(cmsKeys.homeAboutKicker, homeContentDefaults.aboutKicker),
    upsertBlock(cmsKeys.homeAboutLogoSrc, homeContentDefaults.aboutLogoSrc),
    upsertBlock(cmsKeys.homeAboutBody1, homeContentDefaults.aboutBody1),
    upsertBlock(cmsKeys.homeAboutBody2, homeContentDefaults.aboutBody2),
    upsertBlock(cmsKeys.homeAboutBody3, homeContentDefaults.aboutBody3),
    upsertBlock(cmsKeys.homeNewsSectionTitle, homeContentDefaults.newsSectionTitle),
    upsertBlock(cmsKeys.contactInquiryLine, contactInfo.inquiryLine),
    upsertBlock(cmsKeys.contactEmail, contactInfo.email),
    upsertBlock(cmsKeys.contactInstagramHandle, contactInfo.instagramHandle),
    upsertBlock(cmsKeys.contactInstagramHref, contactInfo.instagramHref),
  ]);

  await Promise.all(
    (Object.keys(pageHeroDefaults) as Array<keyof typeof pageHeroDefaults>).map((key) =>
      prisma.pageHeroContent.upsert({
        where: { pageKey: key },
        update: {
          eyebrow: pageHeroDefaults[key].eyebrow,
          title: pageHeroDefaults[key].title,
          description: pageHeroDefaults[key].description,
          image: pageHeroDefaults[key].image,
        },
        create: {
          pageKey: key,
          eyebrow: pageHeroDefaults[key].eyebrow,
          title: pageHeroDefaults[key].title,
          description: pageHeroDefaults[key].description,
          image: pageHeroDefaults[key].image,
        },
      }),
    ),
  );

  if ((await prisma.aboutDetailCard.count()) === 0) {
    await prisma.aboutDetailCard.createMany({
      data: aboutDetailCards.map((card, index) => ({
        eyebrow: card.eyebrow,
        title: card.title,
        body: card.body,
        sortOrder: index + 1,
      })),
    });
  }

  if ((await prisma.newsItem.count()) === 0) {
    await prisma.newsItem.createMany({
      data: newsItems.map((item, index) => ({
        dateLabel: item.date,
        title: item.title,
        body: item.body,
        sortOrder: index + 1,
      })),
    });
  }

  if ((await prisma.tourDate.count()) === 0) {
    await prisma.tourDate.createMany({
      data: tourDates.map((item, index) => ({
        city: item.city,
        venue: item.venue,
        dateLabel: item.date,
        status: item.status,
        link: item.link,
        sortOrder: index + 1,
      })),
    });
  }

  if ((await prisma.releaseItem.count()) === 0) {
    await prisma.releaseItem.createMany({
      data: releases.map((item, index) => ({
        contentType: item.contentType,
        title: item.title,
        releaseType: item.releaseType,
        releaseYear: item.releaseYear,
        streamingUrl: item.streamingUrl,
        thumbnail: item.thumbnail,
        sortOrder: index + 1,
      })),
    });
  }

  if ((await prisma.merchItem.count()) === 0) {
    await prisma.merchItem.createMany({
      data: merchItems.map((item, index) => ({
        name: item.name,
        price: item.price,
        body: item.body,
        link: item.link,
        image: item.image,
        sortOrder: index + 1,
      })),
    });
  }

  revalidateAllContentPaths();
}
