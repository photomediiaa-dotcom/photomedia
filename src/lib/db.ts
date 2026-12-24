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
  member_type?: string;
  special_account_id?: number | null;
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
  { id: "services", navLabel: "خدماتنا", visible: true },
  { id: "features", navLabel: "المزايا", visible: true },
  { id: "works", navLabel: "معرض الأعمال", visible: true },
  { id: "portalshow", navLabel: "بوابة العملاء", visible: true },
  { id: "calculator", navLabel: "حاسبة الحجز", visible: true },
  { id: "story", navLabel: "الشركاء ومن نحن", visible: true },
  { id: "contact", navLabel: "التواصل والتذييل", visible: true },
];

export function normalizeSections(raw?: string): Array<{ id: string; navLabel: string; visible: boolean }> {
  if (!raw) return DEFAULT_SECTIONS;
  try {
    const parsed = JSON.parse(raw) as Array<{ id: string; navLabel: string; visible: boolean }>;
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_SECTIONS;
    const validIds = new Set(DEFAULT_SECTIONS.map((s) => s.id));
    const kept = parsed.filter((s) => s && validIds.has(s.id));
    const keptIds = new Set(kept.map((s) => s.id));
    const missing = DEFAULT_SECTIONS.filter((s) => !keptIds.has(s.id));
    return [...kept, ...missing];
  } catch {
    return DEFAULT_SECTIONS;
  }
}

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

const CURRENT_SEED_VERSION = "v2026_12_25_wataniya_health";

async function initSchemaAndSeed() {
  const client = getClient();

  // Fast-path: skip ~250 schema/seed queries when this version is already applied
  try {
    const ver = await client.execute({
      sql: "SELECT value FROM site_settings WHERE key = 'schema_seed_version'",
      args: [],
    });
    if (ver.rows[0]?.value === CURRENT_SEED_VERSION) {
      return;
    }
  } catch {
    // Table does not exist yet on a brand-new DB; continue with full init
  }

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
    `CREATE TABLE IF NOT EXISTS special_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      norm_name TEXT UNIQUE NOT NULL,
      role_category TEXT NOT NULL DEFAULT 'artist' CHECK (role_category IN ('artist', 'crew', 'segment', 'guest')),
      access_code TEXT UNIQUE NOT NULL,
      phone TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS special_account_folders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      special_account_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      is_joint INTEGER NOT NULL DEFAULT 0,
      UNIQUE(special_account_id, student_id),
      FOREIGN KEY (special_account_id) REFERENCES special_accounts(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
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
  await safeAlter(client, "ALTER TABLE students ADD COLUMN member_type TEXT NOT NULL DEFAULT 'student'");
  await safeAlter(client, "ALTER TABLE students ADD COLUMN special_account_id INTEGER");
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
    ["vault_view_mode", "3d"],
    ["portal_login_mode", "identity_students_code_specials"],
    ["portal_phone_prompt_mode", "optional"],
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
  const seedFilenames = ["seed-drive.json", "seed-drive-community.json", "seed-drive-batches.json"];
  type SeedBatchItem = {
    archive?: SeedFile["archive"];
    boys?: SeedDriveItem[] | { value?: SeedDriveItem[] };
    girls?: SeedDriveItem[] | { value?: SeedDriveItem[] };
    details?: SeedDriveItem[] | { value?: SeedDriveItem[] };
    detailSubfolders?: Array<{ id: string; name: string; files?: SeedDriveItem[] }>;
  };

  const seedItems: SeedBatchItem[] = [];
  for (const fname of seedFilenames) {
    try {
      const seedFile = path.join(process.cwd(), "data", fname);
      if (!fs.existsSync(seedFile)) continue;
      const rawText = fs.readFileSync(seedFile, "utf8").replace(/^\uFEFF/, "");
      const parsed = JSON.parse(rawText) as SeedBatchItem | SeedBatchItem[];
      if (Array.isArray(parsed)) seedItems.push(...parsed);
      else seedItems.push(parsed);
    } catch (e) {
      console.error("Failed reading seed file:", fname, e);
    }
  }

  for (let seedIdx = 0; seedIdx < seedItems.length; seedIdx++) {
    try {
      const seed = seedItems[seedIdx];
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
        sql: "SELECT id FROM archives WHERE slug = ? OR drive_folder_id = ?",
        args: [seed.archive.slug, seed.archive.driveFolderId],
      });

      let archiveId = 0;
      if (existingArch.rows.length > 0) {
        archiveId = Number(existingArch.rows[0].id);
      } else {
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

        archiveId = Number(archRes.lastInsertRowid);
        const studentBatch: Array<{ sql: string; args: InValue[] }> = [];
        const codeOffset = seedIdx * 200;

        let boyIndex = 0;
        for (const item of boysList) {
          if (!item?.id || !item?.name) continue;
          if (item.mimeType !== "application/vnd.google-apps.folder") continue;
          if (item.name.includes("تكريم عام") || item.name.includes("مشترك")) continue;
          studentBatch.push({
            sql: `INSERT OR IGNORE INTO students (
              archive_id, full_name, gender, member_type, drive_folder_id, access_code,
              verified, can_access_details, can_access_honors
            ) VALUES (?, ?, 'boys', 'student', ?, ?, 0, 0, 0)`,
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
              archive_id, full_name, gender, member_type, drive_folder_id, access_code,
              verified, can_access_details, can_access_honors
            ) VALUES (?, ?, 'girls', 'student', ?, ?, 0, 0, 0)`,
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
      }

      // Idempotently seed Artist / Segment / Guest subfolders inside تفاصيل الحفل
      const subFolders = Array.isArray(seed.detailSubfolders) ? seed.detailSubfolders : [];
      if (archiveId > 0 && subFolders.length > 0) {
        const subBatch: Array<{ sql: string; args: InValue[] }> = [];
        const subFilesBatch: Array<{ sql: string; args: InValue[] }> = [];
        for (let sIdx = 0; sIdx < subFolders.length; sIdx++) {
          const sf = subFolders[sIdx];
          if (!sf?.id || !sf?.name) continue;
          const existsSub = await client.execute({
            sql: "SELECT id FROM students WHERE archive_id = ? AND drive_folder_id = ?",
            args: [archiveId, sf.id],
          });
          if (existsSub.rows.length > 0) {
            await client.execute({
              sql: "UPDATE students SET full_name = ? WHERE id = ? AND full_name != ?",
              args: [sf.name.trim(), Number(existsSub.rows[0].id), sf.name.trim()],
            });
          } else {
            const nm = sf.name.trim();
            const isCrew =
              nm.includes("فريق التصوير") ||
              nm.includes("فريق التنظيم") ||
              nm.includes("فوتوميديا") ||
              nm.includes("المنسق") ||
              nm.includes("بسام");
            const isArtist =
              nm.includes("فنان") ||
              nm.includes("مقدم") ||
              nm.includes("عازف") ||
              nm.includes("فرقة") ||
              nm.includes("غنائي");
            const isGuest =
              nm.includes("ضيوف") || nm.includes("حضور") || nm.includes("أهالي");
            const mType = isCrew ? "crew" : isArtist ? "artist" : isGuest ? "guest" : "segment";
            const code = generateDeterministicCode(500 + seedIdx * 100 + sIdx, "boys").replace(
              "PM-B",
              isCrew ? "PM-CRW" : isArtist ? "PM-ART" : isGuest ? "PM-GST" : "PM-SEG"
            );
            subBatch.push({
              sql: `INSERT OR IGNORE INTO students (
                archive_id, full_name, gender, member_type, drive_folder_id, access_code,
                verified, can_access_details, can_access_honors
              ) VALUES (?, ?, 'boys', ?, ?, ?, 0, 1, 0)`,
              args: [archiveId, nm, mType, sf.id, code],
            });
          }

          if (Array.isArray(sf.files)) {
            for (const f of sf.files) {
              if (!f?.id || !f?.name) continue;
              subFilesBatch.push({
                sql: `INSERT OR IGNORE INTO drive_files_cache (
                  folder_id, file_id, name, mime_type, size_bytes, modified_time, thumbnail_url
                ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                args: [
                  sf.id,
                  f.id,
                  f.name,
                  f.mimeType || "image/jpeg",
                  Number(f.size ?? 0),
                  f.modifiedTime ?? null,
                  `https://drive.google.com/thumbnail?id=${f.id}&sz=w1000`,
                ],
              });
            }
          }
        }
        if (subBatch.length > 0) await client.batch(subBatch, "write");
        if (subFilesBatch.length > 0) await client.batch(subFilesBatch, "write");
      }
    } catch (seedErr) {
      console.error("Archive seed skipped due to error:", seedErr);
    }
  }

  // Clean up any duplicate archives sharing the same Google Drive folder ID (keep lowest id)
  await client.execute(
    `DELETE FROM archives
     WHERE id NOT IN (
       SELECT MIN(id) FROM archives GROUP BY drive_folder_id
     )`
  );

  // Group non-graduate folders into unified special_accounts
  await syncSpecialAccountsInternal(client);

  // Stamp schema_seed_version so future serverless cold starts skip seeding completely
  await client.execute({
    sql: `INSERT INTO site_settings (key, value) VALUES ('schema_seed_version', ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [CURRENT_SEED_VERSION],
  });
}

function normalizeSpecialName(name: string): string {
  return name
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function detectSpecialCategory(name: string, currentType?: string): "artist" | "crew" | "segment" | "guest" {
  const nm = name.trim();
  if (
    nm.includes("فريق التصوير") ||
    nm.includes("فريق التنظيم") ||
    nm.includes("فوتوميديا") ||
    nm.includes("المنسق") ||
    nm.includes("بسام") ||
    currentType === "crew"
  ) {
    return "crew";
  }
  if (
    nm.includes("فنان") ||
    nm.includes("مقدم") ||
    nm.includes("عازف") ||
    nm.includes("فرقة") ||
    nm.includes("غنائي") ||
    nm.includes("ديجي") ||
    currentType === "artist"
  ) {
    return "artist";
  }
  if (nm.includes("ضيوف") || nm.includes("حضور") || nm.includes("أهالي") || currentType === "guest") {
    return "guest";
  }
  return "segment";
}

function stripRolePrefix(normName: string): string {
  return normName
    .replace(/^\d+\s*[-–—.]\s*/g, "")
    .replace(/^(الفقره الغنائيه|فقره غنائيه|فقره الكلمات|فقره)\s*[-–—:]\s*/g, "")
    .replace(/^(الفنان|المقدم|المنسق|الدكتور|الاستاذ|الشيخ|المهندس)\s+/g, "")
    .trim();
}

function isLikelyNumberedOrPrefixedAlias(name: string): boolean {
  const norm = normalizeSpecialName(name);
  return /^\d+\s*[-–—.]/.test(norm) || /^(الفقره الغنائيه|فقره)\s*[-–—:]/.test(norm);
}

function isExcludedFromSpecials(name: string): boolean {
  const norm = normalizeSpecialName(name);
  return (
    norm.includes("ضيوف") ||
    norm.includes("حضور") ||
    norm.includes("اهالي") ||
    norm.includes("خريج") ||
    norm.includes("افتتاحي") ||
    norm.includes("جماعيه") ||
    norm.includes("رمي القبعات") ||
    norm.includes("عفويه") ||
    norm.includes("كلمات") ||
    norm.includes("القران") ||
    norm.includes("تكريم") ||
    norm.includes("القسم الطبي") ||
    norm.includes("تفاصيل الخريجين")
  );
}

function isLikelyJointPersonName(name: string): boolean {
  const norm = normalizeSpecialName(name);
  // Joint person names like "الفنان سامي سهيم وماجد باشماخ" or "المقدم هشام عيسى ويزيد الربيعي"
  // Exclude natural single groups like "الضيوف والحضور", "فقرة الكلمات والتكريم", "فريق التصوير والتنظيم"
  if (
    norm.includes("الضيوف") ||
    norm.includes("الحضور") ||
    norm.includes("التكريم") ||
    norm.includes("التصوير") ||
    norm.includes("التنظيم") ||
    norm.includes("الاعلام")
  ) {
    return false;
  }
  return /\s+و(?=[ا-ي])/.test(norm) || /\s*&\s*|\s*\+\s*/.test(norm);
}

export async function syncSpecialAccountsInternal(client: Client): Promise<number> {
  const rows = await client.execute(
    `SELECT id, full_name, member_type FROM students
     WHERE member_type != 'student' AND full_name != 'تفاصيل الخريجين'
     ORDER BY id ASC`
  );

  const folders = rows.rows
    .map((r) => ({
      sid: Number(r.id),
      fullName: String(r.full_name || "").trim(),
      norm: normalizeSpecialName(String(r.full_name || "")),
      cat: detectSpecialCategory(String(r.full_name || ""), String(r.member_type || "")),
    }))
    .filter((x) => x.fullName.length > 0 && !isExcludedFromSpecials(x.fullName) && x.cat !== "guest");

  // Clean up any previously created guest/graduate/speech accounts from special_accounts
  const existingAll = await client.execute("SELECT id, name, role_category FROM special_accounts");
  for (const row of existingAll.rows) {
    const nm = String(row.name || "");
    const rc = String(row.role_category || "");
    if (rc === "guest" || isExcludedFromSpecials(nm)) {
      await client.execute({ sql: "DELETE FROM special_accounts WHERE id = ?", args: [Number(row.id)] });
    }
  }

  let createdCount = 0;

  const ensureAccount = async (fullName: string, norm: string, cat: "artist" | "crew" | "segment" | "guest") => {
    const existing = await client.execute({
      sql: "SELECT id FROM special_accounts WHERE norm_name = ?",
      args: [norm],
    });
    if (existing.rows.length > 0) return Number(existing.rows[0].id);

    const prefix =
      cat === "crew" ? "CRW" : cat === "artist" ? "ART" : cat === "guest" ? "GST" : "SEG";
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    const code = `PM-${prefix}-${Math.floor(100 + Math.random() * 900)}-${rand}`;
    const ins = await client.execute({
      sql: `INSERT INTO special_accounts (name, norm_name, role_category, access_code)
            VALUES (?, ?, ?, ?)`,
      args: [fullName, norm, cat, code],
    });
    createdCount++;
    return Number(ins.lastInsertRowid);
  };

  // Pass 1: Create solo accounts first (non-joint and non-numbered-prefixed names)
  for (const f of folders) {
    if (!isLikelyJointPersonName(f.fullName) && !isLikelyNumberedOrPrefixedAlias(f.fullName)) {
      await ensureAccount(f.fullName, f.norm, f.cat);
    }
  }

  // Load all current accounts with their stripped core names for smart matching
  const loadAccounts = async () => {
    const res = await client.execute("SELECT id, name, norm_name, role_category FROM special_accounts");
    return res.rows.map((r) => {
      const norm = String(r.norm_name);
      return {
        id: Number(r.id),
        name: String(r.name),
        norm,
        core: stripRolePrefix(norm),
        cat: String(r.role_category) as "artist" | "crew" | "segment" | "guest",
      };
    });
  };

  let allAccounts = await loadAccounts();

  // Pass 2: Link every folder (solo & joint) to all matching special_accounts via M2M table
  for (const f of folders) {
    // Find exact match first, plus any solo core-name matches inside joint names
    const exact = allAccounts.find((a) => a.norm === f.norm && !isLikelyJointPersonName(a.name));
    const matchedIds = new Set<number>();

    if (exact) {
      matchedIds.add(exact.id);
    } else {
      // Match solo core names inside joint names, numbered aliases, or "فريق التصوير والتنظيم"
      for (const acc of allAccounts) {
        if (isLikelyJointPersonName(acc.name) || isLikelyNumberedOrPrefixedAlias(acc.name)) continue;
        if (acc.core.length >= 5 && f.norm.includes(acc.core)) {
          matchedIds.add(acc.id);
        } else if (f.norm.includes("فريق التصوير") && acc.norm.includes("فريق التصوير")) {
          matchedIds.add(acc.id);
        } else if (f.norm.includes("فريق التنظيم") && acc.norm.includes("فريق التنظيم")) {
          matchedIds.add(acc.id);
        }
      }
    }

    // Fallback: if still no match (e.g. brand-new folder), create an account for it
    if (matchedIds.size === 0) {
      const newId = await ensureAccount(f.fullName, f.norm, f.cat);
      matchedIds.add(newId);
      allAccounts = await loadAccounts();
    }

    const isJoint = matchedIds.size > 1 ? 1 : 0;
    const firstAccId = Array.from(matchedIds)[0];

    await client.execute({
      sql: "UPDATE students SET special_account_id = ?, member_type = ? WHERE id = ?",
      args: [firstAccId, f.cat, f.sid],
    });

    for (const accId of matchedIds) {
      await client.execute({
        sql: `INSERT INTO special_account_folders (special_account_id, student_id, is_joint)
              VALUES (?, ?, ?)
              ON CONFLICT(special_account_id, student_id) DO UPDATE SET is_joint = excluded.is_joint`,
        args: [accId, f.sid, isJoint],
      });
    }
  }

  // Pass 3: Remove any redundant joint-only or numbered-prefix duplicate special_accounts
  const staleCheck = await client.execute("SELECT id, name FROM special_accounts");
  for (const row of staleCheck.rows) {
    const accId = Number(row.id);
    const accName = String(row.name || "");
    if (!isLikelyJointPersonName(accName) && !isLikelyNumberedOrPrefixedAlias(accName)) continue;
    const linksRes = await client.execute({
      sql: "SELECT COUNT(*) AS c FROM special_account_folders WHERE special_account_id = ? AND is_joint = 0",
      args: [accId],
    });
    // Also remove if all its folders are already linked to another canonical solo account
    const sharedElsewhere = await client.execute({
      sql: `SELECT COUNT(*) AS c FROM special_account_folders a
            WHERE a.special_account_id = ?
              AND NOT EXISTS (
                SELECT 1 FROM special_account_folders b
                WHERE b.student_id = a.student_id AND b.special_account_id != a.special_account_id
              )`,
      args: [accId],
    });
    if (Number(linksRes.rows[0]?.c ?? 0) === 0 || Number(sharedElsewhere.rows[0]?.c ?? 0) === 0) {
      await client.execute({ sql: "DELETE FROM special_accounts WHERE id = ?", args: [accId] });
    }
  }

  return createdCount;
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

let settingsCache: { data: Record<string, string>; expiresAt: number } | null = null;

export function invalidateSettingsCache() {
  settingsCache = null;
}

export async function getSiteSettings(forceFresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceFresh && settingsCache && settingsCache.expiresAt > now) {
    return settingsCache.data;
  }
  const rows = await queryAll<{ key: string; value: string }>(
    "SELECT key, value FROM site_settings"
  );
  const map: Record<string, string> = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  settingsCache = { data: map, expiresAt: now + 15_000 };
  return map;
}
