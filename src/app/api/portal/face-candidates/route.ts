import { NextResponse } from "next/server";
import { queryAll } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const archiveId = Number(searchParams.get("archiveId") || 0);

  const archives = await queryAll<{ id: number; title: string; category: string }>(
    "SELECT id, title, category FROM archives WHERE is_active = 1 ORDER BY id DESC"
  );

  const targetArchiveId = archiveId || (archives[0] ? Number(archives[0].id) : 0);

  // Pull cached image files belonging to the archive (root, details, or student folders)
  // Does NOT leak student names or access codes — only anonymous photo candidates for face matching
  const rawPhotos = targetArchiveId
    ? await queryAll<{
        file_id: string;
        name: string;
        thumbnail_url: string | null;
      }>(
        `SELECT DISTINCT dfc.file_id, dfc.name, dfc.thumbnail_url
         FROM drive_files_cache dfc
         WHERE dfc.mime_type LIKE 'image/%'
           AND (
             dfc.folder_id IN (SELECT drive_folder_id FROM archives WHERE id = ?)
             OR dfc.folder_id IN (SELECT details_folder_id FROM archives WHERE id = ? AND details_folder_id IS NOT NULL)
             OR dfc.folder_id IN (SELECT drive_folder_id FROM students WHERE archive_id = ?)
           )
         ORDER BY dfc.id ASC
         LIMIT 45`,
        [targetArchiveId, targetArchiveId, targetArchiveId]
      )
    : [];

  const candidates = rawPhotos.map((p) => {
    const rawThumb =
      p.thumbnail_url || `https://drive.google.com/thumbnail?id=${p.file_id}&sz=w600`;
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
    selectedArchiveId: targetArchiveId,
    candidates,
  });
}
