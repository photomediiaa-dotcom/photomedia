import { google } from "googleapis";
import { execSql, queryAll } from "./db";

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

export async function listSubfolders(folderId: string): Promise<
  Array<{ id: string; name: string }>
> {
  const drive = getGoogleDriveClient();
  if (!drive) {
    throw new Error(
      "لم يتم إعداد مفاتيح Google Drive API بعد. أضف GOOGLE_SERVICE_ACCOUNT_JSON أو GOOGLE_DRIVE_API_KEY."
    );
  }

  const folders: Array<{ id: string; name: string }> = [];
  let pageToken: string | undefined;

  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false and mimeType = 'application/vnd.google-apps.folder'`,
      fields: "nextPageToken, files(id, name)",
      pageSize: 100,
      pageToken,
      orderBy: "name",
    });

    for (const f of res.data.files ?? []) {
      if (f.id && f.name) {
        folders.push({ id: f.id, name: f.name });
      }
    }
    pageToken = res.data.nextPageToken ?? undefined;
  } while (pageToken);

  return folders;
}
