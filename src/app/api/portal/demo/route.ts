import { NextResponse } from "next/server";
import { queryOne, type StudentRecord } from "@/lib/db";

export async function GET() {
  const firstVerified = await queryOne<Pick<StudentRecord, "full_name" | "access_code">>(
    "SELECT full_name, access_code FROM students WHERE verified = 1 ORDER BY id ASC LIMIT 1"
  );

  if (!firstVerified) {
    return NextResponse.json({ code: "", nameHint: "" }, { status: 404 });
  }

  const firstWord = firstVerified.full_name.trim().split(/\s+/)[0] || firstVerified.full_name;
  return NextResponse.json({
    code: firstVerified.access_code,
    nameHint: firstWord,
  });
}
