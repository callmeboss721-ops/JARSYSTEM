/* GENERATED FROM tokens.json -- DO NOT EDIT. Run scripts/build-tokens.mjs. */
// Portable design tokens (colors as hex). Web consumes the theme via
// src/index.css; mobile (Expo) and any other platform import this object so the
// whole product shares one source of truth.
export const tokens = {
  "color": {
    "light": {
      "background": "#F9F6E7",
      "foreground": "#050505",
      "border": "#D4AF37",
      "card": "#fffefa",
      "cardForeground": "#050505",
      "popover": "#fffefa",
      "popoverForeground": "#050505",
      "primary": "#00FF9D",
      "primaryForeground": "#050505",
      "secondary": "#D4AF37",
      "secondaryForeground": "#050505",
      "muted": "#ecece5",
      "mutedForeground": "#45453C",
      "accent": "#E5C04A",
      "accentForeground": "#050505",
      "destructive": "#a7372c",
      "destructiveForeground": "#ffffff",
      "input": "#D4AF37",
      "ring": "#00FF9D",
      "chart1": "#D4AF37",
      "chart2": "#00FF9D",
      "chart3": "#E5C04A",
      "chart4": "#656f63",
      "chart5": "#c76a3f",
      "sidebar": "#ecece5",
      "sidebarForeground": "#050505",
      "sidebarBorder": "#D4AF37",
      "sidebarPrimary": "#00FF9D",
      "sidebarPrimaryForeground": "#050505",
      "sidebarAccent": "#E5C04A",
      "sidebarAccentForeground": "#050505",
      "sidebarRing": "#00FF9D"
    },
    "dark": {
      "background": "#0A0B0D",
      "foreground": "#F3EFE6",
      "border": "#24272E",
      "card": "#131518",
      "cardForeground": "#F3EFE6",
      "popover": "#1B1E23",
      "popoverForeground": "#F3EFE6",
      "primary": "#10B981",
      "primaryForeground": "#0A0B0D",
      "secondary": "#D4AF37",
      "secondaryForeground": "#0A0B0D",
      "muted": "#1B1E23",
      "mutedForeground": "#B5B2A8",
      "accent": "#E6C766",
      "accentForeground": "#0A0B0D",
      "destructive": "#78372e",
      "destructiveForeground": "#fff4e9",
      "input": "#2E323B",
      "ring": "#10B981",
      "chart1": "#D4AF37",
      "chart2": "#10B981",
      "chart3": "#E6C766",
      "chart4": "#c4cad6",
      "chart5": "#ff7a6b",
      "sidebar": "#131518",
      "sidebarForeground": "#F3EFE6",
      "sidebarBorder": "#24272E",
      "sidebarPrimary": "#10B981",
      "sidebarPrimaryForeground": "#0A0B0D",
      "sidebarAccent": "#D4AF37",
      "sidebarAccentForeground": "#0A0B0D",
      "sidebarRing": "#10B981"
    },
    "brandId2026": {
      "background": "#0A0B0D",
      "surface": "#131518",
      "surfaceRaised": "#1B1E23",
      "border": "#262930",
      "borderStrong": "#353A44",
      "neon": "#10B981",
      "jaguarGreen": "#00A651",
      "gold": "#D4AF37",
      "goldSoft": "#B5B2A8",
      "danger": "#F0564A",
      "text": "#F3EFE6",
      "muted": "#9CA3AF",
      "qrQuietZone": "#FFFFFF"
    }
  },
  "fontFamily": {
    "sans": [
      "IBM Plex Sans Thai",
      "Bai Jamjuree",
      "sans-serif"
    ],
    "serif": [
      "Georgia",
      "serif"
    ],
    "mono": [
      "JetBrains Mono",
      "monospace"
    ]
  },
  "radius": "1rem",
  "spacing": "0.25rem"
} as const;

export type Tokens = typeof tokens;
export default tokens;
