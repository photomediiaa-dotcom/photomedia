import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { execSql, generateRandomAccessCode, queryAll } from "@/lib/db";
import { extractDriveFolderId, isDriveApiConfigured, listSubfolders } from "@/lib/drive";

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

    const res = await execSql(
      `INSERT INTO archives (title, slug, category, drive_folder_id, drive_folder_url, event_date, location, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        title,
        slug,
        body.category || "graduation",
        folderId,
        driveUrl.startsWith("http")
          ? driveUrl
          : `https://drive.google.com/drive/folders/${folderId}`,
        body.eventDate || new Date().toISOString().slice(0, 10),
        body.location || "عدن",
      ]
    );

    const archiveId = Number(res.lastInsertRowid);
    let syncedCount = 0;

    if (body.syncSubfolders && isDriveApiConfigured()) {
      const topFolders = await listSubfolders(folderId);
      for (const f of topFolders) {
        if (f.name.includes("تفاصيل")) {
          await execSql("UPDATE archives SET details_folder_id = ? WHERE id = ?", [f.id, archiveId]);
        } else if (f.name.includes("أولاد") || f.name.includes("بنات")) {
          const gender = f.name.includes("بنات") ? "girls" : "boys";
          const children = await listSubfolders(f.id);
          for (const child of children) {
            if (child.name.includes("تكريم عام")) {
              const col = gender === "boys" ? "boys_honors_folder_id" : "girls_honors_folder_id";
              await execSql(`UPDATE archives SET ${col} = ? WHERE id = ?`, [child.id, archiveId]);
            } else {
              await execSql(
                `INSERT INTO students (archive_id, full_name, gender, drive_folder_id, access_code)
                 VALUES (?, ?, ?, ?, ?)`,
                [archiveId, child.name.trim(), gender, child.id, generateRandomAccessCode(gender)]
              );
              syncedCount++;
            }
          }
        } else {
          await execSql(
            `INSERT INTO students (archive_id, full_name, gender, drive_folder_id, access_code)
             VALUES (?, ?, 'boys', ?, ?)`,
            [archiveId, f.name.trim(), f.id, generateRandomAccessCode("boys")]
          );
          syncedCount++;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      archiveId,
      syncedCount,
      message:
        syncedCount > 0
          ? `تم إضافة الأرشيف ومزامنة ${syncedCount} مجلد طالب تلقائياً.`
          : "تم إضافة الأرشيف بنجاح.",
    });
  } catch (err) {
    console.error("Archive create error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر إضافة الأرشيف." },
      { status: 500 }
    );
  }
}
