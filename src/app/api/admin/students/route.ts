import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { execSql, generateRandomAccessCode, queryAll, queryOne, type StudentRecord } from "@/lib/db";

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
