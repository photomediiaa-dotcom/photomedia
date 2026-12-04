import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  createSignedToken,
  getAdminPassword,
  getAdminSession,
} from "@/lib/auth";
import { execSql } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({ authenticated: Boolean(session) });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    const password = (body.password || "").trim();

    if (password !== getAdminPassword()) {
      return NextResponse.json({ error: "كلمة مرور الإدارة غير صحيحة." }, { status: 401 });
    }

    const sid = crypto.randomBytes(12).toString("hex");
    const ua = request.headers.get("user-agent") || "متصفح ويب";
    const deviceLabel = ua.includes("Mobile")
      ? "هاتف محمول — متصفح"
      : ua.includes("Windows")
        ? "Windows PC — متصفح ويب"
        : "جهاز كمبيوتر — متصفح ويب";
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    await execSql(
      `INSERT INTO admin_sessions (id, device_label, ip_address) VALUES (?, ?, ?)`,
      [sid, deviceLabel, ip]
    );

    const token = createSignedToken({ role: "admin", sid, iat: Date.now() });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_COOKIE);
  return response;
}
