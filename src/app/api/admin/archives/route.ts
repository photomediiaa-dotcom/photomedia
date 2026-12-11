import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { execSql, queryAll, queryOne, type ArchiveRecord } from "@/lib/db";
import {
  analyzeAndSyncDriveArchive,
  extractDriveFolderId,
  isDriveApiConfigured,
} from "@/lib/drive";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const archives = await queryAll(
    `SELECT a.*,
            (SELECT COUNT(*) FROM students s WHERE s.archive_id = a.id) as student_count,
            (SELECT COUNT(*) FROM students s WHERE s.archive_id = a.id AND s.verified = 1) as verified_count,
            (SELECT COUNT(*) FROM students s WHERE s.archive_id = a.id AND s.can_access_details = 1) as details_granted_count,
            (SELECT COUNT(*) FROM students s WHERE s.archive_id = a.id AND s.can_access_honors = 1) as honors_granted_count
     FROM archives a ORDER BY a.id DESC`
  );

  return NextResponse.json({
    archives,
    driveApiConfigured: isDriveApiConfigured(),
  });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      category?: string;
      driveUrl?: string;
      eventDate?: string;
      location?: string;
      syncSubfolders?: boolean;
    };

    const title = (body.title || "").trim();
    const driveUrl = (body.driveUrl || "").trim();

    if (!title || !driveUrl) {
      return NextResponse.json(
        { error: "يرجى إدخال عنوان الأرشيف ورابط مجلد جوجل درايف." },
        { status: 400 }
      );
    }

    const folderId = extractDriveFolderId(driveUrl);
    const slug = `archive-${Date.now()}`;
    const canonicalUrl = driveUrl.startsWith("http")
      ? driveUrl
      : `https://drive.google.com/drive/folders/${folderId}`;

    const res = await execSql(
      `INSERT INTO archives (title, slug, category, drive_folder_id, drive_folder_url, event_date, location, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        title,
        slug,
        body.category || "graduation",
        folderId,
        canonicalUrl,
        body.eventDate || new Date().toISOString().slice(0, 10),
        body.location || "عدن",
      ]
    );

    const archiveId = Number(res.lastInsertRowid);
    let syncedStudents = 0;
    let syncedFiles = 0;

    if (body.syncSubfolders !== false) {
      try {
        const analysis = await analyzeAndSyncDriveArchive(archiveId, folderId);
        syncedStudents = analysis.syncedStudents;
        syncedFiles = analysis.syncedFiles;
      } catch (err) {
        console.error("Auto-analyze Drive folder error:", err);
      }
    }

    return NextResponse.json({
      ok: true,
      archiveId,
      syncedStudents,
      syncedFiles,
      message:
        syncedStudents > 0 || syncedFiles > 0
          ? `تم إضافة الأرشيف وتحليل المجلد: ${syncedStudents} مجلد عميل/خريج و ${syncedFiles} ملف/صورة.`
          : "تم إضافة الأرشيف بنجاح (تأكد أن مجلد درايف مشارك بوضع «أي شخص لديه الرابط» ليتم التحليل التلقائي).",
    });
  } catch (err) {
    console.error("Archive create error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر إضافة الأرشيف." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      archiveId?: number;
      title?: string;
      category?: string;
      driveUrl?: string;
      eventDate?: string;
      location?: string;
      resync?: boolean;
    };

    const archiveId = Number(body.archiveId);
    if (!archiveId) {
      return NextResponse.json({ error: "معرف الأرشيف مطلوب." }, { status: 400 });
    }

    const existing = await queryOne<ArchiveRecord>("SELECT * FROM archives WHERE id = ?", [archiveId]);
    if (!existing) {
      return NextResponse.json({ error: "الأرشيف غير موجود." }, { status: 404 });
    }

    const nextTitle = body.title?.trim() || existing.title;
    const nextCategory = body.category?.trim() || existing.category;
    const nextDate = body.eventDate?.trim() || existing.event_date;
    const nextLocation = body.location?.trim() || existing.location;
    let nextFolderId = existing.drive_folder_id;
    let nextDriveUrl = existing.drive_folder_url;

    if (body.driveUrl?.trim()) {
      nextFolderId = extractDriveFolderId(body.driveUrl.trim());
      nextDriveUrl = body.driveUrl.trim().startsWith("http")
        ? body.driveUrl.trim()
        : `https://drive.google.com/drive/folders/${nextFolderId}`;
    }

    await execSql(
      `UPDATE archives
       SET title = ?, category = ?, drive_folder_id = ?, drive_folder_url = ?, event_date = ?, location = ?
       WHERE id = ?`,
      [nextTitle, nextCategory, nextFolderId, nextDriveUrl, nextDate, nextLocation, archiveId]
    );

    let syncedStudents = 0;
    let syncedFiles = 0;
    if (body.resync) {
      const analysis = await analyzeAndSyncDriveArchive(archiveId, nextFolderId);
      syncedStudents = analysis.syncedStudents;
      syncedFiles = analysis.syncedFiles;
    }

    return NextResponse.json({
      ok: true,
      syncedStudents,
      syncedFiles,
      message: body.resync
        ? `تمت إعادة تحليل المجلد: +${syncedStudents} مجلد جديد و ${syncedFiles} ملف/صورة.`
        : "تم تحديث بيانات الأرشيف بنجاح.",
    });
  } catch (err) {
    console.error("Archive update error:", err);
    return NextResponse.json({ error: "تعذر تحديث الأرشيف." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "معرف الأرشيف مطلوب." }, { status: 400 });
  }

  await execSql("DELETE FROM archives WHERE id = ?", [id]);
  return NextResponse.json({ ok: true, message: "تم حذف مجلد الأرشيف." });
}
