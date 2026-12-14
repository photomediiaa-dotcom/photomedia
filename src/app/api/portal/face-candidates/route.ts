import { NextResponse } from "next/server";
import { queryAll } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const archiveParam = searchParams.get("archiveId") || "all";
  const archiveId = archiveParam === "all" ? 0 : Number(archiveParam || 0);
  const genderParam = searchParams.get("gender");
  const gender: "boys" | "girls" = genderParam === "girls" ? "girls" : "boys";
  const roleParam = searchParams.get("role") || "student";

  const archives = await queryAll<{ id: number; title: string; category: string }>(
    "SELECT id, title, category FROM archives WHERE is_active = 1 ORDER BY id DESC"
  );

  // STRICT PRIVACY ISOLATION:
  // - Never mix boys and girls student folders!
  // - When gender=boys: ONLY query boys student folders (+ artists/segments/details if artist/guest)
  // - When gender=girls: ONLY query girls student folders (+ details if guest)
  let rawPhotos: Array<{
    file_id: string;
    name: string;
    thumbnail_url: string | null;
  }> = [];

  if (roleParam === "artist" || roleParam === "guest") {
    // Artists & guests scan event details & artist/segment/guest subfolders only (never private student folders)
    rawPhotos =
      archiveId > 0
        ? await queryAll(
            `SELECT DISTINCT dfc.file_id, dfc.name, dfc.thumbnail_url
             FROM drive_files_cache dfc
             WHERE dfc.mime_type LIKE 'image/%'
               AND (
                 dfc.folder_id IN (SELECT details_folder_id FROM archives WHERE id = ? AND details_folder_id IS NOT NULL)
                 OR dfc.folder_id IN (SELECT drive_folder_id FROM students WHERE archive_id = ? AND member_type != 'student')
               )
             ORDER BY dfc.id ASC
             LIMIT 60`,
            [archiveId, archiveId]
          )
        : await queryAll(
            `SELECT DISTINCT dfc.file_id, dfc.name, dfc.thumbnail_url
             FROM drive_files_cache dfc
             WHERE dfc.mime_type LIKE 'image/%'
               AND (
                 dfc.folder_id IN (SELECT details_folder_id FROM archives WHERE details_folder_id IS NOT NULL)
                 OR dfc.folder_id IN (SELECT drive_folder_id FROM students WHERE member_type != 'student')
               )
             ORDER BY dfc.id DESC
             LIMIT 60`
          );
  } else {
    // Student/Graduate: STRICT gender-isolated student folders ONLY (+ details only if explicitly matching same gender)
    rawPhotos =
      archiveId > 0
        ? await queryAll(
            `SELECT DISTINCT dfc.file_id, dfc.name, dfc.thumbnail_url
             FROM drive_files_cache dfc
             WHERE dfc.mime_type LIKE 'image/%'
               AND dfc.folder_id IN (
                 SELECT drive_folder_id FROM students
                 WHERE archive_id = ? AND member_type = 'student' AND gender = ?
               )
             ORDER BY dfc.id ASC
             LIMIT 60`,
            [archiveId, gender]
          )
        : await queryAll(
            `SELECT DISTINCT dfc.file_id, dfc.name, dfc.thumbnail_url
             FROM drive_files_cache dfc
             WHERE dfc.mime_type LIKE 'image/%'
               AND dfc.folder_id IN (
                 SELECT drive_folder_id FROM students
                 WHERE member_type = 'student' AND gender = ?
               )
             ORDER BY dfc.id DESC
             LIMIT 60`,
            [gender]
          );
  }

  const candidates = rawPhotos.map((p) => {
    const rawThumb =
      p.thumbnail_url || `https://drive.google.com/thumbnail?id=${p.file_id}&sz=w800`;
    return {
      fileId: p.file_id,
      name: p.name,
      proxyUrl: `/api/portal/image-proxy?url=${encodeURIComponent(rawThumb)}`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${p.file_id}`,
      previewUrl: `https://drive.google.com/file/d/${p.file_id}/preview`,
    };
  });

  return NextResponse.json({
    archives: archives.map((a) => ({
      id: Number(a.id),
      title: String(a.title),
      category: String(a.category),
    })),
    selectedArchiveId: archiveId,
    gender,
    candidates,
  });
}
