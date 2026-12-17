import { NextResponse } from "next/server";
import { execSql, getSiteSettings, queryOne, type StudentRecord } from "@/lib/db";
import { createSignedToken, STUDENT_COOKIE } from "@/lib/auth";

function normalizeArabic(text: string): string {
  return text
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      accessCode?: string;
      fullName?: string;
      phone?: string;
    };

    const code = (body.accessCode || "").trim().toUpperCase();
    const fullName = (body.fullName || "").trim();
    const phone = (body.phone || "").trim();

    if (!code) {
      return NextResponse.json({ error: "يرجى إدخال رمز الدخول الخاص بك." }, { status: 400 });
    }

    const settings = await getSiteSettings();
    const loginMode = settings.portal_login_mode || "identity_students_code_specials";

    // Special isolated fictional Demo Preview account (zero real student data)
    if (code === "PM-DEMO-2026") {
      const token = createSignedToken({
        studentId: -1,
        archiveId: -1,
        code: "PM-DEMO-2026",
        demoName: fullName || "مستخدم تجريبي للمعاينة",
        iat: Date.now(),
      });
      const response = NextResponse.json({ ok: true, demo: true });
      response.cookies.set(STUDENT_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 6,
      });
      return response;
    }

    // Check unified Special Accounts (Artists / Crew / Segments / Guests across all ceremonies)
    const specialAcc = await queryOne<{
      id: number;
      name: string;
      role_category: string;
      access_code: string;
    }>("SELECT id, name, role_category, access_code FROM special_accounts WHERE UPPER(access_code) = ?", [
      code,
    ]);

    if (specialAcc) {
      if (loginMode === "code_and_identity") {
        if (!fullName || fullName.length < 2) {
          return NextResponse.json({ error: "يرجى إدخال الاسم لتأكيد الهوية." }, { status: 400 });
        }
        const normInput = normalizeArabic(fullName);
        const normStored = normalizeArabic(specialAcc.name);
        const tokens = normStored.split(" ").filter((t) => t.length >= 2);
        const matchesSpecial =
          normStored.includes(normInput) ||
          normInput.includes(normStored) ||
          tokens.some((t) => t.length >= 3 && normInput.includes(t));

        if (!matchesSpecial) {
          return NextResponse.json(
            { error: "الاسم المدخل لا يطابق اسم الفنان أو الفريق صاحب الرمز." },
            { status: 401 }
          );
        }
      }

      if (phone && phone.replace(/\D/g, "").length >= 7) {
        await execSql(
          "UPDATE special_accounts SET phone = COALESCE(NULLIF(?, ''), phone) WHERE id = ?",
          [phone, Number(specialAcc.id)]
        );
      }

      const token = createSignedToken({
        studentId: -2,
        archiveId: 0,
        specialAccountId: Number(specialAcc.id),
        code: specialAcc.access_code,
        iat: Date.now(),
      });
      const response = NextResponse.json({ ok: true, special: true });
      response.cookies.set(STUDENT_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }

    const student = await queryOne<StudentRecord>(
      "SELECT * FROM students WHERE UPPER(access_code) = ?",
      [code]
    );

    if (!student) {
      return NextResponse.json(
        { error: "رمز الدخول غير صحيح. تأكد من الرمز أو قدّم طلب توثيق جديد." },
        { status: 401 }
      );
    }

    const isSpecialStudentRow = student.member_type && student.member_type !== "student";
    const requireIdentity =
      loginMode === "code_and_identity" ||
      (loginMode === "identity_students_code_specials" && !isSpecialStudentRow);

    if (requireIdentity) {
      if (!fullName || fullName.length < 2) {
        return NextResponse.json(
          { error: "يرجى إدخال اسمك الثلاثي أو الرباعي لتأكيد الهوية." },
          { status: 400 }
        );
      }
      if (!phone || phone.replace(/\D/g, "").length < 7) {
        return NextResponse.json(
          { error: "يرجى إدخال رقم هاتفك الصحيح لتأكيد الدخول." },
          { status: 400 }
        );
      }

      const normInput = normalizeArabic(fullName);
      const normStored = normalizeArabic(student.full_name);
      const firstToken = normStored.split(" ")[0] || "";
      const matchesName =
        normStored.includes(normInput) ||
        normInput.includes(firstToken) ||
        normInput.split(" ").some((t) => t.length >= 3 && normStored.includes(t));

      if (!matchesName) {
        return NextResponse.json(
          { error: "الاسم المدخل لا يطابق صاحب رمز الدخول. يرجى التحقق من الاسم الثلاثي." },
          { status: 401 }
        );
      }
    }

    if (!student.activated_at) {
      await execSql(
        `UPDATE students
         SET activated_name = COALESCE(NULLIF(?, ''), full_name), phone = COALESCE(NULLIF(?, ''), phone), activated_at = datetime('now'), verified = 1
         WHERE id = ?`,
        [fullName, phone, Number(student.id)]
      );
    }

    const token = createSignedToken({
      studentId: Number(student.id),
      archiveId: Number(student.archive_id),
      code: student.access_code,
      iat: Date.now(),
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(STUDENT_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error("Portal login error:", err);
    return NextResponse.json({ error: "حدث خطأ أثناء تسجيل الدخول." }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(STUDENT_COOKIE);
  return response;
}
