import { HomeClient, type ContactItem, type PublishedReview } from "@/components/HomeClient";
import type { NavSectionItem } from "@/components/Navbar";
import { DEFAULT_CONTACTS, getSiteSettings, normalizeSections, queryAll, queryOne } from "@/lib/db";
import { normalizeSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, rawReviews, studentRow, detailsRow] = await Promise.all([
    getSiteSettings(),
    queryAll<PublishedReview>(
      "SELECT id, author_name, author_role, stars, comment FROM reviews WHERE is_published = 1 ORDER BY id DESC LIMIT 6"
    ),
    queryOne<{ c: number }>("SELECT COUNT(*) as c FROM students"),
    queryOne<{ c: number }>(
      `SELECT COUNT(*) as c FROM drive_files_cache
       WHERE folder_id IN (SELECT details_folder_id FROM archives WHERE details_folder_id IS NOT NULL)`
    ),
  ]);

  const sections: NavSectionItem[] = normalizeSections(settings.sections_json);

  let contacts: ContactItem[] = DEFAULT_CONTACTS;
  try {
    if (settings.contacts_json) contacts = JSON.parse(settings.contacts_json);
  } catch {
    contacts = DEFAULT_CONTACTS;
  }

  const reviews: PublishedReview[] = rawReviews.map((r) => ({
    id: Number(r.id),
    author_name: String(r.author_name),
    author_role: String(r.author_role),
    stars: Number(r.stars),
    comment: String(r.comment),
  }));

  const content = normalizeSiteContent(settings.content_json);

  return (
    <HomeClient
      splashEnabled={settings.splash_enabled !== "0"}
      reviewsVisible={settings.reviews_visible !== "0"}
      sections={sections}
      contacts={contacts}
      reviews={reviews}
      content={content}
      studentCount={Number(studentRow?.c ?? 71)}
      detailsCount={Number(detailsRow?.c ?? 156)}
      whatsappClean={(settings.whatsapp || "770697976").replace(/\D/g, "")}
      instagramUrl={settings.instagram || "https://www.instagram.com/hassanfilmmaker/"}
    />
  );
}
