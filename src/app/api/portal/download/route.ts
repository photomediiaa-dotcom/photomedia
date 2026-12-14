import { NextResponse } from "next/server";

function sanitizeFilename(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|\r\n]+/g, "_").trim();
  return cleaned || "photomedia-file.jpg";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const fileId = (searchParams.get("id") || "").trim();
  const rawName = searchParams.get("name") || "photomedia-photo.jpg";
  const filename = sanitizeFilename(rawName);

  if (!fileId || !/^[a-zA-Z0-9_-]{8,120}$/.test(fileId)) {
    return NextResponse.json({ error: "معرّف الملف غير صالح." }, { status: 400 });
  }

  const candidates: string[] = [];
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (apiKey) {
    candidates.push(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&key=${encodeURIComponent(apiKey)}`
    );
  }
  candidates.push(
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`,
    `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=s0`,
    `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w2400`
  );

  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        redirect: "follow",
      });
      if (!res.ok) continue;

      const contentType = (res.headers.get("content-type") || "application/octet-stream").toLowerCase();
      // Skip Google Drive HTML interstitial pages
      if (contentType.includes("text/html")) continue;

      const buf = await res.arrayBuffer();
      if (buf.byteLength < 512) continue;

      const encodedName = encodeURIComponent(filename);
      return new NextResponse(buf, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `attachment; filename="photomedia-file"; filename*=UTF-8''${encodedName}`,
          "Cache-Control": "private, max-age=3600",
        },
      });
    } catch {
      // Try next fallback URL
    }
  }

  return NextResponse.json(
    { error: "تعذر تنزيل الملف مباشرة حالياً. تأكد من صلاحية مشاركة الملف على Google Drive." },
    { status: 502 }
  );
}
