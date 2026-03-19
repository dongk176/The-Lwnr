import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminLogoutButton from "@/components/AdminLogoutButton";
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
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth";
import { cmsKeys } from "@/lib/cms-keys";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { resolveAssetUrl } from "@/lib/storage";
import {
  createAboutDetailCard,
  createMerchItem,
  createNewsItem,
  createReleaseItem,
  createTourDate,
  deleteAboutDetailCard,
  deleteMerchItem,
  deleteNewsItem,
  deleteReleaseItem,
  deleteTourDate,
  seedInitialContent,
  updateAboutDetailCard,
  updateContactInfo,
  updateHomeContent,
  updateMerchItem,
  updateNewsItem,
  updateReleaseItem,
  updateTourDate,
  upsertPageHeroContent,
} from "./actions";

export const dynamic = "force-dynamic";

const pageHeroKeys = (Object.keys(pageHeroDefaults) as PageHeroKey[]).filter(
  (key) => key !== "contact" && key !== "music",
);
const releaseTypeOptions = ["Full Album", "E.P", "Single"] as const;
const releaseContentTypeOptions = [
  { value: "MUSIC", label: "Music" },
  { value: "VIDEO", label: "Video" },
  { value: "OTHER", label: "Other" },
] as const;

function blockValue(
  blockMap: Record<string, string>,
  key: string,
  fallback: string,
): string {
  return blockMap[key] || fallback;
}

export default async function AdminPage() {
  if (!isDatabaseConfigured()) {
    redirect("/admin/login");
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(sessionToken)) {
    redirect("/admin/login");
  }

  const [blocks, heroes, aboutCards, newsRows, tourRows, releaseRows, merchRows] =
    await Promise.all([
      prisma.contentBlock.findMany({ where: { key: { in: Object.values(cmsKeys) } } }),
      prisma.pageHeroContent.findMany(),
      prisma.aboutDetailCard.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.newsItem.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.tourDate.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.releaseItem.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.merchItem.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    ]);

  const blockMap = blocks.reduce<Record<string, string>>((acc, item) => {
    acc[item.key] = item.value;
    return acc;
  }, {});

  const heroMap = heroes.reduce<Record<string, (typeof heroes)[number]>>((acc, item) => {
    acc[item.pageKey] = item;
    return acc;
  }, {});

  const homeLogoRaw = blockValue(
    blockMap,
    cmsKeys.homeAboutLogoSrc,
    homeContentDefaults.aboutLogoSrc,
  );
  const homeLogoPreview = (await resolveAssetUrl(homeLogoRaw)) || homeLogoRaw;

  const heroPreviewMap: Record<string, string> = {};
  await Promise.all(
    pageHeroKeys.map(async (key) => {
      const raw = heroMap[key]?.image || pageHeroDefaults[key].image;
      heroPreviewMap[key] = (await resolveAssetUrl(raw)) || raw;
    }),
  );

  const releaseThumbnailPreviewMap: Record<string, string> = {};
  await Promise.all(
    releaseRows.map(async (item) => {
      releaseThumbnailPreviewMap[item.id] =
        item.thumbnail ? (await resolveAssetUrl(item.thumbnail)) || item.thumbnail : "";
    }),
  );

  const merchImagePreviewMap: Record<string, string> = {};
  await Promise.all(
    merchRows.map(async (item) => {
      merchImagePreviewMap[item.id] = item.image ? (await resolveAssetUrl(item.image)) || item.image : "";
    }),
  );

  return (
    <main className="admin-shell">
      <section className="admin-panel">
        <div className="admin-top-row">
          <div>
            <p className="admin-kicker">LWNR CMS</p>
            <h1>ADMIN</h1>
            <p>Manage all page copy and lists from one place.</p>
          </div>
          <div className="admin-inline-actions">
            <form action={seedInitialContent}>
              <button type="submit" className="admin-ghost-btn">
                SEED DEFAULT DATA
              </button>
            </form>
            <AdminLogoutButton />
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>HOME CONTENT</h2>
        <form action={updateHomeContent} className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="homeHeroTitleLine1">HERO TITLE LINE 1</label>
            <input
              id="homeHeroTitleLine1"
              name="homeHeroTitleLine1"
              defaultValue={blockValue(
                blockMap,
                cmsKeys.homeHeroTitleLine1,
                homeContentDefaults.heroTitleLine1,
              )}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="homeHeroTitleLine2">HERO TITLE LINE 2</label>
            <input
              id="homeHeroTitleLine2"
              name="homeHeroTitleLine2"
              defaultValue={blockValue(
                blockMap,
                cmsKeys.homeHeroTitleLine2,
                homeContentDefaults.heroTitleLine2,
              )}
              required
            />
          </div>
          <div className="admin-field admin-span-2">
            <label htmlFor="homeHeroCopy">HERO COPY</label>
            <textarea
              id="homeHeroCopy"
              name="homeHeroCopy"
              rows={2}
              defaultValue={blockValue(blockMap, cmsKeys.homeHeroCopy, homeContentDefaults.heroCopy)}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="homeAboutKicker">ABOUT KICKER</label>
            <input
              id="homeAboutKicker"
              name="homeAboutKicker"
              defaultValue={blockValue(
                blockMap,
                cmsKeys.homeAboutKicker,
                homeContentDefaults.aboutKicker,
              )}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="homeNewsSectionTitle">HOME NEWS TITLE</label>
            <input
              id="homeNewsSectionTitle"
              name="homeNewsSectionTitle"
              defaultValue={blockValue(
                blockMap,
                cmsKeys.homeNewsSectionTitle,
                homeContentDefaults.newsSectionTitle,
              )}
              required
            />
          </div>
          <div className="admin-field admin-span-2">
            <label htmlFor="homeAboutLogoFile">ABOUT LOGO IMAGE FILE</label>
            <input
              type="hidden"
              name="homeAboutLogoCurrent"
              value={homeLogoRaw}
            />
            <input id="homeAboutLogoFile" name="homeAboutLogoFile" type="file" accept="image/*" />
            <p className="admin-help-text">
              Leave empty to keep current image.
            </p>
            <img
              className="admin-image-preview"
              src={homeLogoPreview}
              alt="Current about logo"
            />
          </div>
          <div className="admin-field admin-span-2">
            <label htmlFor="homeAboutBody1">ABOUT BODY 1</label>
            <textarea
              id="homeAboutBody1"
              name="homeAboutBody1"
              rows={2}
              defaultValue={blockValue(blockMap, cmsKeys.homeAboutBody1, homeContentDefaults.aboutBody1)}
              required
            />
          </div>
          <div className="admin-field admin-span-2">
            <label htmlFor="homeAboutBody2">ABOUT BODY 2</label>
            <textarea
              id="homeAboutBody2"
              name="homeAboutBody2"
              rows={3}
              defaultValue={blockValue(blockMap, cmsKeys.homeAboutBody2, homeContentDefaults.aboutBody2)}
              required
            />
          </div>
          <div className="admin-field admin-span-2">
            <label htmlFor="homeAboutBody3">ABOUT BODY 3</label>
            <textarea
              id="homeAboutBody3"
              name="homeAboutBody3"
              rows={3}
              defaultValue={blockValue(blockMap, cmsKeys.homeAboutBody3, homeContentDefaults.aboutBody3)}
              required
            />
          </div>
          <button type="submit" className="admin-submit-btn admin-span-2">
            SAVE HOME CONTENT
          </button>
        </form>
      </section>

      <section className="admin-panel">
        <h2>CONTACT INFO</h2>
        <form action={updateContactInfo} className="admin-form-grid">
          <div className="admin-field admin-span-2">
            <label htmlFor="contactInquiryLine">INQUIRY LINE</label>
            <input
              id="contactInquiryLine"
              name="contactInquiryLine"
              defaultValue={blockValue(
                blockMap,
                cmsKeys.contactInquiryLine,
                contactInfo.inquiryLine,
              )}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="contactEmail">EMAIL</label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              defaultValue={blockValue(blockMap, cmsKeys.contactEmail, contactInfo.email)}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="contactInstagramHandle">INSTAGRAM HANDLE</label>
            <input
              id="contactInstagramHandle"
              name="contactInstagramHandle"
              defaultValue={blockValue(
                blockMap,
                cmsKeys.contactInstagramHandle,
                contactInfo.instagramHandle,
              )}
              required
            />
          </div>
          <div className="admin-field admin-span-2">
            <label htmlFor="contactInstagramHref">INSTAGRAM URL</label>
            <input
              id="contactInstagramHref"
              name="contactInstagramHref"
              defaultValue={blockValue(
                blockMap,
                cmsKeys.contactInstagramHref,
                contactInfo.instagramHref,
              )}
              required
            />
          </div>
          <button type="submit" className="admin-submit-btn admin-span-2">
            SAVE CONTACT INFO
          </button>
        </form>
      </section>

      <section className="admin-panel">
        <h2>PAGE HERO CONTENT</h2>
        <div className="admin-stack">
          {pageHeroKeys.map((key) => {
            const fallback = pageHeroDefaults[key];
            const row = heroMap[key];

            return (
              <form
                key={key}
                action={upsertPageHeroContent}
                className="admin-form-grid admin-subpanel"
              >
                <input type="hidden" name="pageKey" value={key} />
                <input type="hidden" name="currentImage" value={row?.image || fallback.image} />
                <p className="admin-mini-title">/{key}</p>
                <div className="admin-field">
                  <label htmlFor={`${key}-eyebrow`}>EYEBROW</label>
                  <input id={`${key}-eyebrow`} name="eyebrow" defaultValue={row?.eyebrow || fallback.eyebrow} required />
                </div>
                <div className="admin-field">
                  <label htmlFor={`${key}-title`}>TITLE</label>
                  <input id={`${key}-title`} name="title" defaultValue={row?.title || fallback.title} required />
                </div>
                <div className="admin-field admin-span-2">
                  <label htmlFor={`${key}-description`}>DESCRIPTION</label>
                  <textarea
                    id={`${key}-description`}
                    name="description"
                    rows={2}
                    defaultValue={row?.description || fallback.description}
                    required
                  />
                </div>
                <div className="admin-field admin-span-2">
                  <label htmlFor={`${key}-imageFile`}>HERO IMAGE FILE</label>
                  <input id={`${key}-imageFile`} name="imageFile" type="file" accept="image/*" />
                  <p className="admin-help-text">Leave empty to keep current image.</p>
                  <img className="admin-image-preview" src={heroPreviewMap[key]} alt={`/${key} hero`} />
                </div>
                <button type="submit" className="admin-submit-btn admin-span-2">
                  SAVE /{key} HERO
                </button>
              </form>
            );
          })}
        </div>
      </section>

      <section className="admin-panel">
        <h2>ABOUT CARDS</h2>
        <div className="admin-dual-layout">
          <form action={createAboutDetailCard} className="admin-form-grid admin-subpanel">
            <div className="admin-field">
              <label htmlFor="about-create-eyebrow">EYEBROW</label>
              <input id="about-create-eyebrow" name="eyebrow" required />
            </div>
            <div className="admin-field">
              <label htmlFor="about-create-title">TITLE</label>
              <input id="about-create-title" name="title" required />
            </div>
            <div className="admin-field admin-span-2">
              <label htmlFor="about-create-body">BODY</label>
              <textarea id="about-create-body" name="body" rows={3} required />
            </div>
            <div className="admin-field">
              <label htmlFor="about-create-sortOrder">SORT ORDER</label>
              <input
                id="about-create-sortOrder"
                name="sortOrder"
                type="number"
                min={0}
                defaultValue={aboutCards.length + 1}
              />
            </div>
            <button type="submit" className="admin-submit-btn">ADD ABOUT CARD</button>
          </form>

          <div className="admin-list-column">
            <p className="admin-mini-title">ADDED ITEMS</p>
            <div className="admin-list-stack">
              {aboutCards.map((card) => (
                <details key={card.id} className="admin-accordion-item">
                  <summary className="admin-accordion-summary">{card.title || "ABOUT CARD"}</summary>
                  <form action={updateAboutDetailCard} className="admin-form-grid admin-subpanel">
                    <input type="hidden" name="id" value={card.id} />
                    <div className="admin-field">
                      <label htmlFor={`about-eyebrow-${card.id}`}>EYEBROW</label>
                      <input id={`about-eyebrow-${card.id}`} name="eyebrow" defaultValue={card.eyebrow} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`about-title-${card.id}`}>TITLE</label>
                      <input id={`about-title-${card.id}`} name="title" defaultValue={card.title} required />
                    </div>
                    <div className="admin-field admin-span-2">
                      <label htmlFor={`about-body-${card.id}`}>BODY</label>
                      <textarea id={`about-body-${card.id}`} name="body" rows={3} defaultValue={card.body} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`about-sort-${card.id}`}>SORT ORDER</label>
                      <input
                        id={`about-sort-${card.id}`}
                        name="sortOrder"
                        type="number"
                        min={0}
                        defaultValue={card.sortOrder}
                      />
                    </div>
                    <div className="admin-inline-actions">
                      <button type="submit" className="admin-submit-btn">SAVE</button>
                      <button formAction={deleteAboutDetailCard} className="admin-danger-btn" type="submit">
                        DELETE
                      </button>
                    </div>
                  </form>
                </details>
              ))}
              {aboutCards.length === 0 ? <p className="admin-empty">No DB rows yet. Use seed or add manually.</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>NEWS</h2>
        <div className="admin-dual-layout">
          <form action={createNewsItem} className="admin-form-grid admin-subpanel">
            <div className="admin-field">
              <label htmlFor="news-create-date">DATE LABEL</label>
              <input id="news-create-date" name="dateLabel" placeholder="03 / 19 / 2026" required />
            </div>
            <div className="admin-field">
              <label htmlFor="news-create-title">TITLE</label>
              <input id="news-create-title" name="title" required />
            </div>
            <div className="admin-field admin-span-2">
              <label htmlFor="news-create-body">BODY</label>
              <textarea id="news-create-body" name="body" rows={3} required />
            </div>
            <div className="admin-field">
              <label htmlFor="news-create-sort">SORT ORDER</label>
              <input id="news-create-sort" name="sortOrder" type="number" min={0} defaultValue={newsRows.length + 1} />
            </div>
            <button type="submit" className="admin-submit-btn">ADD NEWS</button>
          </form>

          <div className="admin-list-column">
            <p className="admin-mini-title">ADDED ITEMS</p>
            <div className="admin-list-stack">
              {newsRows.map((item) => (
                <details key={item.id} className="admin-accordion-item">
                  <summary className="admin-accordion-summary">
                    {item.dateLabel} / {item.title}
                  </summary>
                  <form action={updateNewsItem} className="admin-form-grid admin-subpanel">
                    <input type="hidden" name="id" value={item.id} />
                    <div className="admin-field">
                      <label htmlFor={`news-date-${item.id}`}>DATE LABEL</label>
                      <input id={`news-date-${item.id}`} name="dateLabel" defaultValue={item.dateLabel} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`news-title-${item.id}`}>TITLE</label>
                      <input id={`news-title-${item.id}`} name="title" defaultValue={item.title} required />
                    </div>
                    <div className="admin-field admin-span-2">
                      <label htmlFor={`news-body-${item.id}`}>BODY</label>
                      <textarea id={`news-body-${item.id}`} name="body" rows={3} defaultValue={item.body} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`news-sort-${item.id}`}>SORT ORDER</label>
                      <input id={`news-sort-${item.id}`} name="sortOrder" type="number" min={0} defaultValue={item.sortOrder} />
                    </div>
                    <div className="admin-inline-actions">
                      <button type="submit" className="admin-submit-btn">SAVE</button>
                      <button formAction={deleteNewsItem} className="admin-danger-btn" type="submit">
                        DELETE
                      </button>
                    </div>
                  </form>
                </details>
              ))}
              {newsRows.length === 0 ? <p className="admin-empty">No DB rows yet. Use seed or add manually.</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>TOUR</h2>
        <div className="admin-dual-layout">
          <form action={createTourDate} className="admin-form-grid admin-subpanel">
            <div className="admin-field">
              <label htmlFor="tour-create-city">CITY</label>
              <input id="tour-create-city" name="city" required />
            </div>
            <div className="admin-field">
              <label htmlFor="tour-create-venue">VENUE</label>
              <input id="tour-create-venue" name="venue" required />
            </div>
            <div className="admin-field">
              <label htmlFor="tour-create-date">DATE LABEL</label>
              <input id="tour-create-date" name="dateLabel" required />
            </div>
            <div className="admin-field">
              <label htmlFor="tour-create-status">STATUS</label>
              <input id="tour-create-status" name="status" required />
            </div>
            <div className="admin-field admin-span-2">
              <label htmlFor="tour-create-link">TICKET / EVENT LINK</label>
              <input id="tour-create-link" name="link" type="url" placeholder="https://..." />
            </div>
            <div className="admin-field">
              <label htmlFor="tour-create-sort">SORT ORDER</label>
              <input id="tour-create-sort" name="sortOrder" type="number" min={0} defaultValue={tourRows.length + 1} />
            </div>
            <button type="submit" className="admin-submit-btn">ADD TOUR DATE</button>
          </form>

          <div className="admin-list-column">
            <p className="admin-mini-title">ADDED ITEMS</p>
            <div className="admin-list-stack">
              {tourRows.map((item) => (
                <details key={item.id} className="admin-accordion-item">
                  <summary className="admin-accordion-summary">
                    {item.city} / {item.dateLabel}
                  </summary>
                  <form action={updateTourDate} className="admin-form-grid admin-subpanel">
                    <input type="hidden" name="id" value={item.id} />
                    <div className="admin-field">
                      <label htmlFor={`tour-city-${item.id}`}>CITY</label>
                      <input id={`tour-city-${item.id}`} name="city" defaultValue={item.city} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`tour-venue-${item.id}`}>VENUE</label>
                      <input id={`tour-venue-${item.id}`} name="venue" defaultValue={item.venue} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`tour-date-${item.id}`}>DATE LABEL</label>
                      <input id={`tour-date-${item.id}`} name="dateLabel" defaultValue={item.dateLabel} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`tour-status-${item.id}`}>STATUS</label>
                      <input id={`tour-status-${item.id}`} name="status" defaultValue={item.status} required />
                    </div>
                    <div className="admin-field admin-span-2">
                      <label htmlFor={`tour-link-${item.id}`}>TICKET / EVENT LINK</label>
                      <input
                        id={`tour-link-${item.id}`}
                        name="link"
                        type="url"
                        placeholder="https://..."
                        defaultValue={item.link}
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`tour-sort-${item.id}`}>SORT ORDER</label>
                      <input id={`tour-sort-${item.id}`} name="sortOrder" type="number" min={0} defaultValue={item.sortOrder} />
                    </div>
                    <div className="admin-inline-actions">
                      <button type="submit" className="admin-submit-btn">SAVE</button>
                      <button formAction={deleteTourDate} className="admin-danger-btn" type="submit">
                        DELETE
                      </button>
                    </div>
                  </form>
                </details>
              ))}
              {tourRows.length === 0 ? <p className="admin-empty">No DB rows yet. Use seed or add manually.</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>MUSIC RELEASES</h2>
        <div className="admin-dual-layout">
          <form
            action={createReleaseItem}
            className="admin-form-grid admin-subpanel release-form"
          >
            <div className="admin-field">
              <label htmlFor="release-create-contentType">CONTENT TYPE</label>
              <select id="release-create-contentType" name="contentType" defaultValue="MUSIC">
                {releaseContentTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-field">
              <label htmlFor="release-create-title">TITLE</label>
              <input id="release-create-title" name="title" required />
            </div>
            <div className="release-fields-music admin-span-2">
              <div className="admin-field">
                <label htmlFor="release-create-releaseType">TYPE</label>
                <select id="release-create-releaseType" name="releaseType" defaultValue="Single">
                  {releaseTypeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="release-create-releaseYear">YEAR</label>
                <input id="release-create-releaseYear" name="releaseYear" type="number" min={1900} max={2100} />
              </div>
              <div className="admin-field admin-span-2">
                <label htmlFor="release-create-streamingUrl">STREAMING URL</label>
                <input id="release-create-streamingUrl" name="streamingUrl" type="url" placeholder="https://..." />
              </div>
            </div>
            <div className="release-fields-media admin-span-2">
              <div className="admin-field admin-span-2">
                <label htmlFor="release-create-mediaUrl">VIDEO / OTHER URL</label>
                <input id="release-create-mediaUrl" name="mediaUrl" type="url" placeholder="https://..." />
              </div>
            </div>
            <div className="admin-field admin-span-2">
              <label htmlFor="release-create-thumbnailFile">THUMBNAIL IMAGE FILE</label>
              <input id="release-create-thumbnailFile" name="thumbnailFile" type="file" accept="image/*" />
            </div>
            <div className="admin-field">
              <label htmlFor="release-create-sort">SORT ORDER</label>
              <input id="release-create-sort" name="sortOrder" type="number" min={0} defaultValue={releaseRows.length + 1} />
            </div>
            <button type="submit" className="admin-submit-btn">ADD RELEASE</button>
          </form>

          <div className="admin-list-column">
            <p className="admin-mini-title">ADDED ITEMS</p>
            <div className="admin-list-stack">
              {releaseRows.map((item) => (
                <details key={item.id} className="admin-accordion-item">
                  <summary className="admin-accordion-summary">
                    {item.contentType || "MUSIC"} / {item.title}
                  </summary>
                  <form
                    action={updateReleaseItem}
                    className="admin-form-grid admin-subpanel release-form"
                  >
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="currentThumbnail" value={item.thumbnail} />
                    <div className="admin-field">
                      <label htmlFor={`release-contentType-${item.id}`}>CONTENT TYPE</label>
                      <select
                        id={`release-contentType-${item.id}`}
                        name="contentType"
                        defaultValue={item.contentType || "MUSIC"}
                      >
                        {releaseContentTypeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`release-title-${item.id}`}>TITLE</label>
                      <input id={`release-title-${item.id}`} name="title" defaultValue={item.title} required />
                    </div>
                    <div className="release-fields-music admin-span-2">
                      <div className="admin-field">
                        <label htmlFor={`release-releaseType-${item.id}`}>TYPE</label>
                        <select
                          id={`release-releaseType-${item.id}`}
                          name="releaseType"
                          defaultValue={item.releaseType}
                        >
                          {releaseTypeOptions.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="admin-field">
                        <label htmlFor={`release-releaseYear-${item.id}`}>YEAR</label>
                        <input
                          id={`release-releaseYear-${item.id}`}
                          name="releaseYear"
                          type="number"
                          min={1900}
                          max={2100}
                          defaultValue={item.releaseYear}
                        />
                      </div>
                      <div className="admin-field admin-span-2">
                        <label htmlFor={`release-streamingUrl-${item.id}`}>STREAMING URL</label>
                        <input
                          id={`release-streamingUrl-${item.id}`}
                          name="streamingUrl"
                          type="url"
                          placeholder="https://..."
                          defaultValue={item.contentType === "MUSIC" ? item.streamingUrl : ""}
                        />
                      </div>
                    </div>
                    <div className="release-fields-media admin-span-2">
                      <div className="admin-field admin-span-2">
                        <label htmlFor={`release-mediaUrl-${item.id}`}>VIDEO / OTHER URL</label>
                        <input
                          id={`release-mediaUrl-${item.id}`}
                          name="mediaUrl"
                          type="url"
                          placeholder="https://..."
                          defaultValue={item.contentType === "MUSIC" ? "" : item.streamingUrl}
                        />
                      </div>
                    </div>
                    <div className="admin-field admin-span-2">
                      <label htmlFor={`release-thumbnailFile-${item.id}`}>THUMBNAIL IMAGE FILE</label>
                      <input id={`release-thumbnailFile-${item.id}`} name="thumbnailFile" type="file" accept="image/*" />
                      <p className="admin-help-text">Leave empty to keep current image.</p>
                      {releaseThumbnailPreviewMap[item.id] ? (
                        <img
                          className="admin-image-preview"
                          src={releaseThumbnailPreviewMap[item.id]}
                          alt={`${item.title} thumbnail`}
                        />
                      ) : null}
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`release-sort-${item.id}`}>SORT ORDER</label>
                      <input id={`release-sort-${item.id}`} name="sortOrder" type="number" min={0} defaultValue={item.sortOrder} />
                    </div>
                    <div className="admin-inline-actions">
                      <button type="submit" className="admin-submit-btn">SAVE</button>
                      <button formAction={deleteReleaseItem} className="admin-danger-btn" type="submit">
                        DELETE
                      </button>
                    </div>
                  </form>
                </details>
              ))}
              {releaseRows.length === 0 ? <p className="admin-empty">No DB rows yet. Use seed or add manually.</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel">
        <h2>STORE MERCH</h2>
        <div className="admin-dual-layout">
          <form
            action={createMerchItem}
            className="admin-form-grid admin-subpanel"
          >
            <div className="admin-field">
              <label htmlFor="merch-create-name">NAME</label>
              <input id="merch-create-name" name="name" required />
            </div>
            <div className="admin-field">
              <label htmlFor="merch-create-price">PRICE LABEL</label>
              <input id="merch-create-price" name="price" placeholder="₩49,000" required />
            </div>
            <div className="admin-field admin-span-2">
              <label htmlFor="merch-create-link">PRODUCT LINK</label>
              <input id="merch-create-link" name="link" type="url" placeholder="https://..." />
            </div>
            <div className="admin-field admin-span-2">
              <label htmlFor="merch-create-body">BODY</label>
              <textarea id="merch-create-body" name="body" rows={3} required />
            </div>
            <div className="admin-field admin-span-2">
              <label htmlFor="merch-create-imageFile">MERCH IMAGE FILE</label>
              <input id="merch-create-imageFile" name="imageFile" type="file" accept="image/*" />
            </div>
            <div className="admin-field">
              <label htmlFor="merch-create-sort">SORT ORDER</label>
              <input id="merch-create-sort" name="sortOrder" type="number" min={0} defaultValue={merchRows.length + 1} />
            </div>
            <button type="submit" className="admin-submit-btn">ADD MERCH</button>
          </form>

          <div className="admin-list-column">
            <p className="admin-mini-title">ADDED ITEMS</p>
            <div className="admin-list-stack">
              {merchRows.map((item) => (
                <details key={item.id} className="admin-accordion-item">
                  <summary className="admin-accordion-summary">
                    {item.name} / {item.price}
                  </summary>
                  <form
                    action={updateMerchItem}
                    className="admin-form-grid admin-subpanel"
                  >
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="currentImage" value={item.image} />
                    <div className="admin-field">
                      <label htmlFor={`merch-name-${item.id}`}>NAME</label>
                      <input id={`merch-name-${item.id}`} name="name" defaultValue={item.name} required />
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`merch-price-${item.id}`}>PRICE LABEL</label>
                      <input id={`merch-price-${item.id}`} name="price" defaultValue={item.price} required />
                    </div>
                    <div className="admin-field admin-span-2">
                      <label htmlFor={`merch-link-${item.id}`}>PRODUCT LINK</label>
                      <input
                        id={`merch-link-${item.id}`}
                        name="link"
                        type="url"
                        placeholder="https://..."
                        defaultValue={item.link}
                      />
                    </div>
                    <div className="admin-field admin-span-2">
                      <label htmlFor={`merch-body-${item.id}`}>BODY</label>
                      <textarea id={`merch-body-${item.id}`} name="body" rows={3} defaultValue={item.body} required />
                    </div>
                    <div className="admin-field admin-span-2">
                      <label htmlFor={`merch-imageFile-${item.id}`}>MERCH IMAGE FILE</label>
                      <input id={`merch-imageFile-${item.id}`} name="imageFile" type="file" accept="image/*" />
                      <p className="admin-help-text">Leave empty to keep current image.</p>
                      {merchImagePreviewMap[item.id] ? (
                        <img
                          className="admin-image-preview"
                          src={merchImagePreviewMap[item.id]}
                          alt={`${item.name} image`}
                        />
                      ) : null}
                    </div>
                    <div className="admin-field">
                      <label htmlFor={`merch-sort-${item.id}`}>SORT ORDER</label>
                      <input id={`merch-sort-${item.id}`} name="sortOrder" type="number" min={0} defaultValue={item.sortOrder} />
                    </div>
                    <div className="admin-inline-actions">
                      <button type="submit" className="admin-submit-btn">SAVE</button>
                      <button formAction={deleteMerchItem} className="admin-danger-btn" type="submit">
                        DELETE
                      </button>
                    </div>
                  </form>
                </details>
              ))}
              {merchRows.length === 0 ? <p className="admin-empty">No DB rows yet. Use seed or add manually.</p> : null}
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel admin-note-panel">
        <h2>NOTES</h2>
        <p>
          Environment variable keys match <code>/Users/gimdongmin/5wd band</code>: <code>DATABASE_URL</code>,
          <code>DIRECT_URL</code>, <code>ADMIN_PASSWORD</code>, <code>ADMIN_SESSION_SECRET</code>.
        </p>
        <p>
          This admin also includes NEWS CRUD, newly added for LWNR.
        </p>
      </section>
    </main>
  );
}
