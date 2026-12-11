import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InValue } from "@libsql/client";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "photomedia.db");
const SEED_PATH = path.join(DATA_DIR, "seed-drive.json");

let clientInstance: Client | null = null;
let initPromise: Promise<void> | null = null;

export interface ArchiveRecord {
  id: number;
  title: string;
  slug: string;
  category: string;
  drive_folder_id: string;
  drive_folder_url: string;
  details_folder_id: string | null;
  boys_honors_folder_id: string | null;
  girls_honors_folder_id: string | null;
  watermark_mode: number;
  expires_at: string | null;
  event_date: string | null;
  location: string | null;
  is_active: number;
  created_at: string;
}

export interface StudentRecord {
  id: number;
  archive_id: number;
  full_name: string;
  gender: "boys" | "girls";
  drive_folder_id: string;
  access_code: string;
  university_id: string | null;
  phone: string | null;
  activated_name: string | null;
  activated_at: string | null;
  verified: number;
  can_access_details: number;
  can_access_honors: number;
  created_at: string;
}

export interface VerificationRequestRecord {
  id: number;
  archive_id: number;
  student_id: number | null;
  submitted_name: string;
  batch_name: string | null;
  major: string | null;
  university: string | null;
  grad_date: string | null;
  university_id: string;
  phone: string;
  proof_image_path: string | null;
  notes: string | null;
  requested_details: number;
  requested_honors: number;
  status: "pending" | "approved" | "rejected";
  reviewed_at: string | null;
  created_at: string;
  student_name?: string;
  access_code?: string;
}

export const DEFAULT_SECTIONS = [
  { id: "hero", navLabel: "الرئيسية", visible: true },
  { id: "works", navLabel: "أعمالنا", visible: true },
  { id: "services", navLabel: "خدماتنا", visible: true },
  { id: "workflow", navLabel: "آلية عملنا", visible: true },
  { id: "partners", navLabel: "شركاء النجاح", visible: true },
  { id: "live", navLabel: "البث المباشر", visible: true },
  { id: "studio", navLabel: "الاستوديو", visible: true },
  { id: "portalshow", navLabel: "أرشيفك الخاص", visible: true },
  { id: "story", navLabel: "من نحن", visible: true },
  { id: "contact", navLabel: "تواصل", visible: true },
];

export const DEFAULT_CONTACTS = [
  { label: "واتساب", value: "+967 770 697 976", url: "https://wa.me/967770697976" },
  { label: "إنستغرام", value: "@hassanfilmmaker", url: "https://www.instagram.com/hassanfilmmaker/" },
  { label: "المقر", value: "عدن، اليمن", url: "#contact" },
];

function generateDeterministicCode(index: number, gender: "boys" | "girls"): string {
  const prefix = gender === "boys" ? "PM-B" : "PM-G";
  const num = String(101 + index).padStart(3, "0");
  const suffix = crypto
    .createHash("sha256")
    .update(`photomedia-${gender}-${index}`)
    .digest("hex")
    .slice(0, 3)
    .toUpperCase();
  return `${prefix}${num}-${suffix}`;
}

export function generateRandomAccessCode(gender: "boys" | "girls" = "boys"): string {
  const prefix = gender === "boys" ? "PM-B" : "PM-G";
  const randNum = crypto.randomInt(100, 999);
  const randHex = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}${randNum}-${randHex}`;
}

function getClient(): Client {
  if (clientInstance) return clientInstance;

  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  const tursoToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (tursoUrl) {
    clientInstance = createClient({
      url: tursoUrl,
      authToken: tursoToken || undefined,
    });
  } else {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    clientInstance = createClient({
      url: `file:${DB_PATH.replace(/\\/g, "/")}`,
    });
  }
  return clientInstance;
}

async function safeAlter(client: Client, sql: string) {
  try {
    await client.execute(sql);
  } catch {
    // Column already exists
  }
}

interface SeedDriveItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
}

interface SeedFile {
  archive: {
    title: string;
    slug: string;
    driveFolderId: string;
    driveFolderUrl: string;
    eventDate: string;
    location: string;
    detailsFolderId: string;
    boysFolderId: string;
    girlsFolderId: string;
  };
  boys: SeedDriveItem[];
  girls: SeedDriveItem[];
  details: SeedDriveItem[];
}

async function initSchemaAndSeed() {
  const client = getClient();

  const statements = [
    `CREATE TABLE IF NOT EXISTS archives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL DEFAULT 'graduation',
      drive_folder_id TEXT NOT NULL,
      drive_folder_url TEXT NOT NULL,
      details_folder_id TEXT,
      boys_honors_folder_id TEXT,
      girls_honors_folder_id TEXT,
      watermark_mode INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT DEFAULT '2027-05-15',
      event_date TEXT,
      location TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      archive_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      gender TEXT NOT NULL CHECK (gender IN ('boys', 'girls')),
      drive_folder_id TEXT NOT NULL,
      access_code TEXT UNIQUE NOT NULL,
      university_id TEXT,
      phone TEXT,
      activated_name TEXT,
      activated_at TEXT,
      verified INTEGER NOT NULL DEFAULT 0,
      can_access_details INTEGER NOT NULL DEFAULT 0,
      can_access_honors INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (archive_id) REFERENCES archives(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS verification_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      archive_id INTEGER NOT NULL,
      student_id INTEGER,
      submitted_name TEXT NOT NULL,
      batch_name TEXT,
      major TEXT,
      university TEXT,
      grad_date TEXT,
      university_id TEXT NOT NULL,
      phone TEXT NOT NULL,
      proof_image_path TEXT,
      notes TEXT,
      requested_details INTEGER NOT NULL DEFAULT 0,
      requested_honors INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      reviewed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (archive_id) REFERENCES archives(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS drive_files_cache (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      folder_id TEXT NOT NULL,
      file_id TEXT NOT NULL,
      name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      modified_time TEXT,
      thumbnail_url TEXT,
      UNIQUE(folder_id, file_id)
    )`,
    `CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL DEFAULT 'عميل فوتوميديا',
      stars INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS favorite_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      student_name TEXT NOT NULL,
      archive_title TEXT NOT NULL,
      files_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS admin_sessions (
      id TEXT PRIMARY KEY,
      device_label TEXT NOT NULL,
      ip_address TEXT NOT NULL DEFAULT '127.0.0.1',
      last_active TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ];

  for (const sql of statements) {
    await client.execute(sql);
  }

  await safeAlter(client, "ALTER TABLE archives ADD COLUMN category TEXT NOT NULL DEFAULT 'graduation'");
  await safeAlter(client, "ALTER TABLE archives ADD COLUMN watermark_mode INTEGER NOT NULL DEFAULT 0");
  await safeAlter(client, "ALTER TABLE archives ADD COLUMN expires_at TEXT DEFAULT '2027-05-15'");
  await safeAlter(client, "ALTER TABLE students ADD COLUMN activated_name TEXT");
  await safeAlter(client, "ALTER TABLE students ADD COLUMN activated_at TEXT");
  await safeAlter(client, "ALTER TABLE verification_requests ADD COLUMN batch_name TEXT");
  await safeAlter(client, "ALTER TABLE verification_requests ADD COLUMN major TEXT");
  await safeAlter(client, "ALTER TABLE verification_requests ADD COLUMN university TEXT");
  await safeAlter(client, "ALTER TABLE verification_requests ADD COLUMN grad_date TEXT");

  // Default settings
  const defaults: Array<[string, string]> = [
    ["studio_name", "فوتوميديا | Photomedia"],
    ["city", "عدن، اليمن"],
    ["whatsapp", "770697976"],
    ["instagram", "https://www.instagram.com/hassanfilmmaker/"],
    ["primary_color", "#ff6b00"],
    ["logo_variant", "new"],
    ["splash_enabled", "1"],
    ["sections_json", JSON.stringify(DEFAULT_SECTIONS)],
    ["contacts_json", JSON.stringify(DEFAULT_CONTACTS)],
  ];
  await client.batch(
    defaults.map(([k, v]) => ({
      sql: "INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)",
      args: [k, v],
    })),
    "write"
  );

  // Seed default reviews
  const revCountRes = await client.execute("SELECT COUNT(*) as c FROM reviews");
  if (Number(revCountRes.rows[0]?.c ?? 0) === 0) {
    await client.batch(
      [
        {
          sql: "INSERT INTO reviews (author_name, author_role, stars, comment, is_published) VALUES (?, ?, ?, ?, 1)",
          args: [
            "أحمد محمد سعيد صالح",
            "خريج علوم الحاسوب — عدن",
            5,
            "تنظيم رائع جداً للصور والفيديوهات 4K، وصلت لملفاتي بدقتها الأصلية خلال ثوانٍ وبخصوصية تامة.",
          ],
        },
        {
          sql: "INSERT INTO reviews (author_name, author_role, stars, comment, is_published) VALUES (?, ?, ?, ?, 1)",
          args: [
            "لجنة حفل تخرج الحاسب الآلي",
            "جامعة عدن",
            5,
            "فريق فوتوميديا مبدع في الإخراج السينمائي وسرعة تسليم الأرشيف لكل خريج برمزه الخاص.",
          ],
        },
      ],
      "write"
    );
  }

  // Seed graduation archives from data/seed-drive*.json idempotently by slug
  const seedFilenames = ["seed-drive.json", "seed-drive-community.json"];

  for (let seedIdx = 0; seedIdx < seedFilenames.length; seedIdx++) {
    try {
      const seedFile = path.join(process.cwd(), "data", seedFilenames[seedIdx]);
      if (!fs.existsSync(seedFile)) continue;

      const rawText = fs.readFileSync(seedFile, "utf8").replace(/^\uFEFF/, "");
      const seed = JSON.parse(rawText) as {
        archive?: SeedFile["archive"];
        boys?: SeedDriveItem[] | { value?: SeedDriveItem[] };
        girls?: SeedDriveItem[] | { value?: SeedDriveItem[] };
        details?: SeedDriveItem[] | { value?: SeedDriveItem[] };
      };
      if (!seed.archive?.slug) continue;

      const boysList: SeedDriveItem[] = Array.isArray(seed.boys)
        ? seed.boys
        : Array.isArray(seed.boys?.value)
          ? seed.boys.value
          : [];
      const girlsList: SeedDriveItem[] = Array.isArray(seed.girls)
        ? seed.girls
        : Array.isArray(seed.girls?.value)
          ? seed.girls.value
          : [];
      const detailsList: SeedDriveItem[] = Array.isArray(seed.details)
        ? seed.details
        : Array.isArray(seed.details?.value)
          ? seed.details.value
          : [];

      const existingArch = await client.execute({
        sql: "SELECT id FROM archives WHERE slug = ?",
        args: [seed.archive.slug],
      });
      if (existingArch.rows.length > 0) continue;

      const boysHonors = boysList.find(
        (item) => item?.name && (item.name.includes("تكريم عام") || item.name.includes("مشترك"))
      );
      const girlsHonors = girlsList.find(
        (item) => item?.name && (item.name.includes("تكريم عام") || item.name.includes("مشترك"))
      );

      const archRes = await client.execute({
        sql: `INSERT INTO archives (
          title, slug, category, drive_folder_id, drive_folder_url,
          details_folder_id, boys_honors_folder_id, girls_honors_folder_id,
          event_date, location, is_active
        ) VALUES (?, ?, 'graduation', ?, ?, ?, ?, ?, ?, ?, 1)`,
        args: [
          seed.archive.title,
          seed.archive.slug,
          seed.archive.driveFolderId,
          seed.archive.driveFolderUrl,
          seed.archive.detailsFolderId,
          boysHonors?.id ?? null,
          girlsHonors?.id ?? null,
          seed.archive.eventDate,
          seed.archive.location,
        ],
      });

      const archiveId = Number(archRes.lastInsertRowid);
      const studentBatch: Array<{ sql: string; args: InValue[] }> = [];
      const codeOffset = seedIdx * 200;

      let boyIndex = 0;
      for (const item of boysList) {
        if (!item?.id || !item?.name) continue;
        if (item.mimeType !== "application/vnd.google-apps.folder") continue;
        if (item.name.includes("تكريم عام") || item.name.includes("مشترك")) continue;
        studentBatch.push({
          sql: `INSERT OR IGNORE INTO students (
            archive_id, full_name, gender, drive_folder_id, access_code,
            verified, can_access_details, can_access_honors
          ) VALUES (?, ?, 'boys', ?, ?, 0, 0, 0)`,
          args: [
            archiveId,
            item.name.trim(),
            item.id,
            generateDeterministicCode(codeOffset + boyIndex, "boys"),
          ],
        });
        boyIndex++;
      }

      let girlIndex = 0;
      for (const item of girlsList) {
        if (!item?.id || !item?.name) continue;
        if (item.mimeType !== "application/vnd.google-apps.folder") continue;
        if (item.name.includes("تكريم عام") || item.name.includes("مشترك")) continue;
        studentBatch.push({
          sql: `INSERT OR IGNORE INTO students (
            archive_id, full_name, gender, drive_folder_id, access_code,
            verified, can_access_details, can_access_honors
          ) VALUES (?, ?, 'girls', ?, ?, 0, 0, 0)`,
          args: [
            archiveId,
            item.name.trim(),
            item.id,
            generateDeterministicCode(codeOffset + girlIndex, "girls"),
          ],
        });
        girlIndex++;
      }

      if (studentBatch.length > 0) {
        await client.batch(studentBatch, "write");
      }

      const fileBatch: Array<{ sql: string; args: InValue[] }> = detailsList
        .filter((file) => file?.id && file?.name && file.mimeType !== "application/vnd.google-apps.folder")
        .map((file) => ({
          sql: `INSERT OR IGNORE INTO drive_files_cache (
            folder_id, file_id, name, mime_type, size_bytes, modified_time, thumbnail_url
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [
            seed.archive!.detailsFolderId,
            file.id,
            file.name,
            file.mimeType || "image/jpeg",
            Number(file.size ?? 0),
            file.modifiedTime ?? null,
            `https://drive.google.com/thumbnail?id=${file.id}&sz=w1000`,
          ],
        }));

      if (fileBatch.length > 0) {
        await client.batch(fileBatch, "write");
      }
    } catch (seedErr) {
      console.error("Archive seed skipped due to error:", seedErr);
    }
  }
}

export async function ensureDb(): Promise<Client> {
  if (!initPromise) {
    initPromise = initSchemaAndSeed().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return getClient();
}

function toPlainRow<T>(row: Record<string, unknown>): T {
  return Object.fromEntries(Object.entries(row)) as T;
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  args: InValue[] = []
): Promise<T[]> {
  const client = await ensureDb();
  const res = await client.execute({ sql, args });
  return res.rows.map((r) => toPlainRow<T>(r as unknown as Record<string, unknown>));
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  args: InValue[] = []
): Promise<T | undefined> {
  const rows = await queryAll<T>(sql, args);
  return rows[0];
}

export async function execSql(sql: string, args: InValue[] = []) {
  const client = await ensureDb();
  return client.execute({ sql, args });
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  const rows = await queryAll<{ key: string; value: string }>(
    "SELECT key, value FROM site_settings"
  );
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}
