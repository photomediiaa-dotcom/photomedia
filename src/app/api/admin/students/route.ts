import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { execSql, generateRandomAccessCode, queryAll, queryOne, type ArchiveRecord, type StudentRecord } from "@/lib/db";
import { extractDriveFolderId } from "@/lib/drive";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const archiveId = searchParams.get("archiveId");
  const gender = searchParams.get("gender");
  const q = (searchParams.get("q") || "").trim();

  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (archiveId) {
    clauses.push("archive_id = ?");
    params.push(Number(archiveId));
  }
  if (gender === "boys" || gender === "girls") {
    clauses.push("gender = ?");
    params.push(gender);
  }
  if (q) {
    clauses.push("(full_name LIKE ? OR access_code LIKE ? OR COALESCE(university_id, '') LIKE ?)");
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const students = await queryAll<StudentRecord>(
    `SELECT * FROM students ${where} ORDER BY gender ASC, full_name ASC`,
    params
  );

  return NextResponse.json({ students });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      archiveId?: number;
      fullName?: string;
      gender?: "boys" | "girls";
      memberType?: string;
      driveFolderUrl?: string;
      customCode?: string;
      phone?: string;
      canAccessDetails?: boolean;
      canAccessHonors?: boolean;
    };

    const archiveId = Number(body.archiveId || 0);
    const fullName = (body.fullName || "").trim();
    if (!archiveId || !fullName) {
      return NextResponse.json({ error: "اسم الشخص والأرشيف مطلوبان." }, { status: 400 });
    }

    const archive = await queryOne<ArchiveRecord>("SELECT * FROM archives WHERE id = ?", [archiveId]);
    if (!archive) {
      return NextResponse.json({ error: "الأرشيف غير موجود." }, { status: 404 });
    }

    const gender: "boys" | "girls" = body.gender === "girls" ? "girls" : "boys";
    const allowedTypes = new Set(["student", "artist", "segment", "guest", "groom", "client"]);
    const memberType = allowedTypes.has(body.memberType || "") ? String(body.memberType) : "student";

    const rawUrl = (body.driveFolderUrl || "").trim();
    const driveFolderId =
      (rawUrl ? extractDriveFolderId(rawUrl) : null) ||
      archive.details_folder_id ||
      archive.drive_folder_id;

    let accessCode = (body.customCode || "").trim().toUpperCase();
    if (!accessCode) {
      const prefix =
        memberType === "artist"
          ? "ART"
          : memberType === "guest"
            ? "GST"
            : memberType === "segment"
              ? "SEG"
              : memberType === "groom"
                ? "WED"
                : memberType === "client"
                  ? "CLN"
                  : gender === "girls"
                    ? "G"
                    : "B";
      const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
      accessCode = `PM-${prefix}${Math.floor(100 + Math.random() * 900)}-${rand}`;
    }

    const existingCode = await queryOne<{ id: number }>(
      "SELECT id FROM students WHERE UPPER(access_code) = ?",
      [accessCode]
    );
    if (existingCode) {
      return NextResponse.json(
        { error: "رمز الدخول هذا مستخدم مسبقاً، يرجى اختيار رمز آخر أو تركه فارغاً للتوليد التلقائي." },
        { status: 409 }
      );
    }

    const res = await execSql(
      `INSERT INTO students (
        archive_id, full_name, gender, member_type, drive_folder_id, access_code,
        phone, verified, can_access_details, can_access_honors
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [
        archiveId,
        fullName,
        gender,
        memberType,
        driveFolderId,
        accessCode,
        (body.phone || "").trim() || null,
        body.canAccessDetails ? 1 : 0,
        body.canAccessHonors ? 1 : 0,
      ]
    );

    const created = await queryOne<StudentRecord>("SELECT * FROM students WHERE id = ?", [
      Number(res.lastInsertRowid),
    ]);

    return NextResponse.json({
      ok: true,
      student: created,
      message: `تم إنشاء الرمز ${accessCode} لـ «${fullName}» بنجاح.`,
    });
  } catch (err) {
    console.error("Admin manual student create error:", err);
    return NextResponse.json({ error: "تعذر إنشاء الرمز اليدوي." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      studentId?: number;
      studentIds?: number[];
      can_access_details?: boolean;
      can_access_honors?: boolean;
      verified?: boolean;
      university_id?: string;
      phone?: string;
      regenerateCode?: boolean;
      customCode?: string;
    };

    if (Array.isArray(body.studentIds) && body.studentIds.length > 0) {
      const updates: string[] = [];
      const values: Array<string | number> = [];

      if (typeof body.can_access_details === "boolean") {
        updates.push("can_access_details = ?");
        values.push(body.can_access_details ? 1 : 0);
      }
      if (typeof body.can_access_honors === "boolean") {
        updates.push("can_access_honors = ?");
        values.push(body.can_access_honors ? 1 : 0);
      }
      if (typeof body.verified === "boolean") {
        updates.push("verified = ?");
        values.push(body.verified ? 1 : 0);
      }

      if (updates.length === 0) {
        return NextResponse.json({ error: "لا توجد حقول للتحديث." }, { status: 400 });
      }

      const placeholders = body.studentIds.map(() => "?").join(",");
      await execSql(`UPDATE students SET ${updates.join(", ")} WHERE id IN (${placeholders})`, [
        ...values,
        ...body.studentIds,
      ]);

      return NextResponse.json({ ok: true, updatedCount: body.studentIds.length });
    }

    if (!body.studentId) {
      return NextResponse.json({ error: "معرّف الطالب مطلوب." }, { status: 400 });
    }

    const existing = await queryOne<StudentRecord>("SELECT * FROM students WHERE id = ?", [
      body.studentId,
    ]);
    if (!existing) {
      return NextResponse.json({ error: "الطالب غير موجود." }, { status: 404 });
    }

    const updates: string[] = [];
    const values: Array<string | number | null> = [];

    if (typeof body.can_access_details === "boolean") {
      updates.push("can_access_details = ?");
      values.push(body.can_access_details ? 1 : 0);
    }
    if (typeof body.can_access_honors === "boolean") {
      updates.push("can_access_honors = ?");
      values.push(body.can_access_honors ? 1 : 0);
    }
    if (typeof body.verified === "boolean") {
      updates.push("verified = ?");
      values.push(body.verified ? 1 : 0);
    }
    if (typeof body.university_id === "string") {
      updates.push("university_id = ?");
      values.push(body.university_id.trim() || null);
    }
    if (typeof body.phone === "string") {
      updates.push("phone = ?");
      values.push(body.phone.trim() || null);
    }
    if (body.regenerateCode) {
      updates.push("access_code = ?");
      values.push(generateRandomAccessCode(existing.gender));
    } else if (typeof body.customCode === "string" && body.customCode.trim()) {
      const cleanCode = body.customCode.trim().toUpperCase();
      const dup = await queryOne<{ id: number }>(
        "SELECT id FROM students WHERE UPPER(access_code) = ? AND id != ?",
        [cleanCode, body.studentId]
      );
      if (dup) {
        return NextResponse.json(
          { error: "رمز الدخول هذا مستخدم مسبقاً لطالب/عميل آخر." },
          { status: 409 }
        );
      }
      updates.push("access_code = ?");
      values.push(cleanCode);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "لا توجد تعديلات." }, { status: 400 });
    }

    values.push(body.studentId);
    await execSql(`UPDATE students SET ${updates.join(", ")} WHERE id = ?`, values);

    const updated = await queryOne<StudentRecord>("SELECT * FROM students WHERE id = ?", [
      body.studentId,
    ]);

    return NextResponse.json({ ok: true, student: updated });
  } catch (err) {
    console.error("Admin student update error:", err);
    return NextResponse.json({ error: "تعذر تحديث بيانات الطالب." }, { status: 500 });
  }
}
