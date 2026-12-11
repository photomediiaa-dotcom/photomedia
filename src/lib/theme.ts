export interface ThemePalette {
  primary: string;
  background: string;
  card: string;
  foreground: string;
  mutedFg: string;
  border: string;
  surface2: string;
}

export interface DualThemeConfig {
  light: ThemePalette;
  dark: ThemePalette;
}

// Default: New PHOTO MEDIA (PM) Identity — Photo Orange (#FF6B00) + Media Violet (#8B35F6) + Ink Black (#111015) / Gallery Light (#F8F7FA)
export const PHOTOMEDIA_THEME_CONFIG: DualThemeConfig = {
  light: {
    primary: "#ff6b00",
    background: "#f8f7fa",
    card: "#ffffff",
    foreground: "#111015",
    mutedFg: "#554e66",
    border: "#e6e2ee",
    surface2: "#f3f0f8",
  },
  dark: {
    primary: "#ff6b00",
    background: "#111015",
    card: "#191624",
    foreground: "#ffffff",
    mutedFg: "#a9a2b8",
    border: "#2a2538",
    surface2: "#161320",
  },
};

// Secondary Preset: Palm Media Classic (Indigo + Deep Broadcast Navy)
export const PALM_MEDIA_THEME_CONFIG: DualThemeConfig = {
  light: {
    primary: "#5569f5",
    background: "#f8f8f8",
    card: "#ffffff",
    foreground: "#0a1b3d",
    mutedFg: "#5b6b85",
    border: "#e4e7ef",
    surface2: "#fbfbfd",
  },
  dark: {
    primary: "#7182f7",
    background: "#0a1b3d",
    card: "#0f2450",
    foreground: "#f8f8f8",
    mutedFg: "#a3b0cc",
    border: "#1e3a75",
    surface2: "#0c1f45",
  },
};

export const DEFAULT_THEME_CONFIG: DualThemeConfig = PHOTOMEDIA_THEME_CONFIG;

const SAFE_HEX = /^#[0-9a-fA-F]{6}$/;
const LEGACY_DEFAULTS = new Set(["#5569f5", "#c85d0e"]);

function safeColor(val: unknown, fallback: string): string {
  return typeof val === "string" && SAFE_HEX.test(val.trim()) ? val.trim() : fallback;
}

export function normalizeThemeConfig(raw?: string, fallbackPrimary?: string): DualThemeConfig {
  const useFallbackPrimary =
    typeof fallbackPrimary === "string" &&
    SAFE_HEX.test(fallbackPrimary.trim()) &&
    !LEGACY_DEFAULTS.has(fallbackPrimary.trim().toLowerCase());

  const base: DualThemeConfig = {
    light: {
      ...DEFAULT_THEME_CONFIG.light,
      primary: useFallbackPrimary ? fallbackPrimary.trim() : DEFAULT_THEME_CONFIG.light.primary,
    },
    dark: { ...DEFAULT_THEME_CONFIG.dark },
  };

  if (!raw) return base;
  try {
    const parsed = JSON.parse(raw) as Partial<DualThemeConfig>;
    return {
      light: {
        primary: safeColor(parsed.light?.primary, base.light.primary),
        background: safeColor(parsed.light?.background, base.light.background),
        card: safeColor(parsed.light?.card, base.light.card),
        foreground: safeColor(parsed.light?.foreground, base.light.foreground),
        mutedFg: safeColor(parsed.light?.mutedFg, base.light.mutedFg),
        border: safeColor(parsed.light?.border, base.light.border),
        surface2: safeColor(parsed.light?.surface2, base.light.surface2),
      },
      dark: {
        primary: safeColor(parsed.dark?.primary, base.dark.primary),
        background: safeColor(parsed.dark?.background, base.dark.background),
        card: safeColor(parsed.dark?.card, base.dark.card),
        foreground: safeColor(parsed.dark?.foreground, base.dark.foreground),
        mutedFg: safeColor(parsed.dark?.mutedFg, base.dark.mutedFg),
        border: safeColor(parsed.dark?.border, base.dark.border),
        surface2: safeColor(parsed.dark?.surface2, base.dark.surface2),
      },
    };
  } catch {
    return base;
  }
}

export function buildThemeCss(cfg: DualThemeConfig): string {
  return `
:root {
  --primary: ${cfg.light.primary};
  --primary-dark: color-mix(in srgb, ${cfg.light.primary} 82%, #000000);
  --accent: color-mix(in srgb, ${cfg.light.primary} 12%, transparent);
  --accent-fg: color-mix(in srgb, ${cfg.light.primary} 86%, #000000);
  --background: ${cfg.light.background};
  --card: ${cfg.light.card};
  --foreground: ${cfg.light.foreground};
  --muted: color-mix(in srgb, ${cfg.light.background} 65%, ${cfg.light.border});
  --muted-fg: ${cfg.light.mutedFg};
  --border: ${cfg.light.border};
  --border-strong: color-mix(in srgb, ${cfg.light.border} 72%, ${cfg.light.foreground});
  --surface-2: ${cfg.light.surface2};
}
html[data-theme="dark"] {
  --primary: ${cfg.dark.primary};
  --primary-dark: color-mix(in srgb, ${cfg.dark.primary} 82%, #000000);
  --accent: color-mix(in srgb, ${cfg.dark.primary} 16%, transparent);
  --accent-fg: color-mix(in srgb, ${cfg.dark.primary} 42%, #ffffff);
  --background: ${cfg.dark.background};
  --card: ${cfg.dark.card};
  --foreground: ${cfg.dark.foreground};
  --muted: color-mix(in srgb, ${cfg.dark.card} 82%, ${cfg.dark.border});
  --muted-fg: ${cfg.dark.mutedFg};
  --border: ${cfg.dark.border};
  --border-strong: color-mix(in srgb, ${cfg.dark.border} 65%, ${cfg.dark.foreground});
  --surface-2: ${cfg.dark.surface2};
}
`.trim();
}
