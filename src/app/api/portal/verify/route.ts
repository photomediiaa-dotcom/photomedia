import { NextResponse } from "next/server";
import { execSql } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const archiveId = Number(formData.get("archiveId") || 1);
    const studentIdRaw = formData.get("studentId");
    const studentId = studentIdRaw ? Number(studentIdRaw) : null;
    const occasionType = String(formData.get("occasionType") || "graduation").trim();
    const submittedName = String(formData.get("submittedName") || "").trim();
    const batchName = String(formData.get("batchName") || "").trim();
    const major = String(formData.get("major") || "").trim();
    const university = String(formData.get("university") || "").trim();
    const gradDate = String(formData.get("gradDate") || "").trim();
    const universityIdRaw = String(formData.get("universityId") || "").trim();
    const occasionLabel =
      occasionType === "wedding"
        ? "زفاف"
        : occasionType === "ad"
          ? "إعلان تجاري"
          : occasionType === "coverage"
            ? "تغطية فعالية / مشروع"
            : "تخرج";
    const universityId = universityIdRaw || `طلب ${occasionLabel}`;
    const phone = String(formData.get("phone") || "").trim();
    const notesRaw = String(formData.get("notes") || "").trim();
    const notes = `[${occasionLabel}]${notesRaw ? ` ${notesRaw}` : ""}`;
    const requestedDetails = formData.get("requestedDetails") === "true" ? 1 : 0;
    const requestedHonors = formData.get("requestedHonors") === "true" ? 1 : 0;
    const proofFile = formData.get("proofImage") as File | null;

    if (!submittedName || !phone) {
      return NextResponse.json(
        { error: "يرجى تعبئة الاسم الكامل ورقم الجوال." },
        { status: 400 }
      );
    }

    // Store proof image as Base64 data URI directly in Turso so it works 100% on Vercel serverless!
    let proofImagePath: string | null = null;
    if (proofFile && proofFile.size > 0) {
      if (proofFile.size > 1.5 * 1024 * 1024) {
        return NextResponse.json(
          { error: "حجم صورة الإثبات يجب ألا يتجاوز 1.5 ميجابايت." },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await proofFile.arrayBuffer());
      const mime = proofFile.type || "image/jpeg";
      proofImagePath = `data:${mime};base64,${buffer.toString("base64")}`;
    }

    const res = await execSql(
      `INSERT INTO verification_requests (
        archive_id, student_id, submitted_name, batch_name, major, university, grad_date,
        university_id, phone, proof_image_path, notes, requested_details, requested_honors, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        archiveId,
        studentId,
        submittedName,
        batchName || null,
        major || null,
        university || null,
        gradDate || null,
        universityId,
        phone,
        proofImagePath,
        notes || null,
        requestedDetails,
        requestedHonors,
      ]
    );

    return NextResponse.json({
      ok: true,
      requestId: Number(res.lastInsertRowid),
      message:
        "تم استلام طلب التحقق بنجاح. سيقوم فريق فوتوميديا بمراجعته وإرسال رمز الدخول إليك عبر الواتساب.",
    });
  } catch (err) {
    console.error("Verification submit error:", err);
    return NextResponse.json({ error: "تعذر إرسال طلب التحقق حالياً." }, { status: 500 });
  }
}
