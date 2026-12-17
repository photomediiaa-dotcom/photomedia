import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { execSql, getSiteSettings, queryAll, queryOne, type ArchiveRecord, type StudentRecord } from "@/lib/db";
import { listFolderMedia } from "@/lib/drive";

export async function GET() {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const settings = await getSiteSettings();
  const vaultViewMode = settings.vault_view_mode === "classic" ? "classic" : "3d";
  const phonePromptMode =
    settings.portal_phone_prompt_mode === "off" || settings.portal_phone_prompt_mode === "required"
      ? settings.portal_phone_prompt_mode
      : "optional";

  // Fictional Demo Preview response with local sample images only (no real student data!)
  if (session.studentId === -1 || session.code === "PM-DEMO-2026") {
    const demoPersonal = [
      {
        fileId: "demo-1",
        name: "صورة معاينة — لحظة التخرج (1).jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1420000,
        modifiedTime: null,
        thumbnailUrl: "/portfolio/graduation-editorial.jpg",
        previewUrl: "/portfolio/graduation-editorial.jpg",
        downloadUrl: "/portfolio/graduation-editorial.jpg",
        isVideo: false,
      },
      {
        fileId: "demo-2",
        name: "صورة معاينة — عدسة سينمائية (2).jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1650000,
        modifiedTime: null,
        thumbnailUrl: "/portfolio/hero-cinema.jpg",
        previewUrl: "/portfolio/hero-cinema.jpg",
        downloadUrl: "/portfolio/hero-cinema.jpg",
        isVideo: false,
      },
      {
        fileId: "demo-3",
        name: "صورة معاينة — بورتريه استوديو (3).jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1210000,
        modifiedTime: null,
        thumbnailUrl: "/portfolio/commercial-studio.jpg",
        previewUrl: "/portfolio/commercial-studio.jpg",
        downloadUrl: "/portfolio/commercial-studio.jpg",
        isVideo: false,
      },
    ];
    const demoDetails = [
      {
        fileId: "demo-d1",
        name: "تفاصيل معاينة — أجواء الحفل (1).jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1580000,
        modifiedTime: null,
        thumbnailUrl: "/portfolio/event-documentary.jpg",
        previewUrl: "/portfolio/event-documentary.jpg",
        downloadUrl: "/portfolio/event-documentary.jpg",
        isVideo: false,
      },
      {
        fileId: "demo-d2",
        name: "تفاصيل معاينة — المسرح والإضاءة (2).jpg",
        mimeType: "image/jpeg",
        sizeBytes: 1490000,
        modifiedTime: null,
        thumbnailUrl: "/portfolio/graduation-editorial.jpg",
        previewUrl: "/portfolio/graduation-editorial.jpg",
        downloadUrl: "/portfolio/graduation-editorial.jpg",
        isVideo: false,
      },
    ];
    return NextResponse.json({
      authenticated: true,
      isDemo: true,
      vaultViewMode,
      student: {
        id: -1,
        full_name: "مستخدم تجريبي للمعاينة",
        gender: "boys",
        access_code: "PM-DEMO-2026",
        university_id: "DEMO-0000",
        phone: "770000000",
        verified: true,
        can_access_details: true,
        can_access_honors: false,
        personalDriveUrl: "#",
      },
      archive: {
        id: -1,
        title: "أرشيف معاينة افتراضي — بيانات وصور غير حقيقية",
        event_date: "2026-01-01",
        location: "عدن",
        detailsDriveUrl: null,
        honorsDriveUrl: null,
      },
      folders: {
        personal: { folderId: "demo", source: "cache", files: demoPersonal },
        details: { folderId: "demo-details", source: "cache", files: demoDetails },
        honors: null,
      },
    });
  }

  // Unified Special Account (Artist / Crew / Segment / Guest across multiple ceremonies)
  if (session.specialAccountId) {
    const acc = await queryOne<{
      id: number;
      name: string;
      role_category: string;
      access_code: string;
      phone: string | null;
    }>("SELECT * FROM special_accounts WHERE id = ?", [Number(session.specialAccountId)]);

    if (!acc) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const linkedFolders = await queryAll<{
      student_id: number;
      archive_id: number;
      archive_title: string;
      event_date: string | null;
      drive_folder_id: string;
      folder_name: string;
      is_joint: number;
    }>(
      `SELECT s.id AS student_id, s.archive_id, a.title AS archive_title, a.event_date,
              s.drive_folder_id, s.full_name AS folder_name, saf.is_joint
       FROM special_account_folders saf
       JOIN students s ON s.id = saf.student_id
       JOIN archives a ON a.id = s.archive_id
       WHERE saf.special_account_id = ?
       ORDER BY a.id DESC, saf.is_joint ASC`,
      [Number(acc.id)]
    );

    const eventGroups = await Promise.all(
      linkedFolders.map(async (lf) => {
        const media = await listFolderMedia(lf.drive_folder_id);
        return {
          groupKey: `${lf.archive_id}-${lf.student_id}`,
          archiveId: Number(lf.archive_id),
          archiveTitle: lf.is_joint
            ? `${lf.archive_title} (مشترك: ${lf.folder_name})`
            : lf.archive_title,
          isJoint: Boolean(lf.is_joint),
          folderName: lf.folder_name,
          eventDate: lf.event_date || "",
          folderId: lf.drive_folder_id,
          driveUrl: `https://drive.google.com/drive/folders/${lf.drive_folder_id}`,
          files: media.files,
        };
      })
    );

    const firstGroup = eventGroups[0];
    return NextResponse.json({
      authenticated: true,
      isSpecialAccount: true,
      vaultViewMode,
      phonePromptMode,
      showPhonePrompt: phonePromptMode !== "off" && !acc.phone,
      student: {
        id: -2,
        full_name: acc.name,
        gender: "boys",
        access_code: acc.access_code,
        university_id: acc.role_category,
        phone: acc.phone,
        verified: true,
        can_access_details: true,
        can_access_honors: false,
        personalDriveUrl: firstGroup?.driveUrl || "#",
      },
      archive: {
        id: firstGroup?.archiveId || 0,
        title: `أرشيف ${acc.name} (${eventGroups.length} حفلات / فعاليات)`,
        event_date: firstGroup?.eventDate || "",
        location: "عدن",
        detailsDriveUrl: null,
        honorsDriveUrl: null,
      },
      eventGroups,
      folders: {
        personal: {
          folderId: firstGroup?.folderId || "",
          source: "cache",
          files: firstGroup?.files || [],
        },
        details: null,
        honors: null,
      },
    });
  }

  const student = await queryOne<StudentRecord>("SELECT * FROM students WHERE id = ?", [
    session.studentId,
  ]);
  if (!student) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const archive = await queryOne<ArchiveRecord>("SELECT * FROM archives WHERE id = ?", [
    Number(student.archive_id),
  ]);
  if (!archive) {
    return NextResponse.json({ authenticated: false }, { status: 404 });
  }

  const personalMedia = await listFolderMedia(student.drive_folder_id);

  let detailsMedia: Awaited<ReturnType<typeof listFolderMedia>> | null = null;
  if (Number(student.can_access_details) === 1 && archive.details_folder_id) {
    detailsMedia = await listFolderMedia(archive.details_folder_id);
  }

  const honorsFolderId =
    student.gender === "boys" ? archive.boys_honors_folder_id : archive.girls_honors_folder_id;

  let honorsMedia: Awaited<ReturnType<typeof listFolderMedia>> | null = null;
  if (Number(student.can_access_honors) === 1 && honorsFolderId) {
    honorsMedia = await listFolderMedia(honorsFolderId);
  }

  return NextResponse.json({
    authenticated: true,
    vaultViewMode,
    phonePromptMode,
    showPhonePrompt: phonePromptMode !== "off" && !student.phone,
    student: {
      id: Number(student.id),
      full_name: student.full_name,
      gender: student.gender,
      access_code: student.access_code,
      university_id: student.university_id,
      phone: student.phone,
      verified: Boolean(student.verified),
      can_access_details: Boolean(student.can_access_details),
      can_access_honors: Boolean(student.can_access_honors),
      personalDriveUrl: `https://drive.google.com/drive/folders/${student.drive_folder_id}`,
    },
    archive: {
      id: Number(archive.id),
      title: archive.title,
      event_date: archive.event_date,
      location: archive.location,
      detailsDriveUrl:
        Boolean(student.can_access_details) && archive.details_folder_id
          ? `https://drive.google.com/drive/folders/${archive.details_folder_id}`
          : null,
      honorsDriveUrl:
        Boolean(student.can_access_honors) && honorsFolderId
          ? `https://drive.google.com/drive/folders/${honorsFolderId}`
          : null,
    },
    folders: {
      personal: { folderId: student.drive_folder_id, source: personalMedia.source, files: personalMedia.files },
      details: detailsMedia
        ? { folderId: archive.details_folder_id, source: detailsMedia.source, files: detailsMedia.files }
        : null,
      honors: honorsMedia
        ? { folderId: honorsFolderId, source: honorsMedia.source, files: honorsMedia.files }
        : null,
    },
  });
}

export async function POST(request: Request) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "يجب تسجيل الدخول أولاً." }, { status: 401 });
  }

  if (session.studentId === -1 || session.code === "PM-DEMO-2026") {
    return NextResponse.json({
      ok: true,
      message: "وضع المعاينة الافتراضي: تم اختبار طلب الصلاحية بنجاح (لا يتم حفظ بيانات تجريبية).",
    });
  }

  const body = (await request.json()) as {
    requestDetails?: boolean;
    requestHonors?: boolean;
    notes?: string;
  };

  const student = await queryOne<StudentRecord>("SELECT * FROM students WHERE id = ?", [
    session.studentId,
  ]);
  if (!student) {
    return NextResponse.json({ error: "السجل غير موجود." }, { status: 404 });
  }

  await execSql(
    `INSERT INTO verification_requests (
      archive_id, student_id, submitted_name, university_id, phone,
      notes, requested_details, requested_honors, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [
      Number(student.archive_id),
      Number(student.id),
      student.full_name,
      student.university_id || "مسجل مسبقاً",
      student.phone || "غير محدد",
      body.notes || "طلب صلاحية إضافية للمجلدات المشتركة",
      body.requestDetails ? 1 : 0,
      body.requestHonors ? 1 : 0,
    ]
  );

  return NextResponse.json({
    ok: true,
    message: "تم إرسال طلب الصلاحية إلى إدارة فوتوميديا بنجاح.",
  });
}

export async function PATCH(request: Request) {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "يجب تسجيل الدخول أولاً." }, { status: 401 });
  }

  const body = (await request.json()) as { phone?: string };
  const phone = (body.phone || "").trim();
  if (!phone || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ error: "يرجى إدخال رقم هاتف صحيح." }, { status: 400 });
  }

  if (session.studentId === -1 || session.code === "PM-DEMO-2026") {
    return NextResponse.json({ ok: true, message: "تم حفظ رقم الهاتف (وضع المعاينة)." });
  }

  if (session.specialAccountId) {
    await execSql("UPDATE special_accounts SET phone = ? WHERE id = ?", [
      phone,
      Number(session.specialAccountId),
    ]);
  } else {
    await execSql("UPDATE students SET phone = ? WHERE id = ?", [
      phone,
      Number(session.studentId),
    ]);
  }

  return NextResponse.json({ ok: true, message: "تم حفظ رقم واتسابك بنجاح ليصلك كل جديد!" });
}
