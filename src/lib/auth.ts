import crypto from "node:crypto";
import { cookies } from "next/headers";

const SECRET = process.env.SESSION_SECRET || "photomedia-aden-studio-secret-2026";
export const ADMIN_COOKIE = "pm_admin_session";
export const STUDENT_COOKIE = "pm_student_session";

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function createSignedToken(data: Record<string, unknown>): string {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  const sig = sign(payload);
  return `${payload}.${sig}`;
}

export function verifySignedToken<T>(token: string | undefined): T | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ role: "admin"; iat: number } | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  const parsed = verifySignedToken<{ role: "admin"; iat: number }>(token);
  if (!parsed || parsed.role !== "admin") return null;
  return parsed;
}

export async function getStudentSession(): Promise<{
  studentId: number;
  archiveId: number;
  code: string;
  specialAccountId?: number;
} | null> {
  const store = await cookies();
  const token = store.get(STUDENT_COOKIE)?.value;
  const parsed = verifySignedToken<{
    studentId: number;
    archiveId: number;
    code: string;
    specialAccountId?: number;
  }>(token);
  if (!parsed || typeof parsed.studentId !== "number") return null;
  return parsed;
}

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "photomedia2026";
}
