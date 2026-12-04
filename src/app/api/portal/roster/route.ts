import { NextResponse } from "next/server";
import { queryAll } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();

  if (q.length < 3) {
    return NextResponse.json({ students: [] });
  }

  const students = await queryAll(
    `SELECT id, full_name, gender FROM students
     WHERE full_name LIKE ?
     ORDER BY full_name ASC LIMIT 8`,
    [`%${q}%`]
  );

  return NextResponse.json({ students });
}
