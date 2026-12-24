"use client";

import { useState } from "react";
import { Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import {
  DEFAULT_CALCULATOR,
  DEFAULT_SITE_CONTENT,
  type SiteContentConfig,
} from "@/lib/site-content";

interface AdminContentEditorProps {
  value: SiteContentConfig;
  onChange: (next: SiteContentConfig) => void;
  onSave: (next: SiteContentConfig) => void;
}

const inputCls =
  "h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-xs focus:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]";
const textAreaCls =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs leading-relaxed focus:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]";

export function AdminContentEditor({ value, onChange, onSave }: AdminContentEditorProps) {
  const [subTab, setSubTab] = useState<"hero" | "services" | "works" | "calculator" | "about">("hero");
  const calc = value.calculator ?? DEFAULT_CALCULATOR;
  const setCalc = (patch: Partial<typeof calc>) =>
    onChange({ ...value, calculator: { ...calc, ...patch } });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">تحرير جميع بيانات ونصوص وبطائق الموقع</h2>
          <p className="mt-1 text-xs text-[var(--muted-fg)]">
            عدّل أي نص، عنوان، بطاقة خدمة، عمل، إحصائية، أو رابط صورة (بالعربية والإنجليزية) ثم اضغط حفظ لتتحدّث الصفحة الرئيسية فوراً.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_SITE_CONTENT)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--muted)] px-4 text-xs font-bold"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>استعادة الافتراضي</span>
          </button>
          <button
            type="button"
            onClick={() => onSave(value)}
            className="gradient-btn inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-bold text-white"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>حفظ جميع التعديلات</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[var(--muted)] p-1.5">
        {[
          { id: "hero", label: "الهيرو والإحصائيات" },
          { id: "services", label: `بطائق الخدمات (${value.services.length})` },
          { id: "works", label: `المزايا والأعمال (${value.works.length})` },
          { id: "calculator", label: "حاسبة الحجز والباقات" },
          { id: "about", label: "البوابة ومن نحن والتذييل" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              subTab === t.id
                ? "bg-[var(--primary)] text-white shadow-sm"
                : "text-[var(--muted-fg)] hover:text-[var(--foreground)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: HERO & STATS */}
      {subTab === "hero" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold">اسم الفريق العلوي (عربي)</label>
              <input
                value={value.hero.brandAr}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, brandAr: e.target.value } })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Brand Tag (English)</label>
              <input
                dir="ltr"
                value={value.hero.brandEn}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, brandEn: e.target.value } })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">العنوان الرئيسي — السطر الأول (عربي)</label>
              <input
                value={value.hero.titleLine1Ar}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, titleLine1Ar: e.target.value } })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Headline Line 1 (English)</label>
              <input
                dir="ltr"
                value={value.hero.titleLine1En}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, titleLine1En: e.target.value } })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">العنوان الملوّن — السطر الثاني (عربي)</label>
              <input
                value={value.hero.titleLine2Ar}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, titleLine2Ar: e.target.value } })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Gradient Headline Line 2 (English)</label>
              <input
                dir="ltr"
                value={value.hero.titleLine2En}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, titleLine2En: e.target.value } })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold">الوصف التعريفي في الهيرو (عربي)</label>
              <textarea
                rows={3}
                value={value.hero.descAr}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, descAr: e.target.value } })}
                className={textAreaCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold">Hero Description (English)</label>
              <textarea
                rows={2}
                dir="ltr"
                value={value.hero.descEn}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, descEn: e.target.value } })}
                className={textAreaCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">مسار/رابط صورة الهيرو</label>
              <input
                dir="ltr"
                value={value.hero.imageUrl}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, imageUrl: e.target.value } })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">نص شارة الكاميرا (عربي)</label>
              <input
                value={value.hero.badgeCaptionAr}
                onChange={(e) => onChange({ ...value, hero: { ...value.hero, badgeCaptionAr: e.target.value } })}
                className={inputCls}
              />
            </div>
          </div>

          {/* Stats Editor */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold">بطائق الإحصائيات والأرقام ({value.hero.stats.length})</h3>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    hero: {
                      ...value.hero,
                      stats: [...value.hero.stats, { value: "50+", labelAr: "إنجاز جديد", labelEn: "New Stat" }],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-bold text-white"
              >
                <Plus className="h-3 w-3" /> إضافة رقم
              </button>
            </div>
            <div className="space-y-2">
              {value.hero.stats.map((st, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 sm:grid-cols-12">
                  <input
                    dir="ltr"
                    value={st.value}
                    placeholder="14+"
                    onChange={(e) => {
                      const next = [...value.hero.stats];
                      next[idx] = { ...st, value: e.target.value };
                      onChange({ ...value, hero: { ...value.hero, stats: next } });
                    }}
                    className={`${inputCls} sm:col-span-3 font-mono font-bold`}
                  />
                  <input
                    value={st.labelAr}
                    placeholder="الوصف عربي"
                    onChange={(e) => {
                      const next = [...value.hero.stats];
                      next[idx] = { ...st, labelAr: e.target.value };
                      onChange({ ...value, hero: { ...value.hero, stats: next } });
                    }}
                    className={`${inputCls} sm:col-span-4`}
                  />
                  <input
                    dir="ltr"
                    value={st.labelEn}
                    placeholder="Label EN"
                    onChange={(e) => {
                      const next = [...value.hero.stats];
                      next[idx] = { ...st, labelEn: e.target.value };
                      onChange({ ...value, hero: { ...value.hero, stats: next } });
                    }}
                    className={`${inputCls} sm:col-span-4`}
                  />
                  <button
                    type="button"
                    aria-label="حذف الإحصائية"
                    onClick={() =>
                      onChange({
                        ...value,
                        hero: { ...value.hero, stats: value.hero.stats.filter((_, i) => i !== idx) },
                      })
                    }
                    className="flex h-10 items-center justify-center rounded-xl border border-red-400/40 text-red-500 sm:col-span-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: SERVICES CARDS */}
      {subTab === "services" && (
        <div className="space-y-4">
          {/* Services Section Headings Editor */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 text-sm font-extrabold">عناوين قسم الخدمات (تعديل المسميات)</div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">الشارة العلوية (مثال: خدماتنا الـ 14)</label>
              <input
                value={value.servicesHeading.eyebrowAr}
                onChange={(e) =>
                  onChange({
                    ...value,
                    servicesHeading: { ...value.servicesHeading, eyebrowAr: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Eyebrow (English)</label>
              <input
                dir="ltr"
                value={value.servicesHeading.eyebrowEn}
                onChange={(e) =>
                  onChange({
                    ...value,
                    servicesHeading: { ...value.servicesHeading, eyebrowEn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">العنوان الرئيسي (مثال: منظومة إنتاج متكاملة)</label>
              <input
                value={value.servicesHeading.titleAr}
                onChange={(e) =>
                  onChange({
                    ...value,
                    servicesHeading: { ...value.servicesHeading, titleAr: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Main Title (English)</label>
              <input
                dir="ltr"
                value={value.servicesHeading.titleEn}
                onChange={(e) =>
                  onChange({
                    ...value,
                    servicesHeading: { ...value.servicesHeading, titleEn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">التكملة الملوّنة (مثال: بكاروسيل 3D أفقي)</label>
              <input
                value={value.servicesHeading.highlightAr}
                onChange={(e) =>
                  onChange({
                    ...value,
                    servicesHeading: { ...value.servicesHeading, highlightAr: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">Highlight Text (English)</label>
              <input
                dir="ltr"
                value={value.servicesHeading.highlightEn}
                onChange={(e) =>
                  onChange({
                    ...value,
                    servicesHeading: { ...value.servicesHeading, highlightEn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold">بطائق خدمات كاروسيل 3D ({value.services.length})</h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...value,
                  services: [
                    ...value.services,
                    {
                      badge: `${String(value.services.length + 1).padStart(2, "0")} · SERVICE`,
                      nameAr: "خدمة جديدة",
                      nameEn: "New Service",
                      descAr: "وصف مختصر للخدمة الجديدة.",
                      descEn: "Short description for the new service.",
                      img: "/portfolio/hero-new.jpg",
                    },
                  ],
                })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> إضافة خدمة جديدة
            </button>
          </div>

          <div className="space-y-3">
            {value.services.map((svc, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img src={svc.img} alt="" width={56} height={40} loading="lazy" className="h-10 w-14 rounded-lg object-cover bg-black" />
                    <span className="text-xs font-extrabold">{svc.nameAr}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...value,
                        services: value.services.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-red-400/40 px-3 py-1 text-[11px] font-bold text-red-500"
                  >
                    <Trash2 className="h-3 w-3" /> حذف
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <input
                    value={svc.nameAr}
                    placeholder="اسم الخدمة (عربي)"
                    onChange={(e) => {
                      const next = [...value.services];
                      next[idx] = { ...svc, nameAr: e.target.value };
                      onChange({ ...value, services: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    value={svc.nameEn}
                    placeholder="Service Name (EN)"
                    onChange={(e) => {
                      const next = [...value.services];
                      next[idx] = { ...svc, nameEn: e.target.value };
                      onChange({ ...value, services: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    value={svc.img}
                    placeholder="/portfolio/services/..."
                    onChange={(e) => {
                      const next = [...value.services];
                      next[idx] = { ...svc, img: e.target.value };
                      onChange({ ...value, services: next });
                    }}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <textarea
                    rows={2}
                    value={svc.descAr}
                    placeholder="وصف الخدمة (عربي)"
                    onChange={(e) => {
                      const next = [...value.services];
                      next[idx] = { ...svc, descAr: e.target.value };
                      onChange({ ...value, services: next });
                    }}
                    className={textAreaCls}
                  />
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={svc.descEn}
                    placeholder="Service Description (EN)"
                    onChange={(e) => {
                      const next = [...value.services];
                      next[idx] = { ...svc, descEn: e.target.value };
                      onChange({ ...value, services: next });
                    }}
                    className={textAreaCls}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: FEATURES & PORTFOLIO WORKS */}
      {subTab === "works" && (
        <div className="space-y-6">
          {/* Features & Works Section Headings */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 text-sm font-extrabold">عناوين قسم المزايا ومعرض الأعمال</div>
            <input
              value={value.featuresHeading.titleAr}
              placeholder="عنوان المزايا (عربي)"
              onChange={(e) =>
                onChange({ ...value, featuresHeading: { ...value.featuresHeading, titleAr: e.target.value } })
              }
              className={inputCls}
            />
            <input
              value={value.featuresHeading.highlightAr}
              placeholder="التكملة الملوّنة للمزايا (عربي)"
              onChange={(e) =>
                onChange({ ...value, featuresHeading: { ...value.featuresHeading, highlightAr: e.target.value } })
              }
              className={inputCls}
            />
            <input
              value={value.worksHeading.eyebrowAr}
              placeholder="شارة معرض الأعمال (عربي)"
              onChange={(e) =>
                onChange({ ...value, worksHeading: { ...value.worksHeading, eyebrowAr: e.target.value } })
              }
              className={inputCls}
            />
            <input
              value={value.worksHeading.titleAr}
              placeholder="عنوان معرض الأعمال (عربي)"
              onChange={(e) =>
                onChange({ ...value, worksHeading: { ...value.worksHeading, titleAr: e.target.value } })
              }
              className={inputCls}
            />
          </div>

          {/* Features */}
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">بطائق المزايا ({value.features.length})</h3>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    features: [
                      ...value.features,
                      { titleAr: "ميزة جديدة", titleEn: "New Feature", descAr: "وصف الميزة.", descEn: "Feature description." },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-bold text-white"
              >
                <Plus className="h-3 w-3" /> إضافة ميزة
              </button>
            </div>
            {value.features.map((f, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    value={f.titleAr}
                    onChange={(e) => {
                      const next = [...value.features];
                      next[idx] = { ...f, titleAr: e.target.value };
                      onChange({ ...value, features: next });
                    }}
                    className={`${inputCls} sm:col-span-5`}
                  />
                  <input
                    dir="ltr"
                    value={f.titleEn}
                    onChange={(e) => {
                      const next = [...value.features];
                      next[idx] = { ...f, titleEn: e.target.value };
                      onChange({ ...value, features: next });
                    }}
                    className={`${inputCls} sm:col-span-6`}
                  />
                  <button
                    type="button"
                    aria-label={`حذف ميزة ${f.titleAr}`}
                    onClick={() => onChange({ ...value, features: value.features.filter((_, i) => i !== idx) })}
                    className="flex h-10 items-center justify-center rounded-xl border border-red-400/40 text-red-500 sm:col-span-1"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    value={f.descAr}
                    onChange={(e) => {
                      const next = [...value.features];
                      next[idx] = { ...f, descAr: e.target.value };
                      onChange({ ...value, features: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    value={f.descEn}
                    onChange={(e) => {
                      const next = [...value.features];
                      next[idx] = { ...f, descEn: e.target.value };
                      onChange({ ...value, features: next });
                    }}
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Works */}
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">بطائق معرض الأعمال ({value.works.length})</h3>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    works: [
                      ...value.works,
                      { titleAr: "عمل جديد", titleEn: "New Work", subAr: "إنتاج 4K", subEn: "4K Production", img: "/portfolio/work-comm.jpg" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-bold text-white"
              >
                <Plus className="h-3 w-3" /> إضافة عمل
              </button>
            </div>
            {value.works.map((w, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    value={w.titleAr}
                    placeholder="العنوان عربي"
                    onChange={(e) => {
                      const next = [...value.works];
                      next[idx] = { ...w, titleAr: e.target.value };
                      onChange({ ...value, works: next });
                    }}
                    className={`${inputCls} sm:col-span-4`}
                  />
                  <input
                    dir="ltr"
                    value={w.titleEn}
                    placeholder="Title EN"
                    onChange={(e) => {
                      const next = [...value.works];
                      next[idx] = { ...w, titleEn: e.target.value };
                      onChange({ ...value, works: next });
                    }}
                    className={`${inputCls} sm:col-span-3`}
                  />
                  <input
                    dir="ltr"
                    value={w.img}
                    placeholder="/portfolio/..."
                    onChange={(e) => {
                      const next = [...value.works];
                      next[idx] = { ...w, img: e.target.value };
                      onChange({ ...value, works: next });
                    }}
                    className={`${inputCls} sm:col-span-4`}
                  />
                  <button
                    type="button"
                    aria-label={`حذف عمل ${w.titleAr}`}
                    onClick={() => onChange({ ...value, works: value.works.filter((_, i) => i !== idx) })}
                    className="flex h-10 items-center justify-center rounded-xl border border-red-400/40 text-red-500 sm:col-span-1"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3B: QUOTE CALCULATOR, PACKAGES & PRICING */}
      {subTab === "calculator" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-4 text-sm font-extrabold">
              العملة والخصومات والعروض الخاصة
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">رمز العملة (مثال: $, ر.س, ر.ي)</label>
              <input
                value={calc.currency}
                onChange={(e) => setCalc({ currency: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold">نسبة الخصم % (0 = بدون خصم)</label>
              <input
                type="number"
                min={0}
                max={90}
                dir="ltr"
                value={calc.discountPercent}
                onChange={(e) => setCalc({ discountPercent: Math.max(0, Math.min(90, Number(e.target.value || 0))) })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold">نص العرض / الخصم (عربي)</label>
              <input
                value={calc.offerBannerAr}
                onChange={(e) => setCalc({ offerBannerAr: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          {/* Crew Options */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold">خيارات طاقم التصوير والأسعار بالعدد</span>
              <button
                type="button"
                onClick={() =>
                  setCalc({
                    crewOptions: [
                      ...calc.crewOptions,
                      { id: `crew_${Date.now()}`, nameAr: "مصور إضافي", nameEn: "Extra Operator", unitPrice: 100, maxQty: 5 },
                    ],
                  })
                }
                className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--primary)] px-3 text-[11px] font-bold text-white"
              >
                <Plus className="h-3 w-3" /> إضافة خيار مصور
              </button>
            </div>
            {calc.crewOptions.map((item, idx) => (
              <div key={item.id + idx} className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 sm:grid-cols-12">
                <input
                  value={item.nameAr}
                  placeholder="الاسم (عربي)"
                  onChange={(e) => {
                    const next = [...calc.crewOptions];
                    next[idx] = { ...item, nameAr: e.target.value };
                    setCalc({ crewOptions: next });
                  }}
                  className={`${inputCls} sm:col-span-4`}
                />
                <input
                  dir="ltr"
                  value={item.nameEn}
                  placeholder="Name (EN)"
                  onChange={(e) => {
                    const next = [...calc.crewOptions];
                    next[idx] = { ...item, nameEn: e.target.value };
                    setCalc({ crewOptions: next });
                  }}
                  className={`${inputCls} sm:col-span-3`}
                />
                <input
                  type="number"
                  min={0}
                  dir="ltr"
                  value={item.unitPrice}
                  title="سعر الوحدة"
                  onChange={(e) => {
                    const next = [...calc.crewOptions];
                    next[idx] = { ...item, unitPrice: Number(e.target.value || 0) };
                    setCalc({ crewOptions: next });
                  }}
                  className={`${inputCls} sm:col-span-2`}
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  dir="ltr"
                  value={item.maxQty}
                  title="الحد الأقصى للعدد"
                  onChange={(e) => {
                    const next = [...calc.crewOptions];
                    next[idx] = { ...item, maxQty: Math.max(1, Number(e.target.value || 1)) };
                    setCalc({ crewOptions: next });
                  }}
                  className={`${inputCls} sm:col-span-2`}
                />
                <button
                  type="button"
                  aria-label={`حذف خيار ${item.nameAr}`}
                  onClick={() => setCalc({ crewOptions: calc.crewOptions.filter((_, i) => i !== idx) })}
                  className="flex h-10 items-center justify-center rounded-xl border border-red-400/40 text-red-500 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {/* Ready-made Packages */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold">الباقات الجاهزة للتغطية</span>
              <button
                type="button"
                onClick={() =>
                  setCalc({
                    packages: [
                      ...calc.packages,
                      {
                        id: `pkg_${Date.now()}`,
                        badgeAr: "عرض خاص",
                        badgeEn: "Special",
                        nameAr: "باقة جديدة",
                        nameEn: "New Package",
                        descAr: "تفاصيل الباقة…",
                        descEn: "Package details…",
                        price: 350,
                      },
                    ],
                  })
                }
                className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--primary)] px-3 text-[11px] font-bold text-white"
              >
                <Plus className="h-3 w-3" /> إضافة باقة جاهزة
              </button>
            </div>
            {calc.packages.map((pkg, idx) => (
              <div key={pkg.id + idx} className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    value={pkg.nameAr}
                    placeholder="اسم الباقة (عربي)"
                    onChange={(e) => {
                      const next = [...calc.packages];
                      next[idx] = { ...pkg, nameAr: e.target.value };
                      setCalc({ packages: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    value={pkg.badgeAr}
                    placeholder="الوسم (مثال: VIP)"
                    onChange={(e) => {
                      const next = [...calc.packages];
                      next[idx] = { ...pkg, badgeAr: e.target.value };
                      setCalc({ packages: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={pkg.price}
                    placeholder="السعر"
                    onChange={(e) => {
                      const next = [...calc.packages];
                      next[idx] = { ...pkg, price: Number(e.target.value || 0) };
                      setCalc({ packages: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => setCalc({ packages: calc.packages.filter((_, i) => i !== idx) })}
                    className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-red-400/40 text-xs font-bold text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> حذف الباقة
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={pkg.descAr}
                  placeholder="وصف محتويات الباقة…"
                  onChange={(e) => {
                    const next = [...calc.packages];
                    next[idx] = { ...pkg, descAr: e.target.value };
                    setCalc({ packages: next });
                  }}
                  className={textAreaCls}
                />
              </div>
            ))}
          </div>

          {/* Addons */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold">الإضافات الاختيارية</span>
              <button
                type="button"
                onClick={() =>
                  setCalc({
                    addons: [
                      ...calc.addons,
                      { id: `add_${Date.now()}`, nameAr: "إضافة جديدة", nameEn: "New Addon", price: 50 },
                    ],
                  })
                }
                className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--primary)] px-3 text-[11px] font-bold text-white"
              >
                <Plus className="h-3 w-3" /> إضافة ميزة
              </button>
            </div>
            {calc.addons.map((ad, idx) => (
              <div key={ad.id + idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  value={ad.nameAr}
                  placeholder="اسم الإضافة (عربي)"
                  onChange={(e) => {
                    const next = [...calc.addons];
                    next[idx] = { ...ad, nameAr: e.target.value };
                    setCalc({ addons: next });
                  }}
                  className={`${inputCls} sm:col-span-5`}
                />
                <input
                  dir="ltr"
                  value={ad.nameEn}
                  placeholder="Addon Name (EN)"
                  onChange={(e) => {
                    const next = [...calc.addons];
                    next[idx] = { ...ad, nameEn: e.target.value };
                    setCalc({ addons: next });
                  }}
                  className={`${inputCls} sm:col-span-4`}
                />
                <input
                  type="number"
                  min={0}
                  dir="ltr"
                  value={ad.price}
                  onChange={(e) => {
                    const next = [...calc.addons];
                    next[idx] = { ...ad, price: Number(e.target.value || 0) };
                    setCalc({ addons: next });
                  }}
                  className={`${inputCls} sm:col-span-2`}
                />
                <button
                  type="button"
                  onClick={() => setCalc({ addons: calc.addons.filter((_, i) => i !== idx) })}
                  className="flex h-10 items-center justify-center rounded-xl border border-red-400/40 text-red-500 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: PORTAL, ABOUT, PARTNERS & FOOTER */}
      {subTab === "about" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 text-sm font-extrabold">قسم بوابة العملاء</div>
            <input
              value={value.portal.titleAr}
              placeholder="عنوان البوابة (عربي)"
              onChange={(e) => onChange({ ...value, portal: { ...value.portal, titleAr: e.target.value } })}
              className={inputCls}
            />
            <input
              dir="ltr"
              value={value.portal.titleEn}
              placeholder="Portal Title (EN)"
              onChange={(e) => onChange({ ...value, portal: { ...value.portal, titleEn: e.target.value } })}
              className={inputCls}
            />
            <textarea
              rows={2}
              value={value.portal.descAr}
              onChange={(e) => onChange({ ...value, portal: { ...value.portal, descAr: e.target.value } })}
              className={textAreaCls}
            />
            <textarea
              rows={2}
              dir="ltr"
              value={value.portal.descEn}
              onChange={(e) => onChange({ ...value, portal: { ...value.portal, descEn: e.target.value } })}
              className={textAreaCls}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 text-sm font-extrabold">قسم من نحن</div>
            <input
              value={value.about.titleAr}
              placeholder="عنوان من نحن (عربي)"
              onChange={(e) => onChange({ ...value, about: { ...value.about, titleAr: e.target.value } })}
              className={inputCls}
            />
            <input
              dir="ltr"
              value={value.about.titleEn}
              placeholder="About Title (EN)"
              onChange={(e) => onChange({ ...value, about: { ...value.about, titleEn: e.target.value } })}
              className={inputCls}
            />
            <textarea
              rows={3}
              value={value.about.storyAr}
              onChange={(e) => onChange({ ...value, about: { ...value.about, storyAr: e.target.value } })}
              className={textAreaCls}
            />
            <textarea
              rows={3}
              dir="ltr"
              value={value.about.storyEn}
              onChange={(e) => onChange({ ...value, about: { ...value.about, storyEn: e.target.value } })}
              className={textAreaCls}
            />
            <input
              dir="ltr"
              value={value.about.imageUrl}
              placeholder="/portfolio/about-new.jpg"
              onChange={(e) => onChange({ ...value, about: { ...value.about, imageUrl: e.target.value } })}
              className={`${inputCls} sm:col-span-2`}
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-extrabold">شريط الشركاء المتحرك ({value.partners.length})</div>
              <button
                type="button"
                onClick={() => onChange({ ...value, partners: [...value.partners, "شريك جديد"] })}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-bold text-white"
              >
                <Plus className="h-3 w-3" /> إضافة شريك
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {value.partners.map((p, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    value={p}
                    onChange={(e) => {
                      const next = [...value.partners];
                      next[idx] = e.target.value;
                      onChange({ ...value, partners: next });
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ ...value, partners: value.partners.filter((_, i) => i !== idx) })}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/40 text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-4 sm:grid-cols-2">
            <div className="sm:col-span-2 text-sm font-extrabold">نصوص التذييل وحقوق النشر</div>
            <input
              value={value.footer.taglineAr}
              placeholder="وصف التذييل (عربي)"
              onChange={(e) => onChange({ ...value, footer: { ...value.footer, taglineAr: e.target.value } })}
              className={inputCls}
            />
            <input
              dir="ltr"
              value={value.footer.taglineEn}
              placeholder="Footer Tagline (EN)"
              onChange={(e) => onChange({ ...value, footer: { ...value.footer, taglineEn: e.target.value } })}
              className={inputCls}
            />
            <input
              value={value.footer.copyrightAr}
              placeholder="نص الحقوق (عربي)"
              onChange={(e) => onChange({ ...value, footer: { ...value.footer, copyrightAr: e.target.value } })}
              className={inputCls}
            />
            <input
              dir="ltr"
              value={value.footer.copyrightEn}
              placeholder="Copyright (EN)"
              onChange={(e) => onChange({ ...value, footer: { ...value.footer, copyrightEn: e.target.value } })}
              className={inputCls}
            />
          </div>
        </div>
      )}
    </div>
  );
}
