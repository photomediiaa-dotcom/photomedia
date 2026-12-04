import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { execSql, queryAll } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const [reviews, favorites, sessions] = await Promise.all([
    queryAll("SELECT * FROM reviews ORDER BY id DESC"),
    queryAll("SELECT * FROM favorite_submissions ORDER BY id DESC"),
    queryAll("SELECT * FROM admin_sessions ORDER BY created_at DESC"),
  ]);

  return NextResponse.json({ reviews, favorites, sessions });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const body = (await request.json()) as {
    action: "toggleReview" | "revokeSession" | "revokeAllOtherSessions" | "toggleWatermark";
    reviewId?: number;
    isPublished?: boolean;
    sessionId?: string;
    archiveId?: number;
    watermarkMode?: boolean;
  };

  if (body.action === "toggleReview" && body.reviewId) {
    await execSql("UPDATE reviews SET is_published = ? WHERE id = ?", [
      body.isPublished ? 1 : 0,
      body.reviewId,
    ]);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "revokeSession" && body.sessionId) {
    await execSql("DELETE FROM admin_sessions WHERE id = ?", [body.sessionId]);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "revokeAllOtherSessions") {
    await execSql(
      "DELETE FROM admin_sessions WHERE id NOT IN (SELECT id FROM admin_sessions ORDER BY created_at DESC LIMIT 1)"
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === "toggleWatermark" && body.archiveId) {
    await execSql("UPDATE archives SET watermark_mode = ? WHERE id = ?", [
      body.watermarkMode ? 1 : 0,
      body.archiveId,
    ]);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "إجراء غير معروف." }, { status: 400 });
}
