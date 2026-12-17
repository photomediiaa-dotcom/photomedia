import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { ensureDb, execSql, queryAll, queryOne, syncSpecialAccountsInternal } from "@/lib/db";

interface SpecialAccountRow {
  id: number;
  name: string;
  norm_name: string;
  role_category: "artist" | "crew" | "segment" | "guest";
  access_code: string;
  phone: string | null;
  is_active: number;
}

interface LinkedFolderRow {
  student_id: number;
  special_account_id: number;
  archive_id: number;
  archive_title: string;
  event_date: string | null;
  drive_folder_id: string;
  folder_name: string;
  is_joint: number;
}

function genSpecialCode(cat: string): string {
  const prefix = cat === "crew" ? "CRW" : cat === "artist" ? "ART" : cat === "guest" ? "GST" : "SEG";
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PM-${prefix}-${Math.floor(100 + Math.random() * 900)}-${rand}`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const accounts = await queryAll<SpecialAccountRow>(
    "SELECT * FROM special_accounts ORDER BY role_category ASC, name ASC"
  );

  const links = await queryAll<LinkedFolderRow>(
    `SELECT s.id AS student_id, saf.special_account_id, s.archive_id, a.title AS archive_title,
            a.event_date, s.drive_folder_id, s.full_name AS folder_name, saf.is_joint
     FROM special_account_folders saf
     JOIN students s ON s.id = saf.student_id
     JOIN archives a ON a.id = s.archive_id
     ORDER BY a.id DESC, saf.is_joint ASC`
  );

  const byAcc = new Map<number, LinkedFolderRow[]>();
  for (const l of links) {
    const arr = byAcc.get(Number(l.special_account_id)) || [];
    arr.push(l);
    byAcc.set(Number(l.special_account_id), arr);
  }

  const items = accounts.map((a) => ({
    ...a,
    id: Number(a.id),
    folders: byAcc.get(Number(a.id)) || [],
  }));

  return NextResponse.json({ accounts: items });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action?: "sync" | "create";
      name?: string;
      role_category?: "artist" | "crew" | "segment" | "guest";
      customCode?: string;
      phone?: string;
    };

    if (body.action === "sync") {
      const client = await ensureDb();
      const added = await syncSpecialAccountsInternal(client);
      return NextResponse.json({
        ok: true,
        added,
        message: added > 0 ? `تم فرز وإضافة ${added} حساب جديد بنجاح.` : "جميع المجلدات مفروزة ومحدّثة بالفعل.",
      });
    }

    const name = (body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "الاسم مطلوب." }, { status: 400 });
    }
    const cat = body.role_category || "artist";
    const norm = name
      .trim()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ")
      .toLowerCase();

    const accessCode = (body.customCode || "").trim().toUpperCase() || genSpecialCode(cat);

    const dup = await queryOne<{ id: number }>(
      "SELECT id FROM special_accounts WHERE UPPER(access_code) = ? OR norm_name = ?",
      [accessCode, norm]
    );
    if (dup) {
      return NextResponse.json({ error: "الاسم أو رمز الدخول موجود مسبقاً." }, { status: 409 });
    }

    const res = await execSql(
      `INSERT INTO special_accounts (name, norm_name, role_category, access_code, phone)
       VALUES (?, ?, ?, ?, ?)`,
      [name, norm, cat, accessCode, (body.phone || "").trim() || null]
    );

    return NextResponse.json({
      ok: true,
      id: Number(res.lastInsertRowid),
      access_code: accessCode,
      message: `تم إنشاء حساب «${name}» برمز ${accessCode}`,
    });
  } catch (err) {
    console.error("Special accounts POST error:", err);
    return NextResponse.json({ error: "تعذر تنفيذ العملية." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: number;
      regenerateCode?: boolean;
      customCode?: string;
      role_category?: "artist" | "crew" | "segment" | "guest";
      phone?: string;
    };

    if (!body.id) {
      return NextResponse.json({ error: "معرّف الحساب مطلوب." }, { status: 400 });
    }

    const existing = await queryOne<SpecialAccountRow>("SELECT * FROM special_accounts WHERE id = ?", [
      Number(body.id),
    ]);
    if (!existing) {
      return NextResponse.json({ error: "الحساب غير موجود." }, { status: 404 });
    }

    const updates: string[] = [];
    const values: Array<string | number | null> = [];

    if (body.regenerateCode) {
      updates.push("access_code = ?");
      values.push(genSpecialCode(body.role_category || existing.role_category));
    } else if (body.customCode && body.customCode.trim()) {
      updates.push("access_code = ?");
      values.push(body.customCode.trim().toUpperCase());
    }

    if (body.role_category) {
      updates.push("role_category = ?");
      values.push(body.role_category);
    }
    if (typeof body.phone === "string") {
      updates.push("phone = ?");
      values.push(body.phone.trim() || null);
    }

    if (updates.length > 0) {
      values.push(Number(body.id));
      await execSql(`UPDATE special_accounts SET ${updates.join(", ")} WHERE id = ?`, values);
    }

    const updated = await queryOne<SpecialAccountRow>("SELECT * FROM special_accounts WHERE id = ?", [
      Number(body.id),
    ]);
    return NextResponse.json({ ok: true, account: updated });
  } catch (err) {
    console.error("Special accounts PATCH error:", err);
    return NextResponse.json({ error: "تعذر التحديث." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id") || 0);
  if (!id) return NextResponse.json({ error: "معرّف غير صالح." }, { status: 400 });

  await execSql("UPDATE students SET special_account_id = NULL WHERE special_account_id = ?", [id]);
  await execSql("DELETE FROM special_accounts WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
