export const PLATFORM_META = {
  youtube: { label: "YouTube", color: "#ff0000" },
  instagram: { label: "Instagram", color: "#c13584" },
  facebook: { label: "Facebook", color: "#1877f2" },
  tiktok: { label: "TikTok", color: "#111111" },
  linkedin: { label: "LinkedIn", color: "#0a66c2" },
  x: { label: "X", color: "#111111" },
} as const;

export type Platform = keyof typeof PLATFORM_META;
