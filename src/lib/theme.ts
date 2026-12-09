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

export const DEFAULT_THEME_CONFIG: DualThemeConfig = {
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

const SAFE_HEX = /^#[0-9a-fA-F]{6}$/;
function safeColor(val: unknown, fallback: string): string {
  return typeof val === "string" && SAFE_HEX.test(val.trim()) ? val.trim() : fallback;
}

export function normalizeThemeConfig(raw?: string, fallbackPrimary?: string): DualThemeConfig {
  const base: DualThemeConfig = {
    light: {
      ...DEFAULT_THEME_CONFIG.light,
      primary: safeColor(fallbackPrimary, DEFAULT_THEME_CONFIG.light.primary),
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
  --background: ${cfg.light.background};
  --card: ${cfg.light.card};
  --foreground: ${cfg.light.foreground};
  --muted-fg: ${cfg.light.mutedFg};
  --border: ${cfg.light.border};
  --surface-2: ${cfg.light.surface2};
}
html[data-theme="dark"] {
  --primary: ${cfg.dark.primary};
  --background: ${cfg.dark.background};
  --card: ${cfg.dark.card};
  --foreground: ${cfg.dark.foreground};
  --muted-fg: ${cfg.dark.mutedFg};
  --border: ${cfg.dark.border};
  --surface-2: ${cfg.dark.surface2};
}
`.trim();
}
