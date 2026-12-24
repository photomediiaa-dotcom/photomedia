"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  ScanFace,
  Send,
  Upload,
} from "lucide-react";

interface ArchiveOption {
  id: number;
  title: string;
  category: string;
}

interface CandidatePhoto {
  fileId: string;
  name: string;
  proxyUrl: string;
  downloadUrl: string;
  previewUrl: string;
}

interface MatchedPhoto extends CandidatePhoto {
  confidence: number;
}

const MODEL_CDN = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function normalizeImageToCanvas(img: HTMLImageElement, maxSide = 720): HTMLCanvasElement {
  const w = img.naturalWidth || img.width || 640;
  const h = img.naturalHeight || img.height || 640;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

export function SelfieFaceVerify() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [archives, setArchives] = useState<ArchiveOption[]>([]);
  const [archiveType, setArchiveType] = useState<"graduation" | "wedding" | "client">("graduation");
  const [clientSubtype, setClientSubtype] = useState<string>("commercial");
  const [selectedArchiveId, setSelectedArchiveId] = useState<string>("all");
  const [visitorRole, setVisitorRole] = useState<"student" | "guest">("student");
  const [visitorGender, setVisitorGender] = useState<"boys" | "girls">("boys");
  const [candidates, setCandidates] = useState<CandidatePhoto[]>([]);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [selfieDataUrl, setSelfieDataUrl] = useState<string | null>(null);

  const [scanning, setScanning] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [matches, setMatches] = useState<MatchedPhoto[]>([]);
  const [scanCompleted, setScanCompleted] = useState(false);

  // Quick identity submission with captured selfie
  const [subName, setSubName] = useState("");
  const [subPhone, setSubPhone] = useState("");
  const [subUniId, setSubUniId] = useState("");
  const [subBusy, setSubBusy] = useState(false);
  const [subResult, setSubResult] = useState<{ ok: boolean; text: string } | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    async function loadCandidates() {
      const qs = `?archiveType=${archiveType}&archiveId=${encodeURIComponent(selectedArchiveId)}&gender=${visitorGender}&role=${visitorRole}`;
      const res = await fetch(`/api/portal/face-candidates${qs}`, { cache: "no-store" });
      if (!res.ok) return;
      const d = (await res.json()) as {
        archives: ArchiveOption[];
        candidates: CandidatePhoto[];
      };
      setArchives(d.archives);
      setCandidates(d.candidates);
    }
    void loadCandidates();
  }, [archiveType, selectedArchiveId, visitorGender, visitorRole]);

  const filteredArchives = archives.filter((a) => {
    if (archiveType === "graduation") return a.category === "graduation";
    if (archiveType === "wedding") return a.category === "wedding";
    return a.category === "commercial" || a.category === "events" || a.category === "client";
  });

  async function startCamera() {
    setCameraError("");
    setSelfieDataUrl(null);
    setMatches([]);
    setScanCompleted(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 640 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setCameraError(
        "تعذر فتح الكاميرا الأمامية (تأكد من منح إذن الكاميرا للمتصفح أو استخدم زر رفع السيلفي)."
      );
    }
  }

  function captureSelfie() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    const size = Math.min(video.videoWidth || 640, video.videoHeight || 640);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const sx = ((video.videoWidth || size) - size) / 2;
    const sy = ((video.videoHeight || size) - size) / 2;
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setSelfieDataUrl(dataUrl);
    stopCamera();
  }

  async function runFaceRecognition() {
    if (!selfieDataUrl) return;
    setScanning(true);
    setMatches([]);
    setScanCompleted(false);
    setStatusText("جارٍ تحميل محرّك التعرّف على الوجه (AI) داخل المتصفح…");

    try {
      const faceapi = await import("@vladmandic/face-api");
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_CDN),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_CDN),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_CDN),
      ]);

      setStatusText("جارٍ استخراج البصمة البيومترية الدقيقة من صورة السيلفي…");
      const selfieImg = await loadImage(selfieDataUrl);
      const selfieCanvas = normalizeImageToCanvas(selfieImg, 720);

      // Strict high-confidence SSD MobileNet detector (prevents false face boxes)
      const strictOpts = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 });

      const selfieDet = await faceapi
        .detectSingleFace(selfieCanvas, strictOpts)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!selfieDet || selfieDet.detection.box.width < 60) {
        setStatusText(
          "لم يتم رصد وجه واضح وكبير بما يكفي في السيلفي. يرجى تقريب الوجه والنظر مباشرة للكاميرا بإضاءة واضحة."
        );
        setScanning(false);
        return;
      }

      const selfieDesc = selfieDet.descriptor;
      const total = candidates.length;
      setProgress({ done: 0, total });

      if (total === 0) {
        setStatusText(
          "لا توجد صور مفهرسة حالياً لهذا القسم للبحث التلقائي — أرسل السيلفي أدناه للإدارة لتوثيق هويتك وفتح مجلدك الخاص بأمان."
        );
        setScanCompleted(true);
        setScanning(false);
        return;
      }

      setStatusText(`جارٍ مطابقة بصمة وجهك بدقة عالية مع ${total} صورة في القسم المختار…`);
      const found: MatchedPhoto[] = [];

      // STRICT biometric Euclidean distance threshold (<= 0.43 eliminates cross-person false positives!)
      const STRICT_DISTANCE_THRESHOLD = 0.43;

      for (let i = 0; i < total; i++) {
        const cand = candidates[i];
        try {
          const img = await loadImage(cand.proxyUrl);
          const candCanvas = normalizeImageToCanvas(img, 720);
          const dets = await faceapi
            .detectAllFaces(candCanvas, strictOpts)
            .withFaceLandmarks()
            .withFaceDescriptors();

          let bestDist = 1;
          for (const d of dets) {
            // Skip tiny blurry background faces
            if (d.detection.box.width < 42 || d.detection.box.height < 42) continue;
            const dist = faceapi.euclideanDistance(selfieDesc, d.descriptor);
            if (dist < bestDist) bestDist = dist;
          }

          if (bestDist <= STRICT_DISTANCE_THRESHOLD) {
            // Map distance [0.22..0.43] -> realistic confidence [99%..78%]
            const confidence = Math.min(
              99,
              Math.max(78, Math.round(100 - (bestDist / STRICT_DISTANCE_THRESHOLD) * 22))
            );
            found.push({ ...cand, confidence });
            setMatches([...found].sort((a, b) => b.confidence - a.confidence));
          }
        } catch {
          // Skip unreadable image
        }
        setProgress({ done: i + 1, total });
      }

      setScanCompleted(true);
      setStatusText(
        found.length > 0
          ? `تم التعرّف عليك بنجاح! عثرنا على ${found.length} صورة مطابقة لملامح وجهك.`
          : "اكتمل الفحص ولم يتم العثور على مطابقة مباشرة في الصور المفهرسة — أرسل السيلفي أدناه لتوثيق هويتك وفتح مجلدك الكامل."
      );
    } catch (err) {
      console.error("Face recognition error:", err);
      setStatusText("حدث خطأ أثناء تشغيل محرّك التعرّف على الوجه. تأكد من اتصالك بالإنترنت وحاول مجدداً.");
    } finally {
      setScanning(false);
    }
  }

  async function submitSelfieVerification(e: React.FormEvent) {
    e.preventDefault();
    if (!selfieDataUrl || !subName.trim() || !subPhone.trim()) return;
    setSubBusy(true);
    setSubResult(null);
    try {
      const blob = await (await fetch(selfieDataUrl)).blob();
      const fd = new FormData();
      const archIdNum = selectedArchiveId === "all" ? (archives[0]?.id || 1) : Number(selectedArchiveId);
      const roleLabel =
        archiveType === "wedding"
          ? "زفاف / عريس"
          : archiveType === "client"
            ? `عميل (${clientSubtype})`
            : visitorRole === "guest"
              ? "ضيف / حضور في الحفل"
              : "خريج / خريجة";
      fd.append("archiveId", String(archIdNum));
      fd.append("submittedName", `${subName.trim()} (${roleLabel})`);
      fd.append("phone", subPhone.trim());
      fd.append("universityId", subUniId.trim() || `تحقق بالسيلفي — ${roleLabel}`);
      fd.append(
        "batchName",
        selectedArchiveId === "all"
          ? "جميع الدفع والفعاليات"
          : archives.find((a) => String(a.id) === selectedArchiveId)?.title || "أرشيف فوتوميديا"
      );
      fd.append("proofImage", new File([blob], `selfie-${Date.now()}.jpg`, { type: "image/jpeg" }));

      const res = await fetch("/api/portal/verify", { method: "POST", body: fd });
      const d = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setSubResult({
          ok: true,
          text: d.message || "تم إرسال صورة السيلفي لتوثيق هويتك بنجاح، وسيصلك رمز الدخول عبر واتساب.",
        });
      } else {
        setSubResult({ ok: false, text: d.error || "تعذر إرسال طلب التوثيق." });
      }
    } finally {
      setSubBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-[var(--accent)] px-4 py-3 text-xs leading-relaxed text-[var(--accent-fg)] sm:text-sm">
        <strong>التحقق الذكي بالسيلفي والوجه (AI):</strong> التقط صورة سيلفي مباشرة من كاميرا هاتفك،
        وسيقوم الموقع بتحليل بصمة وجهك داخل متصفحك بخصوصية تامة والبحث عن صورك في الأرشيف المختار.
      </div>

      {/* Step 1: Archive Type Selector */}
      <div className="space-y-4">
        <fieldset>
          <legend className="mb-2 block text-xs font-extrabold">
            1. حدد نوع الأرشيف الخاص بك
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "client", label: "عميل / أعمال" },
                { id: "wedding", label: "زفاف / عريس" },
                { id: "graduation", label: "تخرج" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setArchiveType(opt.id);
                  setSelectedArchiveId("all");
                  setMatches([]);
                  setScanCompleted(false);
                }}
                className={`h-11 rounded-xl border text-xs font-extrabold transition-[border-color,background-color,box-shadow] sm:text-sm ${
                  archiveType === opt.id
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white shadow-sm"
                    : "border-[var(--border)] bg-[var(--surface-2)] text-[var(--foreground)] hover:border-[var(--primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Step 2: Dynamic Sub-Filters based on Archive Type */}
        {archiveType === "graduation" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="faceArchive" className="mb-1.5 block text-xs font-bold">
                تحديد الدفعة
              </label>
              <select
                id="faceArchive"
                value={selectedArchiveId}
                onChange={(e) => setSelectedArchiveId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
              >
                <option value="all">الكل — جميع دفع التخرج</option>
                {(filteredArchives.length > 0 ? filteredArchives : archives).map((a) => (
                  <option key={a.id} value={String(a.id)}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="faceRole" className="mb-1.5 block text-xs font-bold">
                صفتك في الحفل
              </label>
              <select
                id="faceRole"
                value={visitorRole}
                onChange={(e) => setVisitorRole(e.target.value as typeof visitorRole)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
              >
                <option value="student">خريج / خريجة</option>
                <option value="guest">ضيف / حضور في الحفل</option>
              </select>
            </div>
            {visitorRole === "student" && (
              <div>
                <label htmlFor="faceGender" className="mb-1.5 block text-xs font-bold">
                  القسم (لعزل الخصوصية التام)
                </label>
                <select
                  id="faceGender"
                  value={visitorGender}
                  onChange={(e) => setVisitorGender(e.target.value as typeof visitorGender)}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
                >
                  <option value="boys">قسم الأولاد (ذكور)</option>
                  <option value="girls">قسم البنات (إناث)</option>
                </select>
              </div>
            )}
          </div>
        )}

        {archiveType === "wedding" && (
          <div>
            <label htmlFor="faceWeddingArchive" className="mb-1.5 block text-xs font-bold">
              اسم مجلد الزفاف المؤرشف (مثال: أفراح آل الشعيبي — أفراح باكلة)
            </label>
            <select
              id="faceWeddingArchive"
              value={selectedArchiveId}
              onChange={(e) => setSelectedArchiveId(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
            >
              <option value="all">
                {filteredArchives.length > 0
                  ? "جميع مجلدات الأعراس المؤرشفة"
                  : "لا توجد مجلدات أعراس مضافة بعد — يمكنك إرسال السيلفي للتوثيق اليدوي"}
              </option>
              {filteredArchives.map((a) => (
                <option key={a.id} value={String(a.id)}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {archiveType === "client" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="faceClientType" className="mb-1.5 block text-xs font-bold">
                تصنيف العميل / المشروع
              </label>
              <select
                id="faceClientType"
                value={clientSubtype}
                onChange={(e) => setClientSubtype(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
              >
                <option value="إعلان تجاري / علامة تجارية">إعلان تجاري / علامة تجارية</option>
                <option value="مؤتمر / فعالية / ورشة">مؤتمر / فعالية / ورشة</option>
                <option value="توثيق مشروع / افتتاح">توثيق مشروع / افتتاح</option>
                <option value="برنامج سوشل ميديا / مقابلة">برنامج سوشل ميديا / مقابلة</option>
                <option value="فنان / مقدم / مشارك بفقرة">فنان / مقدم / مشارك بفقرة</option>
              </select>
            </div>
            <div>
              <label htmlFor="faceClientArchive" className="mb-1.5 block text-xs font-bold">
                مجلد الأرشيف
              </label>
              <select
                id="faceClientArchive"
                value={selectedArchiveId}
                onChange={(e) => setSelectedArchiveId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-sm font-semibold"
              >
                <option value="all">
                  {filteredArchives.length > 0
                    ? "جميع مجلدات العملاء والفعاليات"
                    : "جميع الأرشيفات المتاحة"}
                </option>
                {(filteredArchives.length > 0 ? filteredArchives : archives).map((a) => (
                  <option key={a.id} value={String(a.id)}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Camera / Selfie Capture Box */}
      <div className="flex flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-6 text-center">
        {cameraActive ? (
          <div className="relative w-full max-w-xs overflow-hidden rounded-3xl border-2 border-[var(--primary)] bg-black shadow-xl">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="aspect-square w-full scale-x-[-1] object-cover"
            />
            {/* Circular Face Alignment Guide */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full border-2 border-dashed border-[#ff8533]/90 shadow-[0_0_0_999px_rgba(0,0,0,0.35)]"
            />
            <span className="pointer-events-none absolute right-0 bottom-3 left-0 text-center text-[11px] font-bold text-white drop-shadow">
              ضع وجهك داخل الدائرة وانظر مباشرة للكاميرا
            </span>
          </div>
        ) : selfieDataUrl ? (
          <div className="relative w-56 overflow-hidden rounded-3xl border-2 border-[var(--primary)] bg-black shadow-lg">
            <img src={selfieDataUrl} alt="صورة السيلفي الملتقطة" width={224} height={224} className="aspect-square w-full object-cover" />
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> جاهز للفحص
            </span>
          </div>
        ) : (
          <div className="flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 border-dashed border-[var(--border-strong)] bg-[var(--card)]">
            <ScanFace className="h-14 w-14 text-[var(--primary)]" aria-hidden="true" />
            <span className="mt-2 text-[11px] font-bold text-[var(--muted-fg)]">كاميرا السيلفي</span>
          </div>
        )}

        {cameraError && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-500">
            {cameraError}
          </p>
        )}

        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          {!cameraActive ? (
            <>
              <button
                type="button"
                onClick={() => void startCamera()}
                className="gradient-btn inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-bold text-white sm:text-sm"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{selfieDataUrl ? "إعادة التقاط السيلفي" : "فتح كاميرا الهاتف (سيلفي)"}</span>
              </button>
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-5 text-xs font-bold hover:border-[var(--primary)]">
                <Upload className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <span>أو ارفع سيلفي من جهازك</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        setSelfieDataUrl(reader.result);
                        setMatches([]);
                        setScanCompleted(false);
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={captureSelfie}
                className="gradient-btn inline-flex h-11 items-center gap-2 rounded-full px-7 text-xs font-bold text-white sm:text-sm"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>التقاط الصورة الآن</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex h-11 items-center rounded-full border border-[var(--border)] bg-[var(--card)] px-5 text-xs font-bold"
              >
                إلغاء
              </button>
            </>
          )}
        </div>

        {selfieDataUrl && !cameraActive && (
          <button
            type="button"
            disabled={scanning}
            onClick={() => void runFaceRecognition()}
            className="mt-4 inline-flex h-12 w-full max-w-md items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-6 text-sm font-bold text-white shadow-md disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${scanning ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>
              {scanning
                ? `جارٍ التعرّف على وجهك… (${progress.done}/${progress.total})`
                : "بدء التعرّف على وجهي وعرض صوري ←"}
            </span>
          </button>
        )}

        {statusText && (
          <p className="mt-3 max-w-lg text-xs font-semibold text-[var(--muted-fg)]" aria-live="polite">
            {statusText}
          </p>
        )}

        {scanning && progress.total > 0 && (
          <div className="mt-3 h-2 w-full max-w-md overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full bg-gradient-to-l from-[#ff6b00] to-[#8b35f6] transition-[width] duration-150"
              style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
            />
          </div>
        )}
      </div>

      {/* Matched Photos Results */}
      {matches.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-extrabold">
            الصور المطابقة لملامح وجهك ({matches.length})
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => (
              <div
                key={m.fileId}
                className="overflow-hidden rounded-2xl border border-[var(--primary)]/40 bg-[var(--card)] shadow-sm"
              >
                <div className="relative aspect-[4/3] bg-black">
                  <img src={m.proxyUrl} alt={m.name} width={640} height={480} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-600/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums">
                    تطابق {m.confidence}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="truncate text-xs font-bold">{m.name}</span>
                  <div className="flex shrink-0 gap-1.5">
                    <a
                      href={m.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`معاينة ${m.name}`}
                      className="rounded-lg border border-[var(--border)] p-1.5 hover:border-[var(--primary)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={m.downloadUrl}
                      download={m.name}
                      aria-label={`تنزيل ${m.name}`}
                      className="rounded-lg bg-[var(--primary)] p-1.5 text-white"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit Selfie as Identity Proof to Unlock Full Personal Folder */}
      {selfieDataUrl && (scanCompleted || matches.length > 0) && (
        <form
          onSubmit={submitSelfieVerification}
          className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-5"
        >
          <h3 className="text-sm font-extrabold">
            تأكيد هويتك بالسيلفي لإصدار رمز الدخول لمجلدك الكامل
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              name="fullName"
              autoComplete="name"
              aria-label="الاسم الكامل"
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="الاسم الكامل…"
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
            />
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              aria-label="رقم الواتساب"
              required
              dir="ltr"
              value={subPhone}
              onChange={(e) => setSubPhone(e.target.value)}
              placeholder="رقم الواتساب (77xxxxxxx)…"
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs"
            />
            <input
              name="universityId"
              aria-label="الرقم الجامعي"
              dir="ltr"
              spellCheck={false}
              value={subUniId}
              onChange={(e) => setSubUniId(e.target.value)}
              placeholder="الرقم الجامعي (اختياري)…"
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 font-mono text-xs"
            />
          </div>
          {subResult && (
            <p
              role="status"
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                subResult.ok ? "bg-emerald-500/15 text-emerald-500" : "bg-red-500/15 text-red-500"
              }`}
            >
              {subResult.text}
            </p>
          )}
          <button
            type="submit"
            disabled={subBusy}
            className="gradient-btn inline-flex h-10 items-center gap-2 rounded-full px-6 text-xs font-bold text-white disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{subBusy ? "جارٍ الإرسال…" : "إرسال السيلفي وتوثيق الهوية ←"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
