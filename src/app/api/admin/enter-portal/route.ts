import { NextResponse } from "next/server";
import { createSignedToken, getAdminSession, STUDENT_COOKIE } from "@/lib/auth";
import { queryOne, type StudentRecord } from "@/lib/db";

export async function POST(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { studentId?: number };
    if (!body.studentId) {
      return NextResponse.json({ error: "معرّف الشخص مطلوب." }, { status: 400 });
    }

    const student = await queryOne<StudentRecord>("SELECT * FROM students WHERE id = ?", [
      Number(body.studentId),
    ]);
    if (!student) {
      return NextResponse.json({ error: "السجل غير موجود." }, { status: 404 });
    }

    const token = createSignedToken({
      studentId: Number(student.id),
      archiveId: Number(student.archive_id),
      code: student.access_code,
      iat: Date.now(),
    });

    const response = NextResponse.json({ ok: true, redirect: "/portal" });
    response.cookies.set(STUDENT_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (err) {
    console.error("Admin enter portal error:", err);
    return NextResponse.json({ error: "تعذر فتح الأرشيف." }, { status: 500 });
  }
}
