import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { execSql, queryAll, queryOne, type VerificationRequestRecord } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const requests = await queryAll<VerificationRequestRecord>(
    `SELECT vr.*, s.full_name as student_name, s.access_code as access_code
     FROM verification_requests vr
     LEFT JOIN students s ON s.id = vr.student_id
     ORDER BY
       CASE vr.status WHEN 'pending' THEN 0 ELSE 1 END,
       vr.created_at DESC`
  );

  return NextResponse.json({ requests });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      requestId: number;
      action: "approve" | "reject";
      grantDetails?: boolean;
      grantHonors?: boolean;
    };

    const reqRow = await queryOne<VerificationRequestRecord>(
      "SELECT * FROM verification_requests WHERE id = ?",
      [body.requestId]
    );

    if (!reqRow) {
      return NextResponse.json({ error: "الطلب غير موجود." }, { status: 404 });
    }

    const newStatus = body.action === "approve" ? "approved" : "rejected";
    await execSql(
      `UPDATE verification_requests SET status = ?, reviewed_at = datetime('now') WHERE id = ?`,
      [newStatus, body.requestId]
    );

    if (body.action === "approve" && reqRow.student_id) {
      const grantDetails =
        typeof body.grantDetails === "boolean"
          ? body.grantDetails
            ? 1
            : 0
          : Number(reqRow.requested_details ?? 0);
      const grantHonors =
        typeof body.grantHonors === "boolean"
          ? body.grantHonors
            ? 1
            : 0
          : Number(reqRow.requested_honors ?? 0);

      await execSql(
        `UPDATE students
         SET verified = 1,
             university_id = CASE WHEN ? != '' AND ? != 'مسجل مسبقاً' THEN ? ELSE university_id END,
             phone = CASE WHEN ? != '' AND ? != 'غير محدد' THEN ? ELSE phone END,
             can_access_details = CASE WHEN ? = 1 THEN 1 ELSE can_access_details END,
             can_access_honors = CASE WHEN ? = 1 THEN 1 ELSE can_access_honors END
         WHERE id = ?`,
        [
          reqRow.university_id,
          reqRow.university_id,
          reqRow.university_id,
          reqRow.phone,
          reqRow.phone,
          reqRow.phone,
          grantDetails,
          grantHonors,
          Number(reqRow.student_id),
        ]
      );
    }

    return NextResponse.json({ ok: true, status: newStatus });
  } catch (err) {
    console.error("Verification review error:", err);
    return NextResponse.json({ error: "تعذر تحديث حالة الطلب." }, { status: 500 });
  }
}
