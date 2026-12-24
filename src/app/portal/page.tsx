"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  CheckCircle2,
  Download,
  ExternalLink,
  Heart,
  Lock,
  LogOut,
  Send,
  ShieldCheck,
  Star,
  Upload,
  Video,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PortalVault3D } from "@/components/PortalVault3D";
import { SelfieFaceVerify } from "@/components/SelfieFaceVerify";
import { buildZipBlob, type ZipEntryInput } from "@/lib/zip";

interface DriveFile {
  fileId: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  thumbnailUrl: string;
  previewUrl: string;
  downloadUrl: string;
  isVideo: boolean;
}

interface PortalEventGroup {
  groupKey?: string;
  archiveId: number;
  archiveTitle: string;
  isJoint?: boolean;
  eventDate: string;
  folderId: string;
  driveUrl: string;
  files: DriveFile[];
}

interface PortalSessionData {
  authenticated: boolean;
  isSpecialAccount?: boolean;
  vaultViewMode?: "3d" | "classic";
  phonePromptMode?: "optional" | "required" | "off";
  showPhonePrompt?: boolean;
  eventGroups?: PortalEventGroup[];
  student: {
    id: number;
    full_name: string;
    gender: "boys" | "girls";
    access_code: string;
    can_access_details: boolean;
    can_access_honors: boolean;
    personalDriveUrl: string;
  };
  archive: {
    id: number;
    title: string;
    detailsDriveUrl: string | null;
    honorsDriveUrl: string | null;
  };
  folders: {
    personal: { files: DriveFile[] };
    details: { files: DriveFile[] } | null;
    honors: { files: DriveFile[] } | null;
  };
}

interface MatchStudent {
  id: number;
  full_name: string;
  gender: string;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(mb)} MB`;
  }
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(bytes / 1024)} KB`;
}

export default function PortalPage() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<PortalSessionData | null>(null);
  const [authTab, setAuthTab] = useState<"login" | "selfie" | "verify">("login");

  // First-time activation login
  const [portalLoginMode, setPortalLoginMode] = useState<"identity_students_code_specials" | "code_only" | "code_and_identity">("identity_students_code_specials");
  const [accessCode, setAccessCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  // Manual verification request + occasion types + privacy autocomplete
  const [occasionType, setOccasionType] = useState<"graduation" | "wedding" | "ad" | "coverage">("graduation");
  const [archiveList, setArchiveList] = useState<Array<{ id: number; title: string; category: string }>>([]);
  const [batchName, setBatchName] = useState("");
  const [showEventSuggestions, setShowEventSuggestions] = useState(false);
  const [major, setMajor] = useState("");
  const [university, setUniversity] = useState("");
  const [gradDate, setGradDate] = useState(String(new Date().getFullYear()));
  const [submittedName, setSubmittedName] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [matches, setMatches] = useState<MatchStudent[]>([]);
  const [universityId, setUniversityId] = useState("");
  const [phone, setPhone] = useState("");
  const [requestedDetails, setRequestedDetails] = useState(false);
  const [requestedHonors, setRequestedHonors] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const getDirectDownloadUrl = (file: DriveFile) => {
    if (file.fileId.startsWith("demo-") || file.downloadUrl.startsWith("/")) {
      return file.downloadUrl;
    }
    return `/api/portal/download?id=${encodeURIComponent(file.fileId)}&name=${encodeURIComponent(file.name)}`;
  };

  // Authenticated Vault state
  const [vaultMode, setVaultMode] = useState<"3d" | "classic">("3d");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [promptPhoneVal, setPromptPhoneVal] = useState("");
  const [phoneSaving, setPhoneSaving] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [zipStatus, setZipStatus] = useState("");
  const [folderTab, setFolderTab] = useState<"all" | "personal" | "details" | "honors">("personal");
  const [mediaFilter, setMediaFilter] = useState<"all" | "photo" | "video">("all");
  const [visibleCount, setVisibleCount] = useState(24);
  const [lightbox, setLightbox] = useState<DriveFile | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [stars, setStars] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg(""), 3400);
  };

  const fetchSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/portal/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as PortalSessionData;
        setSession(data);
        setVaultMode(data.vaultViewMode === "classic" ? "classic" : "3d");
        setPhoneModalOpen(Boolean(data.showPhonePrompt));
        if (data.isSpecialAccount && data.eventGroups && data.eventGroups.length > 0) {
          const first = data.eventGroups[0];
          setSelectedEventId(first.groupKey || `${first.archiveId}-${first.folderId}`);
        }
      } else {
        setSession(null);
      }
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSession();
    if (typeof window !== "undefined") {
      const codeParam = new URLSearchParams(window.location.search).get("code");
      if (codeParam && codeParam.trim()) {
        setAccessCode(codeParam.trim().toUpperCase());
        setAuthTab("login");
      }
    }
    fetch("/api/portal/face-candidates?archiveId=all", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { archives?: Array<{ id: number; title: string; category: string }> } | null) => {
        if (d?.archives) setArchiveList(d.archives);
      })
      .catch(() => {});
    fetch("/api/portal/demo", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { loginMode?: string } | null) => {
        if (
          d?.loginMode === "code_only" ||
          d?.loginMode === "code_and_identity" ||
          d?.loginMode === "identity_students_code_specials"
        ) {
          setPortalLoginMode(d.loginMode);
        }
      })
      .catch(() => {});
  }, [fetchSession]);

  const eventSuggestions = useMemo(() => {
    const q = batchName.trim().toLowerCase();
    if (q.length < 1) return [];
    return archiveList.filter((a) => {
      const catOk =
        occasionType === "wedding"
          ? a.category === "wedding" || archiveList.every((x) => x.category !== "wedding")
          : occasionType === "ad"
            ? a.category === "commercial" || archiveList.every((x) => x.category !== "commercial")
            : occasionType === "coverage"
              ? a.category === "events" || a.category === "commercial" || true
              : true;
      return catOk && a.title.toLowerCase().includes(q);
    });
  }, [archiveList, batchName, occasionType]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null);
        setRateModalOpen(false);
        if (session?.phonePromptMode !== "required") setPhoneModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session?.phonePromptMode]);

  // Privacy-first search (only queries API when >= 3 chars)
  async function handleNameInput(val: string) {
    setSubmittedName(val);
    setSelectedStudentId(null);
    if (val.trim().length < 3) {
      setMatches([]);
      return;
    }
    try {
      const res = await fetch(`/api/portal/roster?q=${encodeURIComponent(val.trim())}`);
      if (res.ok) {
        const d = (await res.json()) as { students: MatchStudent[] };
        setMatches(d.students);
      }
    } catch {
      setMatches([]);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoginBusy(true);
    try {
      const res = await fetch("/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessCode, fullName, phone: loginPhone }),
      });
      const d = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(d.error || "تعذر تسجيل الدخول.");
      } else {
        await fetchSession();
        showToast("تم تفعيل رمزك وتأكيد هويتك بنجاح.");
      }
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/portal/login", { method: "DELETE" });
    setSession(null);
    setFavorites([]);
  }

  async function handleVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    setVerifyMsg(null);
    setVerifyBusy(true);
    try {
      const fd = new FormData();
      const matchedArchive = archiveList.find(
        (a) => a.title.trim().toLowerCase() === batchName.trim().toLowerCase()
      );
      fd.append("archiveId", String(matchedArchive?.id || 1));
      fd.append("occasionType", occasionType);
      if (selectedStudentId) fd.append("studentId", String(selectedStudentId));
      fd.append("submittedName", submittedName);
      fd.append("batchName", batchName || (occasionType === "graduation" ? `${major} — ${university}` : ""));
      fd.append("major", major);
      fd.append("university", university);
      fd.append("gradDate", gradDate);
      fd.append("universityId", universityId);
      fd.append("phone", phone);
      fd.append("requestedDetails", String(requestedDetails));
      fd.append("requestedHonors", String(requestedHonors));
      if (proofFile) fd.append("proofImage", proofFile);

      const res = await fetch("/api/portal/verify", { method: "POST", body: fd });
      const d = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setVerifyMsg({ ok: false, text: d.error || "تعذر إرسال الطلب." });
      } else {
        setVerifyMsg({ ok: true, text: d.message || "تم إرسال طلب التوثيق بنجاح." });
        setSubmittedName("");
        setUniversityId("");
        setPhone("");
        setProofFile(null);
        setProofPreview(null);
        setMatches([]);
      }
    } finally {
      setVerifyBusy(false);
    }
  }

  async function submitFavorites() {
    if (favorites.length === 0) return showToast("اختر صورة أو فيديو بالقلب أولاً.");
    const res = await fetch("/api/portal/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "favorites", files: favorites }),
    });
    const d = (await res.json()) as { message?: string; error?: string };
    showToast(d.message || d.error || "تم الإرسال");
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewComment.trim()) return showToast("يرجى كتابة ملاحظتك أو رأيك.");
    const res = await fetch("/api/portal/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "review", stars, comment: reviewComment }),
    });
      const d = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setReviewComment("");
        setRateModalOpen(false);
      }
      showToast(d.message || d.error || "تم إرسال التقييم");
  }

  async function requestSharedFolder(which: "details" | "honors") {
    const res = await fetch("/api/portal/me", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestDetails: which === "details",
        requestHonors: which === "honors",
      }),
    });
    const d = (await res.json()) as { message?: string; error?: string };
    showToast(d.message || d.error || "تم إرسال الطلب");
  }

  async function handleSavePromptPhone(e: React.FormEvent) {
    e.preventDefault();
    if (!promptPhoneVal.trim()) return;
    setPhoneSaving(true);
    try {
      const res = await fetch("/api/portal/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: promptPhoneVal.trim() }),
      });
      const d = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setPhoneModalOpen(false);
        showToast(d.message || "تم حفظ رقم واتسابك بنجاح!");
      } else {
        showToast(d.error || "تعذر حفظ الرقم.");
      }
    } finally {
      setPhoneSaving(false);
    }
  }

  async function handleDownloadAllZip() {
    if (!session || zipBusy) return;
    const foldersToZip: Array<{ folderName: string; files: DriveFile[] }> = [];
    if (session.isSpecialAccount && session.eventGroups?.length) {
      for (const eg of session.eventGroups) {
        if (eg.files.length > 0) {
          foldersToZip.push({ folderName: eg.archiveTitle, files: eg.files });
        }
      }
    } else {
      if (session.folders.personal.files.length > 0) {
        foldersToZip.push({ folderName: "ملفاتي الخاصة", files: session.folders.personal.files });
      }
      if (session.student.can_access_details && session.folders.details?.files?.length) {
        foldersToZip.push({ folderName: "مجلد التفاصيل", files: session.folders.details.files });
      }
      if (session.student.can_access_honors && session.folders.honors?.files?.length) {
        foldersToZip.push({ folderName: "تكريم عام ومشترك", files: session.folders.honors.files });
      }
    }

    const total = foldersToZip.reduce((acc, f) => acc + f.files.length, 0);
    if (total === 0) {
      showToast("لا توجد ملفات متاحة للتنزيل حالياً.");
      return;
    }

    setZipBusy(true);
    let done = 0;
    const entries: ZipEntryInput[] = [];
    try {
      for (const grp of foldersToZip) {
        const cleanFolder = grp.folderName.replace(/[\\/:*?"<>|]+/g, "-").trim();
        for (const f of grp.files) {
          done++;
          setZipStatus(`${done}/${total}`);
          try {
            const url = getDirectDownloadUrl(f);
            const res = await fetch(url);
            if (!res.ok) continue;
            const buf = new Uint8Array(await res.arrayBuffer());
            const cleanName = f.name.replace(/[\\/:*?"<>|]+/g, "_").trim();
            entries.push({ path: `${cleanFolder}/${cleanName}`, data: buf });
          } catch {
            // skip unreachable file
          }
        }
      }

      if (entries.length === 0) {
        showToast("تعذر جلب الملفات لضغطها حالياً.");
        return;
      }

      const blob = buildZipBlob(entries);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${session.student.full_name.replace(/[\\/:*?"<>|]+/g, "-")}-photomedia.zip`;
      a.click();
      URL.revokeObjectURL(a.href);
      showToast(`تم تنزيل الأرشيف المضغوط (${entries.length} ملف) بنجاح!`);
    } finally {
      setZipBusy(false);
      setZipStatus("");
    }
  }

  const activeEventGroup = useMemo(() => {
    if (!session?.isSpecialAccount || !session.eventGroups?.length) return null;
    if (selectedEventId === "ALL") return null;
    return (
      session.eventGroups.find(
        (g) => (g.groupKey || `${g.archiveId}-${g.folderId}`) === selectedEventId
      ) ?? session.eventGroups[0]
    );
  }, [session, selectedEventId]);

  const currentFiles = useMemo(() => {
    if (!session) return [];
    let list: DriveFile[] = [];
    if (session.isSpecialAccount) {
      if (selectedEventId === "ALL" && session.eventGroups?.length) {
        const seen = new Set<string>();
        for (const eg of session.eventGroups) {
          for (const f of eg.files) {
            if (!seen.has(f.fileId)) {
              seen.add(f.fileId);
              list.push(f);
            }
          }
        }
      } else {
        list = activeEventGroup?.files ?? [];
      }
    } else if (folderTab === "all") {
      const seen = new Set<string>();
      const pools = [
        session.folders.personal.files,
        session.student.can_access_details ? (session.folders.details?.files ?? []) : [],
        session.student.can_access_honors ? (session.folders.honors?.files ?? []) : [],
      ];
      for (const pool of pools) {
        for (const f of pool) {
          if (!seen.has(f.fileId)) {
            seen.add(f.fileId);
            list.push(f);
          }
        }
      }
    } else {
      list =
        folderTab === "personal"
          ? session.folders.personal.files
          : folderTab === "details"
            ? session.folders.details?.files ?? []
            : session.folders.honors?.files ?? [];
    }

    if (mediaFilter === "photo") return list.filter((f) => !f.isVideo);
    if (mediaFilter === "video") return list.filter((f) => f.isVideo);
    return list;
  }, [session, selectedEventId, activeEventGroup, folderTab, mediaFilter]);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Navbar solid />

      <div className="relative overflow-hidden bg-[#111015] pt-28 pb-12 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_80%_20%,rgba(255,107,0,0.32),rgba(139,53,246,0.22)_55%,transparent_75%)]"
        />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-8">
          <div className="text-xs font-bold text-[#ff8533]">بوابة العملاء</div>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">
            أرشيفك الخاص <span className="text-gradient-brand">بأمان وخصوصية</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#c7c0d6] sm:text-base">
            فعّل رمزك لأول مرة بالاسم ورقم الهاتف، أو قدّم طلب توثيق يدوي ليصدر لك رمز الدخول.
          </p>
        </div>
      </div>

      <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-10 sm:px-8">
        {loading ? (
          <p className="py-16 text-center text-sm text-[var(--muted-fg)]" aria-live="polite">
            جارٍ تحميل بوابة الأرشيف…
          </p>
        ) : !session ? (
          <div className="mx-auto max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8">
            <div className="mb-6 inline-flex flex-wrap gap-1 rounded-full bg-[var(--muted)] p-1">
              <button
                type="button"
                onClick={() => setAuthTab("login")}
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                  authTab === "login"
                    ? "bg-[var(--primary)] text-white shadow-sm"
                    : "text-[var(--muted-fg)]"
                }`}
              >
                دخول برمز الوصول (تفعيل أول مرة)
              </button>
              <button
                type="button"
                onClick={() => setAuthTab("selfie")}
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                  authTab === "selfie"
                    ? "bg-[var(--primary)] text-white shadow-sm"
                    : "text-[var(--muted-fg)]"
                }`}
              >
                التحقق بالسيلفي والوجه (AI)
              </button>
              <button
                type="button"
                onClick={() => setAuthTab("verify")}
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                  authTab === "verify"
                    ? "bg-[var(--primary)] text-white shadow-sm"
                    : "text-[var(--muted-fg)]"
                }`}
              >
                التحقق وطلب رمز (إدخال يدوي)
              </button>
            </div>

            {authTab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                {(() => {
                  const codeUp = accessCode.trim().toUpperCase();
                  const isSpecialPrefix =
                    codeUp.startsWith("PM-ART") ||
                    codeUp.startsWith("PM-CRW") ||
                    codeUp.startsWith("PM-SEG") ||
                    codeUp.startsWith("PM-GST");
                  const codeOnly =
                    portalLoginMode === "code_only" ||
                    (portalLoginMode === "identity_students_code_specials" && isSpecialPrefix);

                  return (
                    <>
                      <div className="rounded-xl bg-[var(--accent)] px-4 py-3 text-xs leading-relaxed text-[var(--accent-fg)] sm:text-sm">
                        {codeOnly ? (
                          <>
                            <strong>دخول مباشر برمز الوصول:</strong> أدخل رمز الدخول الخاص بك فقط
                            لفتح أرشيفك مباشرة.
                          </>
                        ) : (
                          <>
                            <strong>تأكيد الدخول لأول مرة:</strong> أدخل رمز الدخول الخاص بك مع
                            اسمك الثلاثي أو الرباعي ورقم هاتفك لربط الرمز بحسابك بأمان (رموز الفنانين
                            والطاقم تفتح بالرمز فقط).
                          </>
                        )}
                      </div>

                      <div className={`grid grid-cols-1 gap-4 ${codeOnly ? "" : "md:grid-cols-3"}`}>
                        <div>
                          <label htmlFor="pCode" className="mb-1.5 block text-xs font-bold">
                            رمز الدخول
                          </label>
                          <input
                            id="pCode"
                            name="accessCode"
                            type="text"
                            dir="ltr"
                            spellCheck={false}
                            autoComplete="off"
                            required
                            value={accessCode}
                            onChange={(e) => setAccessCode(e.target.value)}
                            placeholder="PM-B101-… أو PM-ART-…"
                            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm focus:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                          />
                        </div>
                        {!codeOnly && (
                          <>
                            <div>
                              <label htmlFor="pName" className="mb-1.5 block text-xs font-bold">
                                الاسم الثلاثي أو الرباعي
                              </label>
                              <input
                                id="pName"
                                name="fullName"
                                type="text"
                                autoComplete="name"
                                required
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="أدخل اسمك الكامل…"
                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm focus:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                              />
                            </div>
                            <div>
                              <label htmlFor="pPhone" className="mb-1.5 block text-xs font-bold">
                                رقم الهاتف (واتساب)
                              </label>
                              <input
                                id="pPhone"
                                name="phone"
                                type="tel"
                                inputMode="tel"
                                dir="ltr"
                                autoComplete="tel"
                                required
                                value={loginPhone}
                                onChange={(e) => setLoginPhone(e.target.value)}
                                placeholder="77xxxxxxx…"
                                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm focus:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </>
                  );
                })()}

                {loginError && (
                  <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-600">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] text-sm font-bold text-white shadow-md transition-opacity disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>{loginBusy ? "جارٍ التحقق…" : "تأكيد الهوية وفتح الأرشيف ←"}</span>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--muted)] px-4 py-3 text-xs text-[var(--muted-fg)]">
                  <span>لمعاينة شكل بوابة الأرشيف ببيانات وصور افتراضية:</span>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch("/api/portal/demo");
                      if (res.ok) {
                        const d = (await res.json()) as {
                          code: string;
                          nameHint: string;
                          phoneHint?: string;
                        };
                        setAccessCode(d.code);
                        setFullName(d.nameHint);
                        setLoginPhone(d.phoneHint || "770000000");
                      }
                    }}
                    className="font-bold text-[var(--primary)] hover:underline"
                  >
                    تعبئة بيانات المعاينة الافتراضية
                  </button>
                </div>
              </form>
            ) : authTab === "selfie" ? (
              <SelfieFaceVerify />
            ) : (
              <form onSubmit={handleVerifySubmit} className="space-y-4">
                {/* Occasion Type Selector */}
                <fieldset>
                  <legend className="mb-2 block text-xs font-extrabold">نوع المناسبة</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(
                      [
                        { id: "graduation", label: "تخرج" },
                        { id: "wedding", label: "زفاف" },
                        { id: "ad", label: "إعلان" },
                        { id: "coverage", label: "تغطية" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setOccasionType(opt.id);
                          setVerifyMsg(null);
                          setMatches([]);
                          setShowEventSuggestions(false);
                        }}
                        className={`h-10 rounded-xl border text-xs font-extrabold transition-[border-color,background-color,box-shadow] ${
                          occasionType === opt.id
                            ? "border-[var(--primary)] bg-[var(--primary)] text-white shadow-sm"
                            : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] hover:border-[var(--primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* 1. GRADUATION FORM */}
                {occasionType === "graduation" && (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="vMajor" className="mb-1.5 block text-xs font-bold">
                          التخصص
                        </label>
                        <input
                          id="vMajor"
                          type="text"
                          required
                          value={major}
                          onChange={(e) => setMajor(e.target.value)}
                          placeholder="مثال: علوم الحاسوب…"
                          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="vUni" className="mb-1.5 block text-xs font-bold">
                          الجامعة / الجهة
                        </label>
                        <input
                          id="vUni"
                          type="text"
                          required
                          value={university}
                          onChange={(e) => setUniversity(e.target.value)}
                          placeholder="مثال: جامعة عدن / كلية المجتمع…"
                          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="vYear" className="mb-1.5 block text-xs font-bold">
                          سنة التخرج
                        </label>
                        <input
                          id="vYear"
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          required
                          value={gradDate}
                          onChange={(e) => setGradDate(e.target.value)}
                          placeholder="2026"
                          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                        />
                      </div>
                    </div>

                    {/* Privacy-first Graduate Name Search */}
                    <div className="relative">
                      <label htmlFor="vGradName" className="mb-1.5 block text-xs font-bold">
                        اسم الخريج الكامل{" "}
                        <span className="font-normal text-[var(--primary)]">
                          (لا تظهر الأسماء إلا بعد كتابة 3 أحرف مطابقة)
                        </span>
                      </label>
                      <input
                        id="vGradName"
                        type="text"
                        autoComplete="off"
                        required
                        value={submittedName}
                        onChange={(e) => void handleNameInput(e.target.value)}
                        placeholder="ابدأ بكتابة اسمك…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                      {matches.length > 0 && (
                        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-xl border border-[var(--primary)] bg-[var(--card)] shadow-xl">
                          {matches.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                setSubmittedName(m.full_name);
                                setSelectedStudentId(m.id);
                                setMatches([]);
                              }}
                              className="flex w-full items-center justify-between border-b border-[var(--border)] px-4 py-2.5 text-right text-sm hover:bg-[var(--accent)]"
                            >
                              <span>{m.full_name}</span>
                              <span className="text-xs font-bold text-[var(--primary)]">مطابق</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="vPhone" className="mb-1.5 block text-xs font-bold">
                          رقم الجوال / واتساب
                        </label>
                        <input
                          id="vPhone"
                          type="tel"
                          inputMode="tel"
                          dir="ltr"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="77xxxxxxx…"
                          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="vUniId" className="mb-1.5 block text-xs font-bold">
                          الرقم الجامعي (اختياري)
                        </label>
                        <input
                          id="vUniId"
                          type="text"
                          dir="ltr"
                          spellCheck={false}
                          value={universityId}
                          onChange={(e) => setUniversityId(e.target.value)}
                          placeholder="2022-CS-104…"
                          className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="vProof" className="mb-1.5 block text-xs font-bold">
                        صورة البطاقة الجامعية أو إثبات الهوية
                      </label>
                      <label
                        htmlFor="vProof"
                        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] p-5 text-center hover:border-[var(--primary)]"
                      >
                        {proofPreview ? (
                          <img src={proofPreview} alt="معاينة الإثبات" width={160} height={100} className="h-24 w-auto rounded-lg object-cover" />
                        ) : (
                          <>
                            <Upload className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
                            <span className="mt-1.5 text-xs text-[var(--muted-fg)]">
                              اضغط لاختيار صورة البطاقة الجامعية أو إثبات الهوية (JPG / PNG)
                            </span>
                          </>
                        )}
                        <input
                          id="vProof"
                          type="file"
                          accept="image/*,.pdf"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            setProofFile(f);
                            setProofPreview(f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
                          }}
                        />
                      </label>
                      <p className="mt-2 flex items-start gap-2 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-[11px] leading-relaxed font-semibold text-[var(--accent-fg)]">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                        <span>
                          حرصاً منا على خصوصيتك التامة وحماية أرشيفك، يُستخدم إثبات الهوية حصراً للتحقق من هوية صاحب الحق الفعلي قبل منح أي صلاحية وصول، وتُعامل بياناتك بسرية تامة.
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-5 rounded-xl bg-[var(--muted)] px-4 py-3 text-xs font-semibold">
                      <label className="flex cursor-pointer items-center gap-2">
                        <input type="checkbox" checked={requestedDetails} onChange={(e) => setRequestedDetails(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
                        <span>طلب صلاحية مجلد التفاصيل</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2">
                        <input type="checkbox" checked={requestedHonors} onChange={(e) => setRequestedHonors(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
                        <span>طلب صلاحية تكريم عام ومشترك</span>
                      </label>
                    </div>
                  </>
                )}

                {/* 2. WEDDING FORM */}
                {occasionType === "wedding" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="relative sm:col-span-2">
                      <label htmlFor="vWedEvent" className="mb-1.5 block text-xs font-bold">
                        اسم المناسبة{" "}
                        <span className="font-normal text-[var(--primary)]">
                          (تظهر اقتراحات المناسبات المؤرشفة تلقائياً عند الكتابة)
                        </span>
                      </label>
                      <input
                        id="vWedEvent"
                        type="text"
                        required
                        autoComplete="off"
                        value={batchName}
                        onFocus={() => setShowEventSuggestions(true)}
                        onChange={(e) => {
                          setBatchName(e.target.value);
                          setShowEventSuggestions(true);
                        }}
                        placeholder="مثال: أفراح آل الشعيبي / أفراح باكلة…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                      {showEventSuggestions && eventSuggestions.length > 0 && (
                        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-xl border border-[var(--primary)] bg-[var(--card)] shadow-xl">
                          {eventSuggestions.map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => {
                                setBatchName(ev.title);
                                setShowEventSuggestions(false);
                              }}
                              className="flex w-full items-center justify-between border-b border-[var(--border)] px-4 py-2.5 text-right text-sm hover:bg-[var(--accent)]"
                            >
                              <span>{ev.title}</span>
                              <span className="text-xs font-bold text-[var(--primary)]">مؤرشف</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <label htmlFor="vGroom" className="mb-1.5 block text-xs font-bold">
                        اسم العريس
                      </label>
                      <input
                        id="vGroom"
                        type="text"
                        required
                        value={submittedName}
                        onChange={(e) => setSubmittedName(e.target.value)}
                        placeholder="أدخل اسم العريس الكامل…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="vWedYear" className="mb-1.5 block text-xs font-bold">
                        السنة
                      </label>
                      <input
                        id="vWedYear"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        required
                        value={gradDate}
                        onChange={(e) => setGradDate(e.target.value)}
                        placeholder="2026"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="vWedPhone" className="mb-1.5 block text-xs font-bold">
                        رقم الهاتف / واتساب
                      </label>
                      <input
                        id="vWedPhone"
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="77xxxxxxx…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* 3. COMMERCIAL / AD FORM */}
                {occasionType === "ad" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="vAdBrand" className="mb-1.5 block text-xs font-bold">
                        اسم الشركة / العلامة التجارية
                      </label>
                      <input
                        id="vAdBrand"
                        type="text"
                        required
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="مثال: شركة / مطعم / متجر…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                    </div>
                    <div className="relative">
                      <label htmlFor="vAdCampaign" className="mb-1.5 block text-xs font-bold">
                        اسم الإعلان أو الحملة
                      </label>
                      <input
                        id="vAdCampaign"
                        type="text"
                        required
                        autoComplete="off"
                        value={batchName}
                        onFocus={() => setShowEventSuggestions(true)}
                        onChange={(e) => {
                          setBatchName(e.target.value);
                          setShowEventSuggestions(true);
                        }}
                        placeholder="مثال: إعلان رمضان / تدشين منتج…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                      {showEventSuggestions && eventSuggestions.length > 0 && (
                        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-xl border border-[var(--primary)] bg-[var(--card)] shadow-xl">
                          {eventSuggestions.map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => {
                                setBatchName(ev.title);
                                setShowEventSuggestions(false);
                              }}
                              className="flex w-full items-center justify-between border-b border-[var(--border)] px-4 py-2.5 text-right text-sm hover:bg-[var(--accent)]"
                            >
                              <span>{ev.title}</span>
                              <span className="text-xs font-bold text-[var(--primary)]">مؤرشف</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <label htmlFor="vAdContact" className="mb-1.5 block text-xs font-bold">
                        اسم مقدم الطلب / المنسق
                      </label>
                      <input
                        id="vAdContact"
                        type="text"
                        required
                        value={submittedName}
                        onChange={(e) => setSubmittedName(e.target.value)}
                        placeholder="الاسم الكامل للمسؤول…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="vAdType" className="mb-1.5 block text-xs font-bold">
                        نوع الإنتاج المطلوب
                      </label>
                      <select
                        id="vAdType"
                        value={major || "إعلان تجاري مرئي"}
                        onChange={(e) => setMajor(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
                      >
                        <option value="إعلان تجاري مرئي">إعلان تجاري مرئي</option>
                        <option value="تصوير منتجات وهوية">تصوير منتجات وهوية</option>
                        <option value="حملة سوشل ميديا وريلز">حملة سوشل ميديا وريلز</option>
                        <option value="موشن جرافيك / صوتي">موشن جرافيك / إنتاج صوتي</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="vAdYear" className="mb-1.5 block text-xs font-bold">
                        السنة
                      </label>
                      <input
                        id="vAdYear"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        required
                        value={gradDate}
                        onChange={(e) => setGradDate(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="vAdPhone" className="mb-1.5 block text-xs font-bold">
                        رقم الجوال / واتساب
                      </label>
                      <input
                        id="vAdPhone"
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="77xxxxxxx…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* 4. EVENT / PROJECT COVERAGE FORM */}
                {occasionType === "coverage" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="relative">
                      <label htmlFor="vCovName" className="mb-1.5 block text-xs font-bold">
                        اسم الفعالية / المشروع
                      </label>
                      <input
                        id="vCovName"
                        type="text"
                        required
                        autoComplete="off"
                        value={batchName}
                        onFocus={() => setShowEventSuggestions(true)}
                        onChange={(e) => {
                          setBatchName(e.target.value);
                          setShowEventSuggestions(true);
                        }}
                        placeholder="مثال: مؤتمر / ورشة / افتتاح / توثيق مشروع…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                      {showEventSuggestions && eventSuggestions.length > 0 && (
                        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-xl border border-[var(--primary)] bg-[var(--card)] shadow-xl">
                          {eventSuggestions.map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => {
                                setBatchName(ev.title);
                                setShowEventSuggestions(false);
                              }}
                              className="flex w-full items-center justify-between border-b border-[var(--border)] px-4 py-2.5 text-right text-sm hover:bg-[var(--accent)]"
                            >
                              <span>{ev.title}</span>
                              <span className="text-xs font-bold text-[var(--primary)]">مؤرشف</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <label htmlFor="vCovOrg" className="mb-1.5 block text-xs font-bold">
                        الجهة المنظمة / المؤسسة
                      </label>
                      <input
                        id="vCovOrg"
                        type="text"
                        required
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="اسم المنظمة أو الشركة أو الجهة…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="vCovType" className="mb-1.5 block text-xs font-bold">
                        تصنيف التغطية
                      </label>
                      <select
                        id="vCovType"
                        value={major || "مؤتمر / ندوة / ورشة عمل"}
                        onChange={(e) => setMajor(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
                      >
                        <option value="مؤتمر / ندوة / ورشة عمل">مؤتمر / ندوة / ورشة عمل</option>
                        <option value="افتتاح / تدشين رسمي">افتتاح / تدشين رسمي</option>
                        <option value="توثيق مشروع ميداني">توثيق مشروع ميداني</option>
                        <option value="تغطية إعلامية / مقابلة تلفزيونية">تغطية إعلامية / مقابلة تلفزيونية</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="vCovPerson" className="mb-1.5 block text-xs font-bold">
                        اسم مقدم الطلب / المسؤول
                      </label>
                      <input
                        id="vCovPerson"
                        type="text"
                        required
                        value={submittedName}
                        onChange={(e) => setSubmittedName(e.target.value)}
                        placeholder="الاسم الكامل…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="vCovYear" className="mb-1.5 block text-xs font-bold">
                        السنة
                      </label>
                      <input
                        id="vCovYear"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        required
                        value={gradDate}
                        onChange={(e) => setGradDate(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="vCovPhone" className="mb-1.5 block text-xs font-bold">
                        رقم الجوال / واتساب
                      </label>
                      <input
                        id="vCovPhone"
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="77xxxxxxx…"
                        className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
                      />
                    </div>
                  </div>
                )}

                {verifyMsg && (
                  <p role="status" className={`rounded-xl px-4 py-3 text-xs font-semibold ${verifyMsg.ok ? "bg-emerald-500/15 text-emerald-700" : "bg-red-500/15 text-red-700"}`}>
                    {verifyMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={verifyBusy}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] text-sm font-bold text-white shadow-md disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{verifyBusy ? "جارٍ الإرسال…" : "إرسال طلب التوثيق ←"}</span>
                </button>
              </form>
            )}
          </div>
        ) : vaultMode === "3d" ? (
          <PortalVault3D
            studentName={session.student.full_name}
            archiveTitle={
              session.isSpecialAccount
                ? selectedEventId === "ALL"
                  ? "كل الصور (جميع الحفلات والفعاليات)"
                  : activeEventGroup?.archiveTitle || session.archive.title
                : session.archive.title
            }
            accessCode={session.student.access_code}
            personalDriveUrl={
              session.isSpecialAccount && activeEventGroup
                ? activeEventGroup.driveUrl
                : session.student.personalDriveUrl
            }
            isSpecialAccount={session.isSpecialAccount}
            eventGroups={session.eventGroups}
            selectedEventId={
              selectedEventId === "ALL"
                ? "ALL"
                : activeEventGroup
                  ? activeEventGroup.groupKey || `${activeEventGroup.archiveId}-${activeEventGroup.folderId}`
                  : null
            }
            onSelectEvent={(gKey) => {
              setSelectedEventId(gKey);
              setVisibleCount(24);
            }}
            folderTab={folderTab}
            setFolderTab={(t) => {
              setFolderTab(t);
              setVisibleCount(24);
            }}
            mediaFilter={mediaFilter}
            setMediaFilter={setMediaFilter}
            canAccessDetails={session.student.can_access_details}
            canAccessHonors={session.student.can_access_honors}
            currentFiles={currentFiles}
            favoritesCount={favorites.length}
            zipBusy={zipBusy}
            zipStatus={zipStatus}
            onDownloadAllZip={() => void handleDownloadAllZip()}
            onSubmitFavorites={() => void submitFavorites()}
            onRequestSharedFolder={(which) => void requestSharedFolder(which)}
            onOpenLightbox={(file) => setLightbox(file)}
            onOpenRating={() => setRateModalOpen(true)}
            onSwitchToClassic={() => setVaultMode("classic")}
            onLogout={() => void handleLogout()}
          />
        ) : (
          /* AUTHENTICATED CLIENT VAULT (CLASSIC GRID) */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--success)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>تم تأكيد الهوية وفتح الأرشيف</span>
                </div>
                <h2 className="mt-1 text-2xl font-extrabold">{session.student.full_name}</h2>
                <p className="text-xs text-[var(--muted-fg)]">
                  {session.archive.title} · <span className="font-mono">{session.student.access_code}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={zipBusy}
                  onClick={() => void handleDownloadAllZip()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--primary)] bg-[var(--accent)] px-4 text-xs font-bold text-[var(--primary)] disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{zipBusy ? `جارٍ الضغط (${zipStatus})…` : "تنزيل الكل ZIP"}</span>
                </button>
                <button
                  type="button"
                  onClick={submitFavorites}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--primary)] px-5 text-xs font-bold text-white"
                >
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إرسال المختارات للألبوم ({favorites.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVaultMode("3d")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--primary)] bg-[var(--accent)] px-4 text-xs font-bold text-[var(--primary)]"
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>الممر 3D</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] px-4 text-xs font-bold"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>خروج</span>
                </button>
              </div>
            </div>

            {/* Folder (or Event Groups for Special Accounts) & Media Filter Tabs */}
            {session.isSpecialAccount && session.eventGroups && session.eventGroups.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-[var(--muted-fg)]">
                  اختر حفل التخرج أو الفعالية لعرض صورك ومقاطعك:
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEventId("ALL");
                      setVisibleCount(999);
                    }}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-[border-color,background-color,box-shadow] ${
                      selectedEventId === "ALL"
                        ? "border-[var(--primary)] bg-[var(--accent)] shadow-sm"
                        : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold">عرض كل الصور (جميع الحفلات)</div>
                      <div className="mt-0.5 text-[11px] text-[var(--muted-fg)]">
                        {session.eventGroups.reduce((sum, g) => sum + g.files.length, 0)} ملف إجمالي
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        selectedEventId === "ALL"
                          ? "bg-[var(--primary)] text-white"
                          : "bg-[var(--muted)] text-[var(--muted-fg)]"
                      }`}
                    >
                      {selectedEventId === "ALL" ? "مفتوح" : "عرض الكل"}
                    </span>
                  </button>
                  {session.eventGroups.map((eg) => {
                    const gKey = eg.groupKey || `${eg.archiveId}-${eg.folderId}`;
                    const active =
                      (activeEventGroup?.groupKey ||
                        `${activeEventGroup?.archiveId}-${activeEventGroup?.folderId}`) === gKey;
                    return (
                      <button
                        key={gKey}
                        type="button"
                        onClick={() => {
                          setSelectedEventId(gKey);
                          setVisibleCount(24);
                        }}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-right transition-[border-color,background-color,box-shadow] ${
                          active
                            ? "border-[var(--primary)] bg-[var(--accent)] shadow-sm"
                            : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-extrabold">{eg.archiveTitle}</div>
                          <div className="mt-0.5 text-[11px] text-[var(--muted-fg)]">
                            {eg.files.length} ملف متاح
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                            active
                              ? "bg-[var(--primary)] text-white"
                              : "bg-[var(--muted)] text-[var(--muted-fg)]"
                          }`}
                        >
                          {active ? "مفتوح" : "عرض"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {!session.isSpecialAccount ? (
                <div className="inline-flex flex-wrap gap-1 rounded-full bg-[var(--muted)] p-1">
                  {[
                    { id: "all", label: "عرض كل الصور", unlocked: true },
                    { id: "personal", label: "ملفاتي الخاصة", unlocked: true },
                    { id: "details", label: "مجلد التفاصيل", unlocked: session.student.can_access_details },
                    { id: "honors", label: "تكريم عام ومشترك", unlocked: session.student.can_access_honors },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setFolderTab(t.id as typeof folderTab);
                        setVisibleCount(24);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                        folderTab === t.id ? "bg-[var(--primary)] text-white" : "text-[var(--muted-fg)]"
                      }`}
                    >
                      <span>{t.label}</span>
                      {t.unlocked ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-sm font-extrabold text-[var(--primary)]">
                  {activeEventGroup?.archiveTitle}
                </div>
              )}

              <div className="inline-flex gap-1 rounded-full bg-[var(--muted)] p-1">
                {[
                  { id: "all", label: "الكل" },
                  { id: "photo", label: "صور" },
                  { id: "video", label: "فيديو 4K" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMediaFilter(f.id as typeof mediaFilter)}
                    className={`rounded-full px-4 py-2 text-xs font-bold ${
                      mediaFilter === f.id ? "bg-[var(--primary)] text-white" : "text-[var(--muted-fg)]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Locked or Media Grid */}
            {folderTab === "details" && !session.student.can_access_details ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center">
                <Lock className="mx-auto h-9 w-9 text-[var(--primary)]" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold">مجلد التفاصيل يتطلب صلاحية من الإدارة</h3>
                <button
                  type="button"
                  onClick={() => void requestSharedFolder("details")}
                  className="mt-4 inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white"
                >
                  طلب صلاحية مجلد التفاصيل
                </button>
              </div>
            ) : folderTab === "honors" && !session.student.can_access_honors ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center">
                <Lock className="mx-auto h-9 w-9 text-[var(--primary)]" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold">مجلد تكريم عام ومشترك يتطلب صلاحية من الإدارة</h3>
                <button
                  type="button"
                  onClick={() => void requestSharedFolder("honors")}
                  className="mt-4 inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white"
                >
                  طلب صلاحية التكريم العام
                </button>
              </div>
            ) : currentFiles.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center">
                <p className="text-sm text-[var(--muted-fg)]">
                  لا توجد ملفات مطابقة لهذا الفلتر حالياً.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {currentFiles.slice(0, visibleCount).map((file) => {
                    const isFav = favorites.includes(file.name);
                    return (
                      <div key={file.fileId} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
                        <div className="relative aspect-[4/3] bg-black">
                          <button
                            type="button"
                            onClick={() => setLightbox(file)}
                            aria-label={`معاينة ${file.name}`}
                            className="h-full w-full"
                          >
                            <img
                              src={file.thumbnailUrl}
                              alt={file.name}
                              width={640}
                              height={420}
                              loading="lazy"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = "/portfolio/graduation-editorial.jpg";
                              }}
                              className="h-full w-full object-cover"
                            />
                          </button>
                          {file.isVideo && (
                            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-bold text-white">
                              <Video className="h-3 w-3" aria-hidden="true" />
                              فيديو
                            </span>
                          )}
                          <button
                            type="button"
                            aria-label={`إضافة ${file.name} للمفضلة`}
                            onClick={() =>
                              setFavorites((prev) =>
                                prev.includes(file.name) ? prev.filter((x) => x !== file.name) : [...prev, file.name]
                              )
                            }
                            className={`absolute top-2.5 left-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform ${
                              isFav ? "scale-110 bg-rose-600" : "bg-black/65 hover:bg-black/80"
                            }`}
                          >
                            <Heart className="h-4 w-4" fill={isFav ? "currentColor" : "none"} aria-hidden="true" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 p-3.5">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold">{file.name}</div>
                            <div className="font-mono text-[11px] text-[var(--muted-fg)]">
                              {formatBytes(file.sizeBytes)}
                            </div>
                          </div>
                          <a
                            href={getDirectDownloadUrl(file)}
                            download={file.name}
                            aria-label={`تنزيل ${file.name}`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {visibleCount < currentFiles.length && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 24)}
                      className="inline-flex h-10 items-center rounded-full border border-[var(--border)] bg-[var(--card)] px-6 text-xs font-bold"
                    >
                      تحميل المزيد ({currentFiles.length - visibleCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(currentFiles.length)}
                      className="inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white"
                    >
                      عرض كل الصور ({currentFiles.length})
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Service Rating & Feedback */}
            <form onSubmit={submitReview} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xs">
              <h3 className="text-lg font-bold">قيّم تجربتك مع فريق فوتوميديا</h3>
              <div className="my-3 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} نجوم`}
                    onClick={() => setStars(n)}
                    className={`p-1 ${n <= stars ? "text-amber-500" : "text-[var(--border-strong)]"}`}
                  >
                    <Star className="h-6 w-6" fill={n <= stars ? "currentColor" : "none"} aria-hidden="true" />
                  </button>
                ))}
              </div>
              <textarea
                aria-label="رأيك أو ملاحظاتك حول الخدمة"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={3}
                placeholder="اكتب رأيك أو ملاحظاتك حول التصوير وسرعة التسليم…"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm"
              />
              <button
                type="submit"
                className="mt-3 inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white"
              >
                إرسال التقييم والملاحظات
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.name}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-4 backdrop-blur-sm overscroll-contain"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-2xl bg-[var(--card)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <span className="truncate text-sm font-bold">{lightbox.name}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFavorites((prev) =>
                      prev.includes(lightbox.name)
                        ? prev.filter((x) => x !== lightbox.name)
                        : [...prev, lightbox.name]
                    )
                  }
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors ${
                    favorites.includes(lightbox.name)
                      ? "bg-rose-600 text-white"
                      : "border border-[var(--border)] text-[var(--foreground)] hover:border-rose-500"
                  }`}
                >
                  <Heart
                    className="h-3.5 w-3.5"
                    fill={favorites.includes(lightbox.name) ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                  <span>{favorites.includes(lightbox.name) ? "بالمفضلة" : "مفضلة"}</span>
                </button>
                <a
                  href={getDirectDownloadUrl(lightbox)}
                  download={lightbox.name}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تنزيل مباشر</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="إغلاق"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex max-h-[75vh] items-center justify-center bg-black p-4">
              {lightbox.isVideo ? (
                <iframe src={lightbox.previewUrl} title={lightbox.name} className="h-[65vh] w-full border-0" allow="autoplay" />
              ) : (
                <img
                  src={lightbox.thumbnailUrl}
                  alt={lightbox.name}
                  width={1200}
                  height={800}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/portfolio/graduation-editorial.jpg";
                  }}
                  className="max-h-[70vh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal (from 3D Vault) */}
      {rateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="قيّم تجربتك مع فريق فوتوميديا"
          onClick={() => setRateModalOpen(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur-sm overscroll-contain"
        >
          <form
            onSubmit={submitReview}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">قيّم تجربتك مع فريق فوتوميديا</h3>
              <button
                type="button"
                onClick={() => setRateModalOpen(false)}
                aria-label="إغلاق"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="my-3 flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} نجوم`}
                  onClick={() => setStars(n)}
                  className={`p-1 ${n <= stars ? "text-amber-500" : "text-[var(--border-strong)]"}`}
                >
                  <Star className="h-6 w-6" fill={n <= stars ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              ))}
            </div>
            <textarea
              aria-label="رأيك أو ملاحظاتك حول الخدمة"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={3}
              placeholder="اكتب رأيك أو ملاحظاتك حول التصوير وسرعة التسليم…"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-sm"
            />
            <button
              type="submit"
              className="mt-4 inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white"
            >
              إرسال التقييم والملاحظات
            </button>
          </form>
        </div>
      )}

      {/* Phone Notification Prompt Modal (after first login if missing) */}
      {session && phoneModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="أضف رقم واتسابك ليصلك كل جديد"
          className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm overscroll-contain"
        >
          <form
            onSubmit={handleSavePromptPhone}
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">أضف رقم واتسابك ليصلك كل جديد</h3>
              {session.phonePromptMode !== "required" && (
                <button
                  type="button"
                  onClick={() => setPhoneModalOpen(false)}
                  aria-label="إغلاق"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[var(--muted-fg)]">
              سجّل رقم هاتفك (واتساب) لنرسل لك إشعاراً فور إضافة صور أو حفلات جديدة أو عروض حصرية من فريق فوتوميديا.
            </p>
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-label="رقم الواتساب"
              dir="ltr"
              required
              value={promptPhoneVal}
              onChange={(e) => setPromptPhoneVal(e.target.value)}
              placeholder="77xxxxxxx…"
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 font-mono text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="submit"
                disabled={phoneSaving}
                className="inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-6 text-xs font-bold text-white disabled:opacity-60"
              >
                {phoneSaving ? "جارٍ الحفظ…" : "حفظ رقم الواتساب"}
              </button>
              {session.phonePromptMode !== "required" && (
                <button
                  type="button"
                  onClick={() => setPhoneModalOpen(false)}
                  className="text-xs font-bold text-[var(--muted-fg)] hover:underline"
                >
                  تخطي الآن
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {toastMsg && (
        <div role="status" aria-live="polite" className="fixed right-6 bottom-6 z-50 rounded-xl border border-[var(--primary)] bg-[#000a19] px-5 py-3 text-xs font-bold text-white shadow-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
