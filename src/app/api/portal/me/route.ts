import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { execSql, queryOne, type ArchiveRecord, type StudentRecord } from "@/lib/db";
import { listFolderMedia } from "@/lib/drive";

export async function GET() {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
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
