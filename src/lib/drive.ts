import { google } from "googleapis";
import { execSql, generateRandomAccessCode, queryAll, queryOne } from "./db";

export interface DriveMediaItem {
  fileId: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  modifiedTime: string | null;
  thumbnailUrl: string;
  previewUrl: string;
  downloadUrl: string;
  isVideo: boolean;
}

export interface DriveEntry {
  id: string;
  name: string;
  isFolder: boolean;
  mimeType: string;
}

export function extractDriveFolderId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/folders\/([a-zA-Z0-9_-]+)/);
  if (match?.[1]) return match[1];
  const idParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParam?.[1]) return idParam[1];
  return trimmed;
}

function getGoogleDriveClient() {
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;

  if (serviceAccountJson) {
    try {
      const credentials = JSON.parse(serviceAccountJson);
      const auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/drive.readonly"],
      });
      return google.drive({ version: "v3", auth });
    } catch (err) {
      console.error("Invalid GOOGLE_SERVICE_ACCOUNT_JSON:", err);
    }
  }

  if (apiKey) {
    return google.drive({ version: "v3", auth: apiKey });
  }

  return null;
}

export function isDriveApiConfigured(): boolean {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_DRIVE_API_KEY);
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

function guessMimeFromName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith(".mp4") || lower.endsWith(".mov") || lower.endsWith(".webm") || lower.endsWith(".mkv")) {
    return "video/mp4";
  }
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

/**
 * Fallback parser for public Google Drive folders ("Anyone with the link can view")
 * using Google's official embedded folder view when no API key is configured.
 */
async function listPublicFolderEntries(folderId: string): Promise<DriveEntry[]> {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const html = await res.text();
  const entries: DriveEntry[] = [];
  const seen = new Set<string>();

  // Match folder & file links inside flip-entry blocks
  const entryRegex =
    /<a[^>]+href="https:\/\/drive\.google\.com\/(?:drive\/folders\/|file\/d\/)([a-zA-Z0-9_-]+)[^"]*"[^>]*>[\s\S]*?<div[^>]+class="flip-entry-title"[^>]*>([\s\S]*?)<\/div>/g;

  let m: RegExpExecArray | null;
  while ((m = entryRegex.exec(html)) !== null) {
    const id = m[1];
    const name = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ""));
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    const fullMatch = m[0];
    const isFolder = fullMatch.includes("/drive/folders/");
    entries.push({
      id,
      name,
      isFolder,
      mimeType: isFolder ? "application/vnd.google-apps.folder" : guessMimeFromName(name),
    });
  }

  return entries;
}

export async function listAllFolderEntries(folderId: string): Promise<{
  source: "api" | "public";
  entries: DriveEntry[];
}> {
  const drive = getGoogleDriveClient();
  if (drive) {
    try {
      const entries: DriveEntry[] = [];
      let pageToken: string | undefined;
      do {
        const res = await drive.files.list({
          q: `'${folderId}' in parents and trashed = false`,
          fields: "nextPageToken, files(id, name, mimeType)",
          pageSize: 100,
          pageToken,
          orderBy: "name",
        });
        for (const f of res.data.files ?? []) {
          if (!f.id || !f.name) continue;
          const mime = f.mimeType || "application/octet-stream";
          entries.push({
            id: f.id,
            name: f.name,
            isFolder: mime === "application/vnd.google-apps.folder",
            mimeType: mime,
          });
        }
        pageToken = res.data.nextPageToken ?? undefined;
      } while (pageToken);
      return { source: "api", entries };
    } catch (err) {
      console.error("Drive API listAllFolderEntries failed, trying public view:", err);
    }
  }

  const pub = await listPublicFolderEntries(folderId);
  return { source: "public", entries: pub };
}

export async function listFolderMedia(folderId: string): Promise<{
  source: "live" | "cache";
  files: DriveMediaItem[];
}> {
  const drive = getGoogleDriveClient();

  if (drive) {
    try {
      const items: DriveMediaItem[] = [];
      let pageToken: string | undefined;

      do {
        const res = await drive.files.list({
          q: `'${folderId}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'`,
          fields: "nextPageToken, files(id, name, mimeType, size, modifiedTime, thumbnailLink)",
          pageSize: 100,
          pageToken,
          orderBy: "name",
        });

        for (const f of res.data.files ?? []) {
          if (!f.id || !f.name) continue;
          const mime = f.mimeType || "application/octet-stream";
          const isVideo = mime.startsWith("video/");
          const thumb =
            f.thumbnailLink?.replace("=s220", "=s1200") ||
            `https://drive.google.com/thumbnail?id=${f.id}&sz=w1000`;

          items.push({
            fileId: f.id,
            name: f.name,
            mimeType: mime,
            sizeBytes: Number(f.size ?? 0),
            modifiedTime: f.modifiedTime ?? null,
            thumbnailUrl: thumb,
            previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
            downloadUrl: `https://drive.google.com/uc?export=download&id=${f.id}`,
            isVideo,
          });
        }

        pageToken = res.data.nextPageToken ?? undefined;
      } while (pageToken);

      for (const item of items) {
        await execSql(
          `INSERT INTO drive_files_cache (folder_id, file_id, name, mime_type, size_bytes, modified_time, thumbnail_url)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(folder_id, file_id) DO UPDATE SET
             name = excluded.name,
             mime_type = excluded.mime_type,
             size_bytes = excluded.size_bytes,
             modified_time = excluded.modified_time,
             thumbnail_url = excluded.thumbnail_url`,
          [
            folderId,
            item.fileId,
            item.name,
            item.mimeType,
            item.sizeBytes,
            item.modifiedTime,
            item.thumbnailUrl,
          ]
        );
      }

      return { source: "live", files: items };
    } catch (err) {
      console.error("Google Drive API error, falling back to cache:", err);
    }
  }

  const cached = await queryAll<{
    file_id: string;
    name: string;
    mime_type: string;
    size_bytes: number;
    modified_time: string | null;
    thumbnail_url: string | null;
  }>(
    `SELECT file_id, name, mime_type, size_bytes, modified_time, thumbnail_url
     FROM drive_files_cache WHERE folder_id = ? ORDER BY name ASC`,
    [folderId]
  );

  if (cached.length > 0) {
    const files: DriveMediaItem[] = cached.map((f) => ({
      fileId: f.file_id,
      name: f.name,
      mimeType: f.mime_type,
      sizeBytes: Number(f.size_bytes ?? 0),
      modifiedTime: f.modified_time,
      thumbnailUrl:
        f.thumbnail_url || `https://drive.google.com/thumbnail?id=${f.file_id}&sz=w1000`,
      previewUrl: `https://drive.google.com/file/d/${f.file_id}/preview`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${f.file_id}`,
      isVideo: f.mime_type.startsWith("video/"),
    }));
    return { source: "cache", files };
  }

  // Try live public folder view if cache is empty
  const pubEntries = await listPublicFolderEntries(folderId);
  const pubFiles = pubEntries.filter((e) => !e.isFolder);
  const items: DriveMediaItem[] = pubFiles.map((f) => ({
    fileId: f.id,
    name: f.name,
    mimeType: f.mimeType,
    sizeBytes: 0,
    modifiedTime: null,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${f.id}&sz=w1000`,
    previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${f.id}`,
    isVideo: f.mimeType.startsWith("video/"),
  }));

  for (const item of items) {
    await execSql(
      `INSERT INTO drive_files_cache (folder_id, file_id, name, mime_type, size_bytes, modified_time, thumbnail_url)
       VALUES (?, ?, ?, ?, 0, NULL, ?)
       ON CONFLICT(folder_id, file_id) DO UPDATE SET
         name = excluded.name,
         mime_type = excluded.mime_type,
         thumbnail_url = excluded.thumbnail_url`,
      [folderId, item.fileId, item.name, item.mimeType, item.thumbnailUrl]
    );
  }

  return { source: items.length > 0 ? "live" : "cache", files: items };
}

export async function listSubfolders(folderId: string): Promise<Array<{ id: string; name: string }>> {
  const { entries } = await listAllFolderEntries(folderId);
  return entries.filter((e) => e.isFolder).map((e) => ({ id: e.id, name: e.name }));
}

async function cacheMediaEntries(folderId: string, entries: DriveEntry[]): Promise<number> {
  const media = entries.filter((e) => !e.isFolder);
  for (const f of media) {
    const thumb = `https://drive.google.com/thumbnail?id=${f.id}&sz=w1000`;
    await execSql(
      `INSERT INTO drive_files_cache (folder_id, file_id, name, mime_type, size_bytes, modified_time, thumbnail_url)
       VALUES (?, ?, ?, ?, 0, NULL, ?)
       ON CONFLICT(folder_id, file_id) DO UPDATE SET
         name = excluded.name,
         mime_type = excluded.mime_type,
         thumbnail_url = excluded.thumbnail_url`,
      [folderId, f.id, f.name, f.mimeType, thumb]
    );
  }
  return media.length;
}

async function insertStudentIfMissing(
  archiveId: number,
  fullName: string,
  gender: "boys" | "girls",
  driveFolderId: string,
  memberType: "student" | "artist" | "segment" | "guest" = "student"
): Promise<boolean> {
  const exists = await queryOne<{ id: number }>(
    "SELECT id FROM students WHERE archive_id = ? AND drive_folder_id = ?",
    [archiveId, driveFolderId]
  );
  if (exists) return false;
  const baseCode = generateRandomAccessCode(gender);
  const code =
    memberType === "artist"
      ? baseCode.replace(/^PM-[BG]/, "PM-ART")
      : memberType === "guest"
        ? baseCode.replace(/^PM-[BG]/, "PM-GST")
        : memberType === "segment"
          ? baseCode.replace(/^PM-[BG]/, "PM-SEG")
          : baseCode;
  await execSql(
    `INSERT INTO students (archive_id, full_name, gender, member_type, drive_folder_id, access_code)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [archiveId, fullName.trim(), gender, memberType, driveFolderId, code]
  );
  return true;
}

/**
 * Analyzes a Google Drive folder URL/ID: detects Details (including Artist/Segment/Guest subfolders),
 * Boys/Girls, Honors, individual student/client subfolders, and caches direct photo/video files.
 */
export async function analyzeAndSyncDriveArchive(
  archiveId: number,
  rootFolderId: string
): Promise<{
  source: "api" | "public";
  syncedStudents: number;
  syncedFiles: number;
  foundDetails: boolean;
}> {
  const { source, entries } = await listAllFolderEntries(rootFolderId);
  let syncedStudents = 0;
  let syncedFiles = await cacheMediaEntries(rootFolderId, entries);
  let foundDetails = false;

  const folders = entries.filter((e) => e.isFolder);

  for (const f of folders) {
    const nameLower = f.name.toLowerCase();
    if (f.name.includes("تفاصيل") || nameLower.includes("detail")) {
      foundDetails = true;
      await execSql("UPDATE archives SET details_folder_id = ? WHERE id = ?", [f.id, archiveId]);
      const detEntries = await listAllFolderEntries(f.id);
      syncedFiles += await cacheMediaEntries(f.id, detEntries.entries);
      // Also analyze Artist / Segment / Guest subfolders inside تفاصيل
      for (const sub of detEntries.entries.filter((c) => c.isFolder)) {
        const isArtist =
          sub.name.includes("فنان") ||
          sub.name.includes("مقدم") ||
          sub.name.includes("عازف") ||
          sub.name.includes("فرقة") ||
          sub.name.includes("غنائي");
        const isGuest =
          sub.name.includes("ضيوف") || sub.name.includes("حضور") || sub.name.includes("أهالي");
        const mType = isArtist ? "artist" : isGuest ? "guest" : "segment";
        const added = await insertStudentIfMissing(archiveId, sub.name, "boys", sub.id, mType);
        if (added) syncedStudents++;
        const subFiles = await listAllFolderEntries(sub.id);
        syncedFiles += await cacheMediaEntries(sub.id, subFiles.entries);
      }
    } else if (
      f.name.includes("أولاد") ||
      f.name.includes("اولاد") ||
      f.name.includes("شباب") ||
      f.name.includes("بنات") ||
      f.name.includes("طالبات")
    ) {
      const gender: "boys" | "girls" =
        f.name.includes("بنات") || f.name.includes("طالبات") ? "girls" : "boys";
      const childRes = await listAllFolderEntries(f.id);
      syncedFiles += await cacheMediaEntries(f.id, childRes.entries);
      for (const child of childRes.entries.filter((c) => c.isFolder)) {
        if (child.name.includes("تكريم عام") || child.name.includes("مشترك")) {
          const col = gender === "boys" ? "boys_honors_folder_id" : "girls_honors_folder_id";
          await execSql(`UPDATE archives SET ${col} = ? WHERE id = ?`, [child.id, archiveId]);
        } else {
          const added = await insertStudentIfMissing(archiveId, child.name, gender, child.id);
          if (added) syncedStudents++;
        }
      }
    } else if (f.name.includes("تكريم عام") || f.name.includes("مشترك")) {
      await execSql("UPDATE archives SET boys_honors_folder_id = ? WHERE id = ?", [f.id, archiveId]);
    } else {
      const added = await insertStudentIfMissing(archiveId, f.name, "boys", f.id);
      if (added) syncedStudents++;
    }
  }

  return { source, syncedStudents, syncedFiles, foundDetails };
}
