"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileEdit,
  FolderOpen,
  Heart,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  Moon,
  Palette,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sliders,
  Star,
  Sun,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { Navbar, type NavSectionItem } from "@/components/Navbar";
import { useLang, type LogoVariant } from "@/components/LanguageProvider";
import { AdminContentEditor } from "@/components/AdminContentEditor";
import {
  DEFAULT_SITE_CONTENT,
  normalizeSiteContent,
  type SiteContentConfig,
} from "@/lib/site-content";
import {
  buildThemeCss,
  DEFAULT_THEME_CONFIG,
  normalizeThemeConfig,
  PALM_MEDIA_THEME_CONFIG,
  PHOTOMEDIA_THEME_CONFIG,
  type DualThemeConfig,
  type ThemePalette,
} from "@/lib/theme";

interface AdminStudent {
  id: number;
  archive_id: number;
  full_name: string;
  gender: "boys" | "girls";
  member_type?: "student" | "artist" | "segment" | "guest" | "groom" | "client";
  drive_folder_id: string;
  access_code: string;
  university_id: string | null;
  phone: string | null;
  verified: number;
  can_access_details: number;
  can_access_honors: number;
}

interface ArchiveInfo {
  id: number;
  title: string;
  category: string;
  drive_folder_url: string;
  location: string | null;
  student_count: number;
  details_granted_count: number;
  honors_granted_count: number;
}

interface VerificationReq {
  id: number;
  submitted_name: string;
  batch_name: string | null;
  major: string | null;
  university: string | null;
  university_id: string;
  phone: string;
  proof_image_path: string | null;
  requested_details: number;
  requested_honors: number;
  status: "pending" | "approved" | "rejected";
  access_code?: string;
}

interface ReviewItem {
  id: number;
  author_name: string;
  author_role: string;
  stars: number;
  comment: string;
  is_published: number;
}

interface FavoriteItem {
  id: number;
  student_name: string;
  archive_title: string;
  files_json: string;
  created_at: string;
}

interface AdminSessionItem {
  id: string;
  device_label: string;
  ip_address: string;
  created_at: string;
}

interface ContactItem {
  label: string;
  value: string;
  url: string;
}

interface SpecialAccountItem {
  id: number;
  name: string;
  role_category: "artist" | "crew" | "segment" | "guest";
  access_code: string;
  phone: string | null;
  folders: Array<{
    student_id: number;
    archive_id: number;
    archive_title: string;
    event_date: string | null;
    drive_folder_id: string;
    folder_name: string;
    is_joint?: number;
  }>;
}

export default function AdminPage() {
  const { logoVariant, setLogoVariant, logoSrc } = useLang();
  const [checked, setChecked] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<"cms" | "content" | "archives" | "specials" | "requests" | "reviews" | "theme" | "sessions">("cms");
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(DEFAULT_SITE_CONTENT);
  const [toast, setToast] = useState("");

  // Data
  const [archives, setArchives] = useState<ArchiveInfo[]>([]);
  const [openArchiveId, setOpenArchiveId] = useState<number | null>(null);
  const [newArchTitle, setNewArchTitle] = useState("");
  const [newArchCat, setNewArchCat] = useState("graduation");
  const [newArchUrl, setNewArchUrl] = useState("");
  const [newArchLoc, setNewArchLoc] = useState("عدن");
  const [archBusy, setArchBusy] = useState(false);
  const [editingArch, setEditingArch] = useState<ArchiveInfo | null>(null);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [requests, setRequests] = useState<VerificationReq[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [sessions, setSessions] = useState<AdminSessionItem[]>([]);
  const [specialAccounts, setSpecialAccounts] = useState<SpecialAccountItem[]>([]);
  const [specialFilter, setSpecialFilter] = useState<"all" | "artist" | "crew" | "segment" | "guest">("all");
  const [specialQuery, setSpecialQuery] = useState("");
  const [specialBusy, setSpecialBusy] = useState(false);
  const [newSpName, setNewSpName] = useState("");
  const [newSpCat, setNewSpCat] = useState<"artist" | "crew" | "segment" | "guest">("artist");
  const [newSpCode, setNewSpCode] = useState("");
  const [newSpPhone, setNewSpPhone] = useState("");
  const [editingSpId, setEditingSpId] = useState<number | null>(null);
  const [editingSpCode, setEditingSpCode] = useState("");

  // CMS Settings
  const [splashEnabled, setSplashEnabled] = useState(true);
  const [vaultViewMode, setVaultViewMode] = useState<"3d" | "classic">("3d");
  const [portalLoginMode, setPortalLoginMode] = useState<"identity_students_code_specials" | "code_only" | "code_and_identity">("identity_students_code_specials");
  const [portalPhonePromptMode, setPortalPhonePromptMode] = useState<"optional" | "required" | "off">("optional");
  const [reviewsVisible, setReviewsVisible] = useState(true);
  const [themeConfig, setThemeConfig] = useState<DualThemeConfig>(DEFAULT_THEME_CONFIG);

  // Manual student/member code creation inside archive
  const [showManualForm, setShowManualForm] = useState(false);
  const [mFullName, setMFullName] = useState("");
  const [mMemberType, setMMemberType] = useState<"student" | "artist" | "segment" | "guest" | "groom" | "client">("student");
  const [mGender, setMGender] = useState<"boys" | "girls">("boys");
  const [mDriveUrl, setMDriveUrl] = useState("");
  const [mCustomCode, setMCustomCode] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mDetails, setMDetails] = useState(false);
  const [mHonors, setMHonors] = useState(false);
  const [mBusy, setMBusy] = useState(false);
  const [sections, setSections] = useState<NavSectionItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [newCLabel, setNewCLabel] = useState("");
  const [newCValue, setNewCValue] = useState("");
  const [newCUrl, setNewCUrl] = useState("");

  const applyThemePreview = useCallback((next: DualThemeConfig) => {
    setThemeConfig(next);
    if (typeof document === "undefined") return;
    document.documentElement.style.removeProperty("--primary");
    let tag = document.getElementById("pm-custom-theme") as HTMLStyleElement | null;
    if (!tag) {
      tag = document.createElement("style");
      tag.id = "pm-custom-theme";
      document.head.appendChild(tag);
    }
    tag.textContent = buildThemeCss(next);
  }, []);

  const updateThemeField = (mode: "light" | "dark", key: keyof ThemePalette, value: string) => {
    const next: DualThemeConfig = {
      ...themeConfig,
      [mode]: {
        ...themeConfig[mode],
        [key]: value,
      },
    };
    applyThemePreview(next);
  };

  // Students filters & QR
  const [query, setQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState<"all" | "boys" | "girls" | "artists">("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [editingStudentCodeId, setEditingStudentCodeId] = useState<number | null>(null);
  const [editingStudentCodeVal, setEditingStudentCodeVal] = useState("");
  const [qrStudent, setQrStudent] = useState<{ full_name: string; access_code: string; phone: string | null } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const loadAll = useCallback(async () => {
    const [aRes, sRes, vRes, eRes, setRes, spRes] = await Promise.all([
      fetch("/api/admin/archives", { cache: "no-store" }),
      fetch("/api/admin/students", { cache: "no-store" }),
      fetch("/api/admin/verifications", { cache: "no-store" }),
      fetch("/api/admin/extras", { cache: "no-store" }),
      fetch("/api/admin/settings", { cache: "no-store" }),
      fetch("/api/admin/specials", { cache: "no-store" }),
    ]);

    if (aRes.ok) setArchives(((await aRes.json()) as { archives: ArchiveInfo[] }).archives);
    if (sRes.ok) setStudents(((await sRes.json()) as { students: AdminStudent[] }).students);
    if (spRes.ok) setSpecialAccounts(((await spRes.json()) as { accounts: SpecialAccountItem[] }).accounts);
    if (vRes.ok) setRequests(((await vRes.json()) as { requests: VerificationReq[] }).requests);
    if (eRes.ok) {
      const ex = (await eRes.json()) as {
        reviews: ReviewItem[];
        favorites: FavoriteItem[];
        sessions: AdminSessionItem[];
      };
      setReviews(ex.reviews);
      setFavorites(ex.favorites);
      setSessions(ex.sessions);
    }
    if (setRes.ok) {
      const st = ((await setRes.json()) as { settings: Record<string, string> }).settings;
      setSplashEnabled(st.splash_enabled !== "0");
      setVaultViewMode(st.vault_view_mode === "classic" ? "classic" : "3d");
      if (
        st.portal_login_mode === "code_only" ||
        st.portal_login_mode === "code_and_identity" ||
        st.portal_login_mode === "identity_students_code_specials"
      ) {
        setPortalLoginMode(st.portal_login_mode);
      }
      if (
        st.portal_phone_prompt_mode === "off" ||
        st.portal_phone_prompt_mode === "required" ||
        st.portal_phone_prompt_mode === "optional"
      ) {
        setPortalPhonePromptMode(st.portal_phone_prompt_mode);
      }
      setReviewsVisible(st.reviews_visible !== "0");
      setThemeConfig(normalizeThemeConfig(st.theme_json, st.primary_color));
      if (st.logo_variant === "old" || st.logo_variant === "new") {
        setLogoVariant(st.logo_variant);
      }
      setSiteContent(normalizeSiteContent(st.content_json));
      try {
        const defaultSecs: NavSectionItem[] = [
          { id: "hero", navLabel: "الرئيسية", visible: true },
          { id: "services", navLabel: "خدماتنا", visible: true },
          { id: "features", navLabel: "المزايا", visible: true },
          { id: "works", navLabel: "معرض الأعمال", visible: true },
          { id: "portalshow", navLabel: "بوابة العملاء", visible: true },
          { id: "calculator", navLabel: "حاسبة الحجز", visible: true },
          { id: "story", navLabel: "الشركاء ومن نحن", visible: true },
          { id: "contact", navLabel: "التواصل والتذييل", visible: true },
        ];
        if (st.sections_json) {
          const parsed = JSON.parse(st.sections_json) as NavSectionItem[];
          const validIds = new Set(defaultSecs.map((x) => x.id));
          const kept = Array.isArray(parsed) ? parsed.filter((x) => x && validIds.has(x.id)) : [];
          const keptIds = new Set(kept.map((x) => x.id));
          setSections([...kept, ...defaultSecs.filter((x) => !keptIds.has(x.id))]);
        } else {
          setSections(defaultSecs);
        }
        if (st.contacts_json) setContacts(JSON.parse(st.contacts_json));
      } catch {
        // ignore parse fallback
      }
    }
  }, []);

  useEffect(() => {
    async function check() {
      const res = await fetch("/api/admin/auth", { cache: "no-store" });
      if (res.ok) {
        const d = (await res.json()) as { authenticated: boolean };
        setAuthed(d.authenticated);
        if (d.authenticated) await loadAll();
      }
      setChecked(true);
    }
    void check();
  }, [loadAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const d = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(d.error || "كلمة المرور غير صحيحة.");
      } else {
        setAuthed(true);
        setPassword("");
        await loadAll();
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function saveCmsSettings(patch: Record<string, unknown>, msg = "تم حفظ التغييرات بنجاح.") {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) showToast(msg);
  }

  async function handleCreateArchive(e: React.FormEvent) {
    e.preventDefault();
    if (!newArchTitle.trim() || !newArchUrl.trim()) return;
    setArchBusy(true);
    try {
      const res = await fetch("/api/admin/archives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newArchTitle.trim(),
          category: newArchCat,
          driveUrl: newArchUrl.trim(),
          location: newArchLoc.trim() || "عدن",
          syncSubfolders: true,
        }),
      });
      const d = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setNewArchTitle("");
        setNewArchUrl("");
        await loadAll();
        showToast(d.message || "تمت إضافة وتحليل مجلد الأرشيف بنجاح.");
      } else {
        showToast(d.error || "تعذر إضافة الأرشيف.");
      }
    } finally {
      setArchBusy(false);
    }
  }

  async function handleResyncArchive(a: ArchiveInfo) {
    setArchBusy(true);
    try {
      const res = await fetch("/api/admin/archives", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archiveId: a.id, resync: true }),
      });
      const d = (await res.json()) as { message?: string; error?: string };
      await loadAll();
      showToast(d.message || d.error || "تمت إعادة تحليل المجلد.");
    } finally {
      setArchBusy(false);
    }
  }

  async function handleSaveArchiveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingArch) return;
    setArchBusy(true);
    try {
      const res = await fetch("/api/admin/archives", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          archiveId: editingArch.id,
          title: editingArch.title,
          category: editingArch.category,
          driveUrl: editingArch.drive_folder_url,
          location: editingArch.location,
          resync: true,
        }),
      });
      const d = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setEditingArch(null);
        await loadAll();
        showToast(d.message || "تم تحديث وإعادة تحليل الأرشيف.");
      } else {
        showToast(d.error || "تعذر التحديث.");
      }
    } finally {
      setArchBusy(false);
    }
  }

  async function handleDeleteArchive(a: ArchiveInfo) {
    if (!window.confirm(`هل أنت متأكد من حذف مجلد «${a.title}» من الموقع؟ (لن تُحذف ملفات Google Drive الأصلية)`)) return;
    const res = await fetch(`/api/admin/archives?id=${a.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAll();
      showToast("تم حذف مجلد الأرشيف من القائمة.");
    }
  }

  async function toggleStudentField(
    student: AdminStudent,
    field: "can_access_details" | "can_access_honors" | "verified"
  ) {
    const nextVal = !Boolean(student[field]);
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student.id, [field]: nextVal }),
    });
    if (res.ok) {
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, [field]: nextVal ? 1 : 0 } : s))
      );
      showToast(`تم تحديث صلاحيات ${student.full_name}`);
    }
  }

  async function bulkUpdate(payload: { can_access_details?: boolean; can_access_honors?: boolean }) {
    if (selectedIds.length === 0) return;
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentIds: selectedIds, ...payload }),
    });
    if (res.ok) {
      await loadAll();
      setSelectedIds([]);
      showToast(`تم تحديث ${selectedIds.length} طالب بنجاح.`);
    }
  }

  async function handleManualCreateMember(e: React.FormEvent) {
    e.preventDefault();
    if (!openArchiveId || !mFullName.trim()) return;
    setMBusy(true);
    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          archiveId: openArchiveId,
          fullName: mFullName.trim(),
          memberType: mMemberType,
          gender: mGender,
          driveFolderUrl: mDriveUrl.trim(),
          customCode: mCustomCode.trim(),
          phone: mPhone.trim(),
          canAccessDetails: mDetails,
          canAccessHonors: mHonors,
        }),
      });
      const d = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setMFullName("");
        setMDriveUrl("");
        setMCustomCode("");
        setMPhone("");
        setShowManualForm(false);
        await loadAll();
        showToast(d.message || "تم إنشاء الرمز بنجاح.");
      } else {
        showToast(d.error || "تعذر إنشاء الرمز.");
      }
    } finally {
      setMBusy(false);
    }
  }

  async function handleAdminEnterArchive(student: AdminStudent) {
    const res = await fetch("/api/admin/enter-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student.id }),
    });
    if (res.ok) {
      window.open("/portal", "_blank", "noopener,noreferrer");
      showToast(`تم فتح أرشيف «${student.full_name}» داخل الموقع.`);
    } else {
      showToast("تعذر الدخول إلى الأرشيف.");
    }
  }

  async function regenerateCode(student: AdminStudent) {
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student.id, regenerateCode: true }),
    });
    if (res.ok) {
      const d = (await res.json()) as { student: AdminStudent };
      setStudents((prev) => prev.map((s) => (s.id === student.id ? d.student : s)));
      showToast("تم تجديد الرمز بنجاح.");
    }
  }

  async function saveCustomStudentCode(student: AdminStudent) {
    const clean = editingStudentCodeVal.trim();
    if (!clean) return;
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: student.id, customCode: clean }),
    });
    const d = (await res.json()) as { student?: AdminStudent; error?: string };
    if (res.ok && d.student) {
      setStudents((prev) => prev.map((s) => (s.id === student.id ? d.student! : s)));
      setEditingStudentCodeId(null);
      showToast(`تم تعيين الرمز المخصص لـ ${student.full_name}`);
    } else {
      showToast(d.error || "تعذر حفظ الرمز المخصص.");
    }
  }

  async function reviewReq(req: VerificationReq, action: "approve" | "reject") {
    const res = await fetch("/api/admin/verifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestId: req.id,
        action,
        grantDetails: req.requested_details === 1,
        grantHonors: req.requested_honors === 1,
      }),
    });
    if (res.ok) {
      await loadAll();
      showToast(action === "approve" ? "تم اعتماد الطلب بنجاح." : "تم رفض الطلب.");
    }
  }

  async function toggleReviewPub(r: ReviewItem) {
    const next = !Boolean(r.is_published);
    const res = await fetch("/api/admin/extras", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggleReview", reviewId: r.id, isPublished: next }),
    });
    if (res.ok) {
      setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, is_published: next ? 1 : 0 } : x)));
      showToast(next ? "تم نشر التقييم في الصفحة الرئيسية." : "تم إخفاء التقييم.");
    }
  }

  async function revokeSession(id: string) {
    const res = await fetch("/api/admin/extras", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revokeSession", sessionId: id }),
    });
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast("تم إنهاء الجلسة.");
    }
  }

  function exportCsv() {
    const header = ["الاسم", "القسم", "رقم الجوال", "رمز الدخول", "التفاصيل", "التكريم العام", "رابط درايف"];
    const rows = filteredStudents.map((s) => [
      `"${s.full_name.replace(/"/g, '""')}"`,
      s.gender === "boys" ? "أولاد" : "بنات",
      s.phone || "",
      s.access_code,
      s.can_access_details ? "نعم" : "لا",
      s.can_access_honors ? "نعم" : "لا",
      `https://drive.google.com/drive/folders/${s.drive_folder_id}`,
    ]);
    const csv = "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "photomedia-codes.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (openArchiveId && s.archive_id !== openArchiveId) return false;
      const isSpecial = s.member_type && s.member_type !== "student";
      if (genderFilter === "artists" && !isSpecial) return false;
      if (genderFilter === "boys" && (isSpecial || s.gender !== "boys")) return false;
      if (genderFilter === "girls" && (isSpecial || s.gender !== "girls")) return false;
      if (!q) return true;
      return s.full_name.toLowerCase().includes(q) || s.access_code.toLowerCase().includes(q);
    });
  }, [students, openArchiveId, genderFilter, query]);

  const pendingReqCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Navbar solid />

      <div className="bg-[#111015] pt-28 pb-10 text-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-end justify-between gap-4 px-4 sm:px-8">
          <div>
            <div className="text-xs font-bold text-[#ff8533]">لوحة تحكم الإدارة المخفية</div>
            <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">إدارة فوتو ميديا الشاملة</h1>
          </div>
          {authed && (
            <div className="flex gap-2">
              <Link href="/" className="inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-5 text-xs font-bold text-white">
                معاينة الموقع ←
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await fetch("/api/admin/auth", { method: "DELETE" });
                  setAuthed(false);
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 px-4 text-xs font-bold text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>خروج</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8">
        {!checked ? (
          <p className="py-16 text-center text-sm text-[var(--muted-fg)]">جارٍ التحقق…</p>
        ) : !authed ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-sm">
            <ShieldCheck className="h-9 w-9 text-[var(--primary)]" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-extrabold">دخول لوحة الإدارة</h2>
            <p className="mt-1 text-xs text-[var(--muted-fg)]">مدخل مخفي خاص بفريق فوتوميديا فقط.</p>
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label htmlFor="admPw" className="mb-1.5 block text-xs font-bold">
                  كلمة مرور الإدارة
                </label>
                <input
                  id="admPw"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور…"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                />
              </div>
              {authError && <p role="alert" className="text-xs font-semibold text-red-600">{authError}</p>}
              <button
                type="submit"
                disabled={authBusy}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] text-sm font-bold text-white"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{authBusy ? "جارٍ الدخول…" : "فتح لوحة التحكم"}</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Sidebar */}
            <aside className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs lg:col-span-3">
              <nav aria-label="أقسام لوحة الإدارة" className="flex flex-col gap-1.5">
                {[
                  { id: "cms", label: "الافتتاحية والقوائم", icon: Sliders },
                  { id: "content", label: "تحرير بيانات الموقع", icon: FileEdit },
                  { id: "archives", label: `الأرشيف بالمجلد (${archives.length})`, icon: FolderOpen },
                  { id: "specials", label: `الفنانون والطاقم (${specialAccounts.length})`, icon: Users },
                  { id: "requests", label: `التوثيق والمختارات (${pendingReqCount})`, icon: UserCheck },
                  { id: "reviews", label: `تقييمات العملاء (${reviews.length})`, icon: Star },
                  { id: "theme", label: "الألوان والتواصل", icon: Palette },
                  { id: "sessions", label: `جلسات الإدارة (${sessions.length})`, icon: ShieldCheck },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id as typeof tab)}
                      className={`flex h-11 items-center gap-2.5 rounded-xl px-3.5 text-right text-xs font-bold transition-colors ${
                        tab === item.id
                          ? "bg-[var(--accent)] text-[var(--primary)]"
                          : "text-[var(--muted-fg)] hover:bg-[var(--muted)]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Main Panel */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs lg:col-span-9">
              {/* TAB 1: SPLASH & CMS SECTIONS */}
              {tab === "cms" && (
                <div className="space-y-5">
                  <h2 className="text-xl font-extrabold">التحكم بالواجهة الافتتاحية وأقسام الموقع</h2>

                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--primary)]/30 bg-[var(--accent)] p-4">
                    <div>
                      <div className="text-sm font-bold">الواجهة الافتتاحية — إنترو شعار PHOTO MEDIA الضوئي</div>
                      <div className="text-xs text-[var(--muted-fg)]">
                        {splashEnabled
                          ? "مفعّلة — تظهر عند فتح الصفحة الرئيسية"
                          : "مخفية — يدخل الزائر مباشرة إلى الصفحة الرئيسية"}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !splashEnabled;
                        setSplashEnabled(next);
                        void saveCmsSettings(
                          { splash_enabled: next ? "1" : "0" },
                          next ? "تم تفعيل الواجهة الافتتاحية." : "تم إخفاء الواجهة الافتتاحية."
                        );
                      }}
                      className={`rounded-full px-5 py-2 text-xs font-bold text-white ${
                        splashEnabled ? "bg-[var(--primary)]" : "bg-slate-500"
                      }`}
                    >
                      {splashEnabled ? "ظاهرة (اضغط للإخفاء)" : "مخفية (اضغط للإظهار)"}
                    </button>
                  </div>

                  {/* Client Portal Vault View Switcher (3D Corridor vs Classic Grid) */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4">
                    <div>
                      <div className="text-sm font-bold">نمط عرض أرشيف العميل بعد تسجيل الدخول (/portal)</div>
                      <div className="text-xs text-[var(--muted-fg)]">
                        {vaultViewMode === "3d"
                          ? "الممر ثلاثي الأبعاد (3D Vault) — تعرض صور العميل ومقاطعه على جداري ممر سينمائي تفاعلي"
                          : "الواجهة الكلاسيكية الشبكية — عرض الصور والمجلدات بنظام البطاقات الشبكي التقليدي"}
                      </div>
                    </div>
                    <div className="inline-flex gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setVaultViewMode("3d");
                          void saveCmsSettings(
                            { vault_view_mode: "3d" },
                            "تم اعتماد عرض الممر ثلاثي الأبعاد (3D Vault) لأرشيف العملاء."
                          );
                        }}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                          vaultViewMode === "3d"
                            ? "bg-[var(--primary)] text-white"
                            : "text-[var(--muted-fg)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        الممر ثلاثي الأبعاد (3D)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVaultViewMode("classic");
                          void saveCmsSettings(
                            { vault_view_mode: "classic" },
                            "تم اعتماد العرض الكلاسيكي الشبكي لأرشيف العملاء."
                          );
                        }}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                          vaultViewMode === "classic"
                            ? "bg-[var(--primary)] text-white"
                            : "text-[var(--muted-fg)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        العرض الكلاسيكي (شبكي)
                      </button>
                    </div>
                  </div>

                  {/* Portal Login Mode Control */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 space-y-3">
                    <div>
                      <div className="text-sm font-bold">خيارات تسجيل الدخول برمز الوصول في بوابة العملاء (/portal)</div>
                      <div className="text-xs text-[var(--muted-fg)]">
                        تحكم بما إذا كان الدخول يتطلب رمز الوصول فقط أم يتطلب أيضاً إدخال الاسم ورقم الهاتف.
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          {
                            id: "identity_students_code_specials" as const,
                            label: "بالرمز فقط للفنانين والطاقم + الاسم والرقم للخريجين",
                          },
                          {
                            id: "code_only" as const,
                            label: "الدخول بالرمز فقط للجميع",
                          },
                          {
                            id: "code_and_identity" as const,
                            label: "بالرمز والاسم والرقم للجميع",
                          },
                        ]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setPortalLoginMode(opt.id);
                            void saveCmsSettings(
                              { portal_login_mode: opt.id },
                              "تم تحديث خيارات تسجيل الدخول في بوابة العملاء."
                            );
                          }}
                          className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                            portalLoginMode === opt.id
                              ? "bg-[var(--primary)] text-white"
                              : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-fg)] hover:text-[var(--foreground)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Phone Prompt After Login Control */}
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4">
                    <div>
                      <div className="text-sm font-bold">خانة إضافة رقم الواتساب بعد الدخول الأول (للإشعارات والعروض)</div>
                      <div className="text-xs text-[var(--muted-fg)]">
                        تظهر تلقائياً للفنانين أو العملاء الذين لم يُسجّل رقم هاتفهم بعد.
                      </div>
                    </div>
                    <div className="inline-flex gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] p-1">
                      {(
                        [
                          { id: "optional" as const, label: "اختياري" },
                          { id: "required" as const, label: "إلزامي" },
                          { id: "off" as const, label: "مخفي" },
                        ]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setPortalPhonePromptMode(opt.id);
                            void saveCmsSettings(
                              { portal_phone_prompt_mode: opt.id },
                              "تم تحديث إعداد خانة رقم الهاتف بعد الدخول."
                            );
                          }}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                            portalPhonePromptMode === opt.id
                              ? "bg-[var(--primary)] text-white"
                              : "text-[var(--muted-fg)] hover:text-[var(--foreground)]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {sections.map((sec, idx) => (
                      <div
                        key={sec.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              aria-label="تحريك للأعلى"
                              onClick={() => {
                                if (idx === 0) return;
                                const next = [...sections];
                                [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                setSections(next);
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === sections.length - 1}
                              aria-label="تحريك للأسفل"
                              onClick={() => {
                                if (idx === sections.length - 1) return;
                                const next = [...sections];
                                [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                setSections(next);
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            value={sec.navLabel}
                            aria-label={`اسم قائمة ${sec.id}`}
                            onChange={(e) => {
                              const next = [...sections];
                              next[idx] = { ...sec, navLabel: e.target.value };
                              setSections(next);
                            }}
                            className="h-9 w-52 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold"
                          />
                          <span className="hidden font-mono text-[10px] text-[var(--muted-fg)] sm:inline" dir="ltr">
                            #{sec.id}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...sections];
                            next[idx] = { ...sec, visible: !sec.visible };
                            setSections(next);
                          }}
                          className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                            sec.visible
                              ? "bg-[var(--primary)] text-white"
                              : "bg-[var(--card)] text-[var(--muted-fg)] border border-[var(--border)]"
                          }`}
                        >
                          {sec.visible ? "ظاهر" : "مخفي"}
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => void saveCmsSettings({ sections_json: sections })}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>حفظ ترتيب وظهور الأقسام</span>
                  </button>
                </div>
              )}

              {/* TAB 1B: FULL SITE CONTENT CMS EDITOR */}
              {tab === "content" && (
                <AdminContentEditor
                  value={siteContent}
                  onChange={setSiteContent}
                  onSave={(next) =>
                    void saveCmsSettings(
                      { content_json: next },
                      "تم حفظ جميع تعديلات نصوص وبطائق الموقع بنجاح."
                    )
                  }
                />
              )}

              {/* TAB 2: ARCHIVES BY FOLDER */}
              {tab === "archives" && (
                <div>
                  {!openArchiveId ? (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-xl font-extrabold">إدارة مجلدات الأرشيف (Google Drive)</h2>
                        <p className="mt-1 text-xs text-[var(--muted-fg)]">
                          أضف رابط أي مجلد Google Drive عام (مشارك بوضع «أي شخص لديه الرابط») ليقوم الموقع بتحليل المجلدات والأسماء والصور تلقائياً، أو عدّل وأعد مزامنة المجلدات الحالية.
                        </p>
                      </div>

                      {/* Add New Archive Folder Form */}
                      <form
                        onSubmit={handleCreateArchive}
                        className="rounded-2xl border border-[var(--primary)]/35 bg-[var(--muted)] p-4 space-y-3"
                      >
                        <div className="text-sm font-extrabold">+ إضافة مجلد أرشيف جديد وتحليله من درايف</div>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                          <input
                            required
                            aria-label="اسم الدفعة أو المناسبة"
                            value={newArchTitle}
                            onChange={(e) => setNewArchTitle(e.target.value)}
                            placeholder="اسم الدفعة أو المناسبة…"
                            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                          />
                          <select
                            aria-label="تصنيف الأرشيف"
                            value={newArchCat}
                            onChange={(e) => setNewArchCat(e.target.value)}
                            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold"
                          >
                            <option value="graduation">تخرجات</option>
                            <option value="wedding">أعراس</option>
                            <option value="events">فعاليات ومؤتمرات</option>
                            <option value="commercial">إعلانات ومشاريع</option>
                          </select>
                          <input
                            required
                            aria-label="رابط مجلد Google Drive"
                            dir="ltr"
                            value={newArchUrl}
                            onChange={(e) => setNewArchUrl(e.target.value)}
                            placeholder="https://drive.google.com/drive/folders/…"
                            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs sm:col-span-2"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <input
                            value={newArchLoc}
                            onChange={(e) => setNewArchLoc(e.target.value)}
                            placeholder="المدينة / الموقع (مثال: عدن)"
                            className="h-9 w-48 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                          />
                          <button
                            type="submit"
                            disabled={archBusy}
                            className="gradient-btn inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-bold text-white disabled:opacity-60"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>{archBusy ? "جارٍ تحليل المجلد…" : "تحليل وإضافة المجلد من درايف"}</span>
                          </button>
                        </div>
                      </form>

                      {/* Inline Edit Archive Panel */}
                      {editingArch && (
                        <form
                          onSubmit={handleSaveArchiveEdit}
                          className="rounded-2xl border border-[var(--primary)] bg-[var(--accent)] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-extrabold">تعديل مجلد: {editingArch.title}</span>
                            <button
                              type="button"
                              onClick={() => setEditingArch(null)}
                              className="text-xs font-bold underline"
                            >
                              إلغاء
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <input
                              required
                              value={editingArch.title}
                              onChange={(e) => setEditingArch({ ...editingArch, title: e.target.value })}
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                            />
                            <select
                              value={editingArch.category}
                              onChange={(e) => setEditingArch({ ...editingArch, category: e.target.value })}
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold"
                            >
                              <option value="graduation">تخرجات</option>
                              <option value="wedding">أعراس</option>
                              <option value="events">فعاليات ومؤتمرات</option>
                              <option value="commercial">إعلانات ومشاريع</option>
                            </select>
                            <input
                              required
                              dir="ltr"
                              value={editingArch.drive_folder_url}
                              onChange={(e) =>
                                setEditingArch({ ...editingArch, drive_folder_url: e.target.value })
                              }
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs sm:col-span-2"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={archBusy}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-xs font-bold text-white"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>{archBusy ? "جارٍ الحفظ والمزامنة…" : "حفظ وإعادة تحليل درايف"}</span>
                          </button>
                        </form>
                      )}

                      {/* Existing Archives Grid */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {archives.map((a) => (
                          <div
                            key={a.id}
                            className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-5 text-right transition-colors hover:border-[var(--primary)]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]">
                                {a.category === "graduation"
                                  ? "تخرجات"
                                  : a.category === "wedding"
                                    ? "أعراس"
                                    : a.category === "events"
                                      ? "فعاليات"
                                      : a.category}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={archBusy}
                                  aria-label={`إعادة تحليل مجلد ${a.title} من درايف`}
                                  title="إعادة تحليل المجلد من درايف"
                                  onClick={() => void handleResyncArchive(a)}
                                  className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-1.5 text-xs hover:border-[var(--primary)]"
                                >
                                  <RefreshCw className={`h-3.5 w-3.5 ${archBusy ? "animate-spin" : ""}`} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  title="تعديل بيانات المجلد"
                                  onClick={() => setEditingArch(a)}
                                  className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[11px] font-bold hover:border-[var(--primary)]"
                                >
                                  تعديل
                                </button>
                                <button
                                  type="button"
                                  aria-label={`حذف مجلد ${a.title}`}
                                  title="حذف المجلد"
                                  onClick={() => void handleDeleteArchive(a)}
                                  className="rounded-lg border border-red-400/40 bg-[var(--card)] p-1.5 text-red-500"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                            <h3 className="mt-3 text-base font-extrabold">{a.title}</h3>
                            <p className="mt-1 text-xs text-[var(--muted-fg)]">
                              {a.student_count} مجلد طالب/عميل · {a.details_granted_count} صلاحية تفاصيل ·{" "}
                              {a.honors_granted_count} تكريم عام
                            </p>
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setOpenArchiveId(a.id)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
                              >
                                <FolderOpen className="h-3.5 w-3.5" />
                                <span>فتح المجلد والرموز</span>
                              </button>
                              <a
                                href={a.drive_folder_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 text-xs font-bold"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>درايف</span>
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenArchiveId(null);
                            setShowManualForm(false);
                          }}
                          className="rounded-full border border-[var(--border)] px-4 py-1.5 text-xs font-bold"
                        >
                          → العودة للمجلدات
                        </button>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setShowManualForm((v) => !v)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--primary)] bg-[var(--accent)] px-4 text-xs font-bold text-[var(--primary)]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{showManualForm ? "إغلاق النموذج" : "إنشاء رمز يدوي لشخص"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={exportCsv}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>تصدير CSV</span>
                          </button>
                        </div>
                      </div>

                      {showManualForm && (
                        <form
                          onSubmit={handleManualCreateMember}
                          className="mt-4 space-y-3 rounded-2xl border border-[var(--primary)]/40 bg-[var(--muted)] p-4"
                        >
                          <div className="text-sm font-extrabold">
                            + إضافة شخص وإنشاء رمز دخول يدوي (خريج / فنان / ضيف / عريس / عميل)
                          </div>
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                            <input
                              required
                              value={mFullName}
                              onChange={(e) => setMFullName(e.target.value)}
                              placeholder="الاسم الكامل أو اسم الفقرة…"
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                            />
                            <select
                              value={mMemberType}
                              onChange={(e) => setMMemberType(e.target.value as typeof mMemberType)}
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold"
                            >
                              <option value="student">خريج / طالب</option>
                              <option value="artist">فنان / مقدم</option>
                              <option value="segment">فقرة حفل</option>
                              <option value="guest">ضيف / حضور</option>
                              <option value="groom">عريس / زفاف</option>
                              <option value="client">عميل / شركة</option>
                            </select>
                            <select
                              value={mGender}
                              onChange={(e) => setMGender(e.target.value as "boys" | "girls")}
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold"
                            >
                              <option value="boys">قسم الأولاد / عام</option>
                              <option value="girls">قسم البنات</option>
                            </select>
                            <input
                              dir="ltr"
                              value={mCustomCode}
                              onChange={(e) => setMCustomCode(e.target.value)}
                              placeholder="رمز مخصص (اتركه فارغاً للتوليد التلقائي)…"
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs"
                            />
                            <input
                              dir="ltr"
                              value={mPhone}
                              onChange={(e) => setMPhone(e.target.value)}
                              placeholder="رقم الجوال (اختياري)…"
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs"
                            />
                            <input
                              dir="ltr"
                              value={mDriveUrl}
                              onChange={(e) => setMDriveUrl(e.target.value)}
                              placeholder="رابط مجلد درايف الخاص (اختياري)"
                              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs"
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap gap-4 text-xs font-bold">
                              <label className="flex cursor-pointer items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={mDetails}
                                  onChange={(e) => setMDetails(e.target.checked)}
                                  className="accent-[var(--primary)]"
                                />
                                <span>صلاحية التفاصيل</span>
                              </label>
                              <label className="flex cursor-pointer items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={mHonors}
                                  onChange={(e) => setMHonors(e.target.checked)}
                                  className="accent-[var(--primary)]"
                                />
                                <span>صلاحية التكريم العام</span>
                              </label>
                            </div>
                            <button
                              type="submit"
                              disabled={mBusy}
                              className="gradient-btn inline-flex h-9 items-center gap-1.5 rounded-full px-5 text-xs font-bold text-white disabled:opacity-60"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>{mBusy ? "جارٍ الإنشاء…" : "حفظ وإنشاء الرمز"}</span>
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="relative flex-1 min-w-[220px]">
                          <Search className="pointer-events-none absolute top-3 right-3 h-4 w-4 text-[var(--muted-fg)]" aria-hidden="true" />
                          <input
                            type="search"
                            aria-label="بحث في الأرشيف بالاسم أو الرمز"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="ابحث بالاسم أو الرمز…"
                            className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pr-9 pl-3 text-xs"
                          />
                        </div>
                        <div className="inline-flex flex-wrap gap-1 rounded-full bg-[var(--muted)] p-1">
                          {[
                            { id: "all", label: "الكل" },
                            { id: "boys", label: "أولاد" },
                            { id: "girls", label: "بنات" },
                            { id: "artists", label: "الفنانون والفقرات والضيوف" },
                          ].map((g) => (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => setGenderFilter(g.id as typeof genderFilter)}
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                genderFilter === g.id ? "bg-[var(--primary)] text-white" : "text-[var(--muted-fg)]"
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {selectedIds.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold">
                          <span>محدد: {selectedIds.length}</span>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => void bulkUpdate({ can_access_details: true })} className="rounded-full bg-[var(--primary)] px-3 py-1 text-white">
                              منح التفاصيل
                            </button>
                            <button type="button" onClick={() => void bulkUpdate({ can_access_honors: true })} className="rounded-full bg-[var(--primary)] px-3 py-1 text-white">
                              منح التكريم
                            </button>
                            <button type="button" onClick={() => void bulkUpdate({ can_access_details: false, can_access_honors: false })} className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1">
                              سحب المشترك
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="mt-4 overflow-x-auto rounded-xl border border-[var(--border)]">
                        <table className="w-full min-w-[700px] text-right text-xs">
                          <thead className="border-b border-[var(--border)] bg-[var(--muted)] text-[var(--muted-fg)]">
                            <tr>
                              <th className="p-3">
                                <input
                                  type="checkbox"
                                  aria-label="تحديد الكل"
                                  checked={filteredStudents.length > 0 && selectedIds.length === filteredStudents.length}
                                  onChange={(e) => setSelectedIds(e.target.checked ? filteredStudents.map((s) => s.id) : [])}
                                />
                              </th>
                              <th className="p-3">الطالب / العميل</th>
                              <th className="p-3">رقم الجوال</th>
                              <th className="p-3">الرمز</th>
                              <th className="p-3">التفاصيل</th>
                              <th className="p-3">تكريم عام</th>
                              <th className="p-3">QR / درايف</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border)]">
                            {filteredStudents.map((s) => (
                              <tr key={s.id}>
                                <td className="p-3">
                                  <input
                                    type="checkbox"
                                    aria-label={`تحديد ${s.full_name}`}
                                    checked={selectedIds.includes(s.id)}
                                    onChange={(e) =>
                                      setSelectedIds((prev) =>
                                        e.target.checked ? [...prev, s.id] : prev.filter((x) => x !== s.id)
                                      )
                                    }
                                  />
                                </td>
                                <td className="p-3 font-bold">
                                  <div>{s.full_name}</div>
                                  {s.member_type && s.member_type !== "student" && (
                                    <span className="mt-0.5 inline-block rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                                      {s.member_type === "artist"
                                        ? "فنان / مقدم"
                                        : s.member_type === "guest"
                                          ? "ضيوف وحضور"
                                          : s.member_type === "groom"
                                            ? "عريس / زفاف"
                                            : s.member_type === "client"
                                              ? "عميل / شركة"
                                              : "فقرة حفل"}
                                    </span>
                                  )}
                                </td>
                                <td className="p-3">
                                  {s.phone ? (
                                    <a
                                      href={`https://wa.me/967${s.phone.replace(/\D/g, "")}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      dir="ltr"
                                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--muted)] px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-500 hover:underline"
                                    >
                                      {s.phone}
                                    </a>
                                  ) : (
                                    <span className="text-[11px] text-[var(--muted-fg)]">—</span>
                                  )}
                                </td>
                                <td className="p-3">
                                  <div className="flex items-center gap-1">
                                    <code className="rounded bg-[var(--muted)] px-2 py-0.5 font-mono text-[var(--primary)]">{s.access_code}</code>
                                    <button
                                      type="button"
                                      aria-label={`نسخ رمز ${s.full_name}`}
                                      title="نسخ الرمز"
                                      onClick={() => {
                                        void navigator.clipboard.writeText(s.access_code);
                                        setCopiedId(s.id);
                                        setTimeout(() => setCopiedId(null), 1400);
                                      }}
                                      className="p-1"
                                    >
                                      {copiedId === s.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`تجديد رمز ${s.full_name}`}
                                      title="تجديد الرمز تلقائياً"
                                      onClick={() => void regenerateCode(s)}
                                      className="p-1"
                                    >
                                      <RefreshCw className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`إنشاء رمز مخصص لـ ${s.full_name}`}
                                      title="إنشاء رمز دخول مخصص"
                                      onClick={() => {
                                        if (editingStudentCodeId === s.id) {
                                          setEditingStudentCodeId(null);
                                        } else {
                                          setEditingStudentCodeId(s.id);
                                          setEditingStudentCodeVal(s.access_code);
                                        }
                                      }}
                                      className="p-1 text-[var(--primary)]"
                                    >
                                      <FileEdit className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  {editingStudentCodeId === s.id && (
                                    <div className="mt-1.5 flex items-center gap-1">
                                      <input
                                        dir="ltr"
                                        value={editingStudentCodeVal}
                                        onChange={(e) => setEditingStudentCodeVal(e.target.value)}
                                        placeholder="PM-…"
                                        className="h-7 w-32 rounded-lg border border-[var(--primary)] bg-[var(--card)] px-2 font-mono text-[11px] uppercase"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => void saveCustomStudentCode(s)}
                                        className="h-7 rounded-lg bg-[var(--primary)] px-2 text-[10px] font-bold text-white"
                                      >
                                        حفظ
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingStudentCodeId(null)}
                                        className="h-7 rounded-lg border border-[var(--border)] px-2 text-[10px] font-bold"
                                      >
                                        إلغاء
                                      </button>
                                    </div>
                                  )}
                                </td>
                                <td className="p-3">
                                  <button
                                    type="button"
                                    onClick={() => void toggleStudentField(s, "can_access_details")}
                                    className={`rounded-full px-3 py-1 font-bold ${
                                      s.can_access_details ? "bg-[var(--primary)] text-white" : "bg-[var(--muted)] text-[var(--muted-fg)]"
                                    }`}
                                  >
                                    {s.can_access_details ? "مسموح" : "مقفل"}
                                  </button>
                                </td>
                                <td className="p-3">
                                  <button
                                    type="button"
                                    onClick={() => void toggleStudentField(s, "can_access_honors")}
                                    className={`rounded-full px-3 py-1 font-bold ${
                                      s.can_access_honors ? "bg-[var(--primary)] text-white" : "bg-[var(--muted)] text-[var(--muted-fg)]"
                                    }`}
                                  >
                                    {s.can_access_honors ? "مسموح" : "مقفل"}
                                  </button>
                                </td>
                                <td className="p-3">
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      title={`الدخول إلى أرشيف ${s.full_name} داخل الموقع`}
                                      onClick={() => void handleAdminEnterArchive(s)}
                                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-2.5 py-1.5 text-[11px] font-bold text-white hover:opacity-90"
                                    >
                                      <LogIn className="h-3.5 w-3.5" />
                                      <span>دخول</span>
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`بطاقة QR لـ ${s.full_name}`}
                                      onClick={() => setQrStudent(s)}
                                      className="rounded-lg border border-[var(--border)] p-1.5 hover:border-[var(--primary)]"
                                    >
                                      <QrCode className="h-3.5 w-3.5" />
                                    </button>
                                    <a
                                      href={`https://drive.google.com/drive/folders/${s.drive_folder_id}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`فتح مجلد ${s.full_name} على درايف`}
                                      className="rounded-lg border border-[var(--border)] p-1.5 hover:border-[var(--primary)]"
                                    >
                                      <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2B: SPECIAL ACCOUNTS (ARTISTS, CREW, SEGMENTS, GUESTS) */}
              {tab === "specials" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold">
                        قسم الفنانين والفقرات وفريق التصوير والتنظيم
                      </h2>
                      <p className="mt-1 text-xs text-[var(--muted-fg)]">
                        فرز موحّد لجميع المجلدات غير المرتبطة بالخريجين برمز دخول واحد لكل فنان أو فريق، مع ترتيب صوره داخل البوابة حسب كل حفل تخرج.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={specialBusy}
                      onClick={async () => {
                        setSpecialBusy(true);
                        try {
                          const res = await fetch("/api/admin/specials", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "sync" }),
                          });
                          const d = (await res.json()) as { message?: string };
                          await loadAll();
                          showToast(d.message || "تمت المزامنة بنجاح.");
                        } finally {
                          setSpecialBusy(false);
                        }
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-xs font-bold text-white disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${specialBusy ? "animate-spin" : ""}`} />
                      <span>فرز ومزامنة تلقائية من الأرشيفات</span>
                    </button>
                  </div>

                  {/* Create New Special Account */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newSpName.trim()) return;
                      setSpecialBusy(true);
                      try {
                        const res = await fetch("/api/admin/specials", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "create",
                            name: newSpName.trim(),
                            role_category: newSpCat,
                            customCode: newSpCode.trim(),
                            phone: newSpPhone.trim(),
                          }),
                        });
                        const d = (await res.json()) as { message?: string; error?: string };
                        if (res.ok) {
                          setNewSpName("");
                          setNewSpCode("");
                          setNewSpPhone("");
                          await loadAll();
                          showToast(d.message || "تم إنشاء الحساب.");
                        } else {
                          showToast(d.error || "تعذر الإنشاء.");
                        }
                      } finally {
                        setSpecialBusy(false);
                      }
                    }}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 space-y-3"
                  >
                    <div className="text-xs font-extrabold">+ إضافة فنان / فريق / فقرة برمز موحّد</div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      <input
                        required
                        value={newSpName}
                        onChange={(e) => setNewSpName(e.target.value)}
                        placeholder="الاسم (مثال: الفنان ماجد باشماخ)"
                        className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                      />
                      <select
                        value={newSpCat}
                        onChange={(e) => setNewSpCat(e.target.value as typeof newSpCat)}
                        className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold"
                      >
                        <option value="artist">فنان / مقدم / فرقة</option>
                        <option value="crew">فريق التصوير / التنظيم</option>
                        <option value="segment">فقرة حفل</option>
                        <option value="guest">ضيوف وحضور</option>
                      </select>
                      <input
                        dir="ltr"
                        value={newSpCode}
                        onChange={(e) => setNewSpCode(e.target.value)}
                        placeholder="رمز مخصص (اختياري)"
                        className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs"
                      />
                      <div className="flex gap-2">
                        <input
                          dir="ltr"
                          value={newSpPhone}
                          onChange={(e) => setNewSpPhone(e.target.value)}
                          placeholder="واتساب (اختياري)"
                          className="h-10 flex-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs"
                        />
                        <button
                          type="submit"
                          disabled={specialBusy}
                          className="gradient-btn h-10 rounded-xl px-4 text-xs font-bold text-white"
                        >
                          إضافة
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Filter & Search */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="pointer-events-none absolute top-3 right-3 h-4 w-4 text-[var(--muted-fg)]" />
                      <input
                        type="search"
                        value={specialQuery}
                        onChange={(e) => setSpecialQuery(e.target.value)}
                        placeholder="ابحث باسم الفنان أو الفريق أو الرمز…"
                        className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] pr-9 pl-3 text-xs"
                      />
                    </div>
                    <div className="inline-flex flex-wrap gap-1 rounded-full bg-[var(--muted)] p-1">
                      {(
                        [
                          { id: "all", label: "الكل" },
                          { id: "artist", label: "الفنانون والمقدمون" },
                          { id: "crew", label: "فريق التصوير والتنظيم" },
                          { id: "segment", label: "الفقرات والفرق" },
                          { id: "guest", label: "الضيوف والحضور" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setSpecialFilter(f.id)}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            specialFilter === f.id
                              ? "bg-[var(--primary)] text-white"
                              : "text-[var(--muted-fg)]"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Special Accounts Cards */}
                  <div className="space-y-3">
                    {specialAccounts
                      .filter((a) => {
                        if (specialFilter !== "all" && a.role_category !== specialFilter) return false;
                        const q = specialQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          a.name.toLowerCase().includes(q) ||
                          a.access_code.toLowerCase().includes(q)
                        );
                      })
                      .map((acc) => (
                        <div
                          key={acc.id}
                          className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-base font-extrabold">{acc.name}</span>
                                <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                                  {acc.role_category === "crew"
                                    ? "فريق التصوير / التنظيم"
                                    : acc.role_category === "artist"
                                      ? "فنان / مقدم / فرقة"
                                      : acc.role_category === "guest"
                                        ? "ضيوف وحضور"
                                        : "فقرة حفل"}
                                </span>
                                <span className="text-[11px] text-[var(--muted-fg)]">
                                  ({acc.folders.length} حفل / فعالية)
                                </span>
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                <code className="rounded bg-[var(--card)] px-2.5 py-1 font-mono font-bold text-[var(--primary)] border border-[var(--border)]">
                                  {acc.access_code}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void navigator.clipboard.writeText(acc.access_code);
                                    showToast(`تم نسخ رمز ${acc.name}`);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[11px] font-bold"
                                >
                                  <Copy className="h-3 w-3" /> نسخ
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await fetch("/api/admin/specials", {
                                      method: "PATCH",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({ id: acc.id, regenerateCode: true }),
                                    });
                                    if (res.ok) {
                                      await loadAll();
                                      showToast("تم تجديد الرمز الموحّد.");
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[11px] font-bold"
                                >
                                  <RefreshCw className="h-3 w-3" /> تجديد
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingSpId === acc.id) {
                                      setEditingSpId(null);
                                    } else {
                                      setEditingSpId(acc.id);
                                      setEditingSpCode(acc.access_code);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[11px] font-bold"
                                >
                                  <FileEdit className="h-3 w-3" /> تعديل الرمز يدوياً
                                </button>
                              </div>
                              {editingSpId === acc.id && (
                                <form
                                  onSubmit={async (e) => {
                                    e.preventDefault();
                                    if (!editingSpCode.trim()) return;
                                    const res = await fetch("/api/admin/specials", {
                                      method: "PATCH",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({
                                        id: acc.id,
                                        customCode: editingSpCode.trim(),
                                      }),
                                    });
                                    if (res.ok) {
                                      setEditingSpId(null);
                                      await loadAll();
                                      showToast(`تم حفظ الرمز اليدوي لـ ${acc.name}`);
                                    } else {
                                      showToast("تعذر حفظ الرمز (قد يكون مستخدماً مسبقاً).");
                                    }
                                  }}
                                  className="mt-2 flex flex-wrap items-center gap-2"
                                >
                                  <input
                                    dir="ltr"
                                    required
                                    value={editingSpCode}
                                    onChange={(e) => setEditingSpCode(e.target.value)}
                                    placeholder="PM-ART-..."
                                    className="h-8 w-44 rounded-lg border border-[var(--primary)] bg-[var(--card)] px-2.5 font-mono text-xs uppercase"
                                  />
                                  <button
                                    type="submit"
                                    className="h-8 rounded-lg bg-[var(--primary)] px-3 text-[11px] font-bold text-white"
                                  >
                                    حفظ
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingSpId(null)}
                                    className="h-8 rounded-lg border border-[var(--border)] px-2.5 text-[11px] font-bold"
                                  >
                                    إلغاء
                                  </button>
                                </form>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await fetch("/api/admin/enter-portal", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ specialAccountId: acc.id }),
                                  });
                                  if (res.ok) {
                                    window.open("/portal", "_blank", "noopener,noreferrer");
                                    showToast(`تم فتح أرشيف ${acc.name} مفروزاً حسب الحفل.`);
                                  }
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
                              >
                                <LogIn className="h-3.5 w-3.5" />
                                <span>دخول للأرشيف</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setQrStudent({
                                    full_name: acc.name,
                                    access_code: acc.access_code,
                                    phone: acc.phone,
                                  })
                                }
                                title="بطاقة QR ورابط الدخول المباشر"
                                className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-bold hover:border-[var(--primary)]"
                              >
                                <QrCode className="h-3.5 w-3.5" />
                                <span>QR</span>
                              </button>
                              <a
                                href={`https://wa.me/${acc.phone ? "967" + acc.phone.replace(/\D/g, "") : ""}?text=${encodeURIComponent(`مرحباً ${acc.name}،\nرمز دخولك لأرشيف فوتوميديا: ${acc.access_code}\nرابط الدخول المباشر:\n${typeof window !== "undefined" ? window.location.origin : ""}/portal?code=${encodeURIComponent(acc.access_code)}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 text-xs font-bold"
                              >
                                <MessageCircle className="h-3.5 w-3.5 text-emerald-500" />
                                <span>واتساب</span>
                              </a>
                            </div>
                          </div>

                          {acc.folders.length > 0 && (
                            <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-2.5">
                              {acc.folders.map((fl) => (
                                <a
                                  key={`${acc.id}-${fl.student_id}`}
                                  href={`https://drive.google.com/drive/folders/${fl.drive_folder_id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--primary)]"
                                >
                                  <FolderOpen className="h-3 w-3 text-[var(--primary)]" />
                                  <span>{fl.archive_title}</span>
                                  {fl.is_joint === 1 && (
                                    <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                                      مشترك ({fl.folder_name})
                                    </span>
                                  )}
                                  <ExternalLink className="h-2.5 w-2.5 opacity-60" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* TAB 3: VERIFICATIONS & ALBUM FAVORITES */}
              {tab === "requests" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold">طلبات التوثيق وإثبات الهوية</h2>
                    <div className="mt-4 space-y-3">
                      {requests.length === 0 ? (
                        <p className="text-xs text-[var(--muted-fg)]">لا توجد طلبات حالياً.</p>
                      ) : (
                        requests.map((r) => (
                          <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4">
                            <div className="text-xs space-y-1">
                              <div className="text-sm font-bold">
                                {r.submitted_name}{" "}
                                <span className="text-xs text-[var(--primary)]">
                                  ({r.status === "pending" ? "معلّق" : r.status === "approved" ? "معتمد" : "مرفوض"})
                                </span>
                              </div>
                              <div className="text-[var(--muted-fg)]">
                                {r.batch_name || "دفعة تخرج"} · {r.university || "عدن"} · قيد: {r.university_id} · جوال:{" "}
                                <span dir="ltr">{r.phone}</span>
                              </div>
                              {r.proof_image_path && (
                                <a href={r.proof_image_path} target="_blank" rel="noopener noreferrer" className="inline-block font-bold text-[var(--primary)] underline">
                                  معاينة صورة الإثبات
                                </a>
                              )}
                            </div>
                            <div className="flex gap-2">
                              {r.status === "pending" && (
                                <>
                                  <button type="button" onClick={() => void reviewReq(r, "approve")} className="inline-flex h-9 items-center gap-1 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white">
                                    <CheckCircle2 className="h-3.5 w-3.5" /> اعتماد
                                  </button>
                                  <button type="button" onClick={() => void reviewReq(r, "reject")} className="inline-flex h-9 items-center gap-1 rounded-full border border-red-400 px-3 text-xs font-bold text-red-600">
                                    <XCircle className="h-3.5 w-3.5" /> رفض
                                  </button>
                                </>
                              )}
                              {r.access_code && (
                                <a
                                  href={`https://wa.me/967${r.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`مرحباً ${r.submitted_name}، رمز دخولك لأرشيف فوتوميديا: ${r.access_code}`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-9 items-center gap-1 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" /> واتساب
                                </a>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="border-t border-[var(--border)] pt-5">
                    <h3 className="flex items-center gap-2 text-base font-extrabold">
                      <Heart className="h-4 w-4 text-rose-500" aria-hidden="true" />
                      <span>قوائم الصور المفضلة للألبوم المرسلة من العملاء</span>
                    </h3>
                    <div className="mt-3 space-y-2">
                      {favorites.length === 0 ? (
                        <p className="text-xs text-[var(--muted-fg)]">لم يرسل أي عميل مختارات بعد.</p>
                      ) : (
                        favorites.map((f) => {
                          let list: string[] = [];
                          try {
                            list = JSON.parse(f.files_json);
                          } catch {
                            list = [];
                          }
                          return (
                            <div key={f.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3.5 text-xs">
                              <strong>{f.student_name}</strong> ({f.archive_title}):{" "}
                              <span className="text-[var(--muted-fg)]">{list.join(" · ")}</span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: REVIEWS */}
              {tab === "reviews" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-extrabold">تقييمات وملاحظات العملاء</h2>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !reviewsVisible;
                        setReviewsVisible(next);
                        void saveCmsSettings(
                          { reviews_visible: next ? "1" : "0" },
                          next
                            ? "تم إظهار قسم تقييمات وملاحظات العملاء في الموقع."
                            : "تم إخفاء قسم تقييمات وملاحظات العملاء من الموقع."
                        );
                      }}
                      className={`rounded-full px-5 py-2 text-xs font-bold text-white ${
                        reviewsVisible ? "bg-[var(--primary)]" : "bg-slate-500"
                      }`}
                    >
                      {reviewsVisible
                        ? "قسم التقييمات ظاهر بالموقع (اضغط للإخفاء)"
                        : "قسم التقييمات مخفي من الموقع (اضغط للإظهار)"}
                    </button>
                  </div>
                  <p className="text-xs text-[var(--muted-fg)]">
                    يمكنك إظهار أو إخفاء قسم التقييمات بالكامل من الزر أعلاه، أو التحكم بنشر وإخفاء كل تقييم على حدة:
                  </p>
                  {reviews.map((r) => (
                    <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4">
                      <div>
                        <div className="text-sm font-bold">
                          {r.author_name} <span className="text-amber-500">{"★".repeat(r.stars)}</span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--muted-fg)]">{r.comment}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void toggleReviewPub(r)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold ${
                          r.is_published ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] bg-[var(--card)]"
                        }`}
                      >
                        {r.is_published ? "منشور بالموقع" : "نشر بالموقع"}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 5: COLORS & DYNAMIC CONTACTS */}
              {tab === "theme" && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold">ألوان الهوية وقنوات التواصل</h2>
                      <p className="mt-1 text-xs text-[var(--muted-fg)]">
                        تحكم كامل بجميع ألوان النمط الفاتح والنمط الداكن (اللون الرئيسي، الخلفية، البطاقات، النصوص، وإطارات الحقول) مع معاينة فورية.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          applyThemePreview(PHOTOMEDIA_THEME_CONFIG);
                          showToast("تمت معاينة نمط هوية شعار فوتوميديا (الفاتح والداكن).");
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 text-xs font-bold"
                      >
                        <span className="h-3 w-3 rounded-full bg-[#c85d0e]" />
                        <span>هوية فوتوميديا</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          applyThemePreview(PALM_MEDIA_THEME_CONFIG);
                          showToast("تمت معاينة نمط بالم ميديا الكلاسيكي.");
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3.5 text-xs font-bold"
                      >
                        <span className="h-3 w-3 rounded-full bg-[#5569f5]" />
                        <span>بالم ميديا</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          applyThemePreview(DEFAULT_THEME_CONFIG);
                          showToast("تمت استعادة ألوان هوية فوتوميديا الافتراضية (اضغط حفظ للتثبيت).");
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--muted)] px-3.5 text-xs font-bold"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>استعادة الافتراضي</span>
                      </button>
                    </div>
                  </div>

                  {/* Brand Logo Switcher: New PM Logo vs Classic Photomedia Logo */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold">اختيار شعار الموقع (الجديد / القديم)</h3>
                        <p className="text-xs text-[var(--muted-fg)]">
                          بدّل الشعار المعروض في القائمة العلوية والافتتاحية والهيرو والتذييل بضغطة زر.
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]">
                        {logoVariant === "new" ? "الشعار الجديد (PM) مفعّل" : "الشعار القديم مفعّل"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(
                        [
                          {
                            id: "new" as LogoVariant,
                            title: "الشعار الجديد (PHOTO MEDIA · PM)",
                            desc: "الشعار العصري بتدرّج البرتقالي والبنفسجي وزوايا العدسة",
                            src: "/brand/photomedia-logo-new.png",
                          },
                          {
                            id: "old" as LogoVariant,
                            title: "الشعار القديم (فوتوميديا الكلاسيكي)",
                            desc: "شعار عدسة الكاميرا النحاسية والخط الأبيض الكلاسيكي",
                            src: "/brand/photomedia-logo-old.png",
                          },
                        ] as const
                      ).map((opt) => {
                        const active = logoVariant === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setLogoVariant(opt.id);
                              void saveCmsSettings(
                                { logo_variant: opt.id },
                                opt.id === "new"
                                  ? "تم اعتماد الشعار الجديد (PM) في كامل الموقع."
                                  : "تم اعتماد الشعار القديم الكلاسيكي في كامل الموقع."
                              );
                            }}
                            className={`flex flex-col items-center gap-3 rounded-2xl border-2 p-4 text-center transition-[border-color,background-color,box-shadow,opacity] ${
                              active
                                ? "border-[var(--primary)] bg-[var(--card)] shadow-md"
                                : "border-[var(--border)] bg-[var(--card)]/70 opacity-80 hover:opacity-100"
                            }`}
                          >
                            <div className="flex h-20 w-full items-center justify-center rounded-xl bg-[#111015] p-3">
                              <img
                                src={opt.src}
                                alt={opt.title}
                                width={160}
                                height={56}
                                className="max-h-14 w-auto object-contain"
                              />
                            </div>
                            <div>
                              <div className="text-xs font-extrabold">{opt.title}</div>
                              <div className="mt-0.5 text-[11px] text-[var(--muted-fg)]">{opt.desc}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dual Theme Palette Controls: Light & Dark */}
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {(
                      [
                        {
                          mode: "light" as const,
                          title: "ألوان النمط الفاتح (Light Mode)",
                          icon: Sun,
                          badge: "النهاري",
                        },
                        {
                          mode: "dark" as const,
                          title: "ألوان النمط الداكن (Dark Mode)",
                          icon: Moon,
                          badge: "الليلي",
                        },
                      ] as const
                    ).map((panel) => {
                      const ModeIcon = panel.icon;
                      const palette = themeConfig[panel.mode];
                      const fields: { key: keyof ThemePalette; label: string; hint: string }[] = [
                        { key: "primary", label: "اللون الرئيسي للأزرار والهوية", hint: "--primary" },
                        { key: "background", label: "لون خلفية الواجهة", hint: "--background" },
                        { key: "card", label: "لون خلفية البطاقات والقوائم", hint: "--card" },
                        { key: "foreground", label: "لون النصوص الأساسي", hint: "--foreground" },
                        { key: "mutedFg", label: "لون النصوص الثانوية والوصف", hint: "--muted-fg" },
                        { key: "border", label: "لون إطارات النصوص والحدود", hint: "--border" },
                        { key: "surface2", label: "لون خلفية حقول الإدخال", hint: "--surface-2" },
                      ];
                      return (
                        <div
                          key={panel.mode}
                          className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4"
                        >
                          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                            <div className="flex items-center gap-2">
                              <ModeIcon className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                              <h3 className="text-sm font-extrabold">{panel.title}</h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                document.documentElement.setAttribute("data-theme", panel.mode);
                                localStorage.setItem("pm_theme", panel.mode);
                              }}
                              className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-[11px] font-bold hover:border-[var(--primary)]"
                            >
                              معاينة النمط {panel.badge}
                            </button>
                          </div>

                          <div className="space-y-2.5">
                            {fields.map((f) => (
                              <div
                                key={f.key}
                                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold">{f.label}</div>
                                  <div className="font-mono text-[10px] text-[var(--muted-fg)]" dir="ltr">
                                    {f.hint}
                                  </div>
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                  <code
                                    dir="ltr"
                                    className="rounded bg-[var(--muted)] px-2 py-0.5 font-mono text-[11px] font-bold"
                                  >
                                    {palette[f.key]}
                                  </code>
                                  <input
                                    type="color"
                                    value={palette[f.key]}
                                    aria-label={`${panel.title} - ${f.label}`}
                                    onChange={(e) => updateThemeField(panel.mode, f.key, e.target.value)}
                                    className="h-8 w-10 cursor-pointer rounded border border-[var(--border)] bg-transparent p-0.5"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div>
                    <h3 className="mb-2 text-sm font-bold">قنوات التواصل في التذييل</h3>
                    <div className="space-y-2">
                      {contacts.map((c, idx) => (
                        <div key={idx} className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--muted)] px-4 py-2.5 text-xs">
                          <span>
                            <strong>{c.label}:</strong> <span dir="ltr">{c.value}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setContacts((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 font-bold"
                          >
                            حذف
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input value={newCLabel} onChange={(e) => setNewCLabel(e.target.value)} placeholder="المنصة (تيك توك)…" className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs" />
                      <input value={newCValue} onChange={(e) => setNewCValue(e.target.value)} dir="ltr" placeholder="@photomedia.aden" className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs" />
                      <input value={newCUrl} onChange={(e) => setNewCUrl(e.target.value)} dir="ltr" placeholder="https://..." className="h-10 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs" />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!newCLabel.trim() || !newCValue.trim()) return;
                          setContacts([...contacts, { label: newCLabel.trim(), value: newCValue.trim(), url: newCUrl.trim() || "#" }]);
                          setNewCLabel("");
                          setNewCValue("");
                          setNewCUrl("");
                        }}
                        className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-bold"
                      >
                        + إضافة قناة
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void saveCmsSettings(
                            {
                              primary_color: themeConfig.light.primary,
                              theme_json: themeConfig,
                              contacts_json: contacts,
                            },
                            "تم حفظ ألوان النمط الفاتح والداكن وقنوات التواصل بنجاح."
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-6 py-2 text-xs font-bold text-white"
                      >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>حفظ الألوان وقنوات التواصل</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: ADMIN SESSIONS */}
              {tab === "sessions" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-extrabold">جلسات الإدارة النشطة ({sessions.length})</h2>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/extras", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "revokeAllOtherSessions" }),
                        });
                        await loadAll();
                        showToast("تم إنهاء جميع الجلسات الأخرى.");
                      }}
                      className="rounded-full border border-[var(--border)] px-4 py-1.5 text-xs font-bold"
                    >
                      إنهاء الجلسات الأخرى
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {sessions.map((s, idx) => (
                      <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4 text-xs">
                        <div>
                          <div className="font-bold">{s.device_label}</div>
                          <div className="text-[var(--muted-fg)]">
                            IP: {s.ip_address} · {s.created_at}
                          </div>
                        </div>
                        {idx === 0 ? (
                          <span className="font-bold text-emerald-600">الجلسة الحالية</span>
                        ) : (
                          <button type="button" onClick={() => void revokeSession(s.id)} className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 font-bold">
                            إنهاء الجلسة
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* QR Card Modal */}
      {qrStudent && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setQrStudent(null)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-[var(--card)] p-6 text-center shadow-2xl">
            <span className="inline-block rounded-full bg-[#000a19] px-4 py-1.5">
              <img src={logoSrc} alt="فوتوميديا" width={90} height={26} className="h-6 w-auto" />
            </span>
            <h3 className="mt-3 text-lg font-extrabold">{qrStudent.full_name}</h3>
            <p className="mt-1 font-mono text-lg font-bold text-[var(--primary)]">{qrStudent.access_code}</p>
            <p className="mt-2 text-xs text-[var(--muted-fg)]">
              رابط الدخول المباشر:{" "}
              <span dir="ltr" className="font-mono">
                /portal?code={qrStudent.access_code}
              </span>
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <a
                href={`https://wa.me/${qrStudent.phone ? "967" + qrStudent.phone.replace(/\D/g, "") : ""}?text=${encodeURIComponent(`مرحباً ${qrStudent.full_name}،\nرمز دخولك إلى أرشيف فوتوميديا هو: ${qrStudent.access_code}\nرابط الدخول المباشر:\n${typeof window !== "undefined" ? window.location.origin : ""}/portal?code=${encodeURIComponent(qrStudent.access_code)}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-xs font-bold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>إرسال عبر واتساب</span>
              </a>
              <button type="button" onClick={() => setQrStudent(null)} className="inline-flex h-10 items-center rounded-full border border-[var(--border)] px-4 text-xs font-bold">
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" aria-live="polite" className="fixed right-6 bottom-6 z-50 rounded-xl border border-[var(--primary)] bg-[#000a19] px-5 py-3 text-xs font-bold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
