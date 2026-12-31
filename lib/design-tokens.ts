// lib/design-tokens.ts — Haedr Signature tokens (v1)
export const TOKEN_VERSION = "1.0.0" as const;

export const BRAND = {
  sky: "#00d2ff",
  skyDeep: "#0284c7",
  mint: "#00ff88",
  mintDeep: "#059669",
  void: "#09090b",
  paper: "#fafafa",
} as const;

export const SEMANTIC = {
  success: { dark: "#34d399", light: "#059669" },
  warning: { dark: "#fbbf24", light: "#d97706" },
  danger: { dark: "#fb7185", light: "#e11d48" },
  info: { dark: "#38bdf8", light: "#0284c7" },
} as const;

export const SURFACE_KEYS = ["surface-0", "surface-1", "surface-2"] as const;
export type SurfaceKey = (typeof SURFACE_KEYS)[number];

export const RADIUS = { sm: "0.5rem", md: "0.75rem", lg: "1rem", pill: "9999px" } as const;
export const MOTION = { fast: "150ms", base: "250ms", ease: "cubic-bezier(0.2,0,0,1)" } as const;

export function normalizeHex(hex: string | null | undefined, fallback: string = BRAND.sky): string {
  if (!hex) return fallback;
  const t = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(t)) return t;
  if (/^#[0-9a-fA-F]{3}$/.test(t)) return "#" + t.slice(1).split("").map((c) => c + c).join("");
  return fallback;
}

export function storeThemeVars(primary?: string | null, secondary?: string | null): Record<string, string> {
  return {
    "--store-primary-raw": normalizeHex(primary, BRAND.sky),
    "--store-secondary-raw": normalizeHex(secondary, BRAND.mint),
  };
}
