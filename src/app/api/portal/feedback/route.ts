import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { execSql, queryOne, type StudentRecord } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const session = await getStudentSession();
    const body = (await request.json()) as {
      type: "review" | "favorites";
      stars?: number;
      comment?: string;
      files?: string[];
    };

    if (session && (session.studentId === -1 || session.code === "PM-DEMO-2026")) {
      return NextResponse.json({
        ok: true,
        message: "وضع المعاينة الافتراضي: تم اختبار الإرسال بنجاح (لا يتم حفظ بيانات تجريبية في قاعدة البيانات).",
      });
    }

    let studentName = "عميل فوتوميديا";
    let archiveTitle = "أرشيف فوتوميديا";
    let studentId: number | null = null;

    if (session) {
      const s = await queryOne<StudentRecord & { archive_title: string }>(
        `SELECT s.*, a.title as archive_title
         FROM students s JOIN archives a ON a.id = s.archive_id
         WHERE s.id = ?`,
        [session.studentId]
      );
      if (s) {
        studentId = Number(s.id);
        studentName = s.activated_name || s.full_name;
        archiveTitle = s.archive_title;
      }
    }

    if (body.type === "review") {
      const comment = (body.comment || "").trim();
      const stars = Math.min(5, Math.max(1, Number(body.stars || 5)));
      if (!comment) {
        return NextResponse.json({ error: "يرجى كتابة رأيك أو ملاحظتك." }, { status: 400 });
      }
      await execSql(
        `INSERT INTO reviews (student_id, author_name, author_role, stars, comment, is_published)
         VALUES (?, ?, ?, ?, ?, 0)`,
        [studentId, studentName, archiveTitle, stars, comment]
      );
      return NextResponse.json({ ok: true, message: "شكراً لتقييمك! وصل رأيك إلى فريق فوتوميديا." });
    }

    if (body.type === "favorites") {
      const files = Array.isArray(body.files) ? body.files : [];
      if (files.length === 0) {
        return NextResponse.json({ error: "اختر ملفاً واحداً على الأقل." }, { status: 400 });
      }
      await execSql(
        `INSERT INTO favorite_submissions (student_id, student_name, archive_title, files_json)
         VALUES (?, ?, ?, ?)`,
        [studentId, studentName, archiveTitle, JSON.stringify(files)]
      );
      return NextResponse.json({
        ok: true,
        message: `تم إرسال ${files.length} ملفات مختارة للألبوم إلى إدارة فوتوميديا.`,
      });
    }

    return NextResponse.json({ error: "نوع الطلب غير صالح." }, { status: 400 });
  } catch (err) {
    console.error("Portal feedback error:", err);
    return NextResponse.json({ error: "تعذر حفظ الإرسال." }, { status: 500 });
  }
}
