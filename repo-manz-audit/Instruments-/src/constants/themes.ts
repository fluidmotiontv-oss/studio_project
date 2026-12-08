import { SuiteTheme, ThemeConfig } from '../types';

export const SUITE_THEMES: Record<SuiteTheme, ThemeConfig> = {
  'cyber-neon': {
    id: 'cyber-neon',
    name: 'Cyber-Neon',
    badge: 'NEO-TOKYO',
    tagline: 'Electric cyan, toxic emerald, and radiant magenta synthwave.',
    colors: {
      primary: '#06b6d4', // Cyan 500
      secondary: '#10b981', // Emerald 500
      accent: '#ec4899', // Pink 500
      background: '#030712', // Slate 950
      surface: '#0b1120', // Darker slate
      cardBg: 'rgba(11, 17, 32, 0.85)',
      border: 'rgba(6, 182, 212, 0.35)',
      glow: 'rgba(6, 182, 212, 0.45)',
      textPrimary: '#f8fafc',
      textMuted: '#94a3b8',
      badgeBg: 'rgba(6, 182, 212, 0.15)',
      badgeBorder: 'rgba(6, 182, 212, 0.4)',
      badgeText: '#38bdf8',
    },
  },
  'deep-space-void': {
    id: 'deep-space-void',
    name: 'Deep Space Void',
    badge: 'DARK MATTER',
    tagline: 'Deep ultraviolet singularity, psychic amethyst, and stellar ice blue.',
    colors: {
      primary: '#a855f7', // Purple 500
      secondary: '#6366f1', // Indigo 500
      accent: '#38bdf8', // Sky 400
      background: '#05020c', // Dark cosmic void
      surface: '#0f081d', // Dark purple surface
      cardBg: 'rgba(15, 8, 29, 0.85)',
      border: 'rgba(168, 85, 247, 0.35)',
      glow: 'rgba(168, 85, 247, 0.45)',
      textPrimary: '#faf5ff',
      textMuted: '#a8a29e',
      badgeBg: 'rgba(168, 85, 247, 0.15)',
      badgeBorder: 'rgba(168, 85, 247, 0.4)',
      badgeText: '#c084fc',
    },
  },
  'golden-solfeggio': {
    id: 'golden-solfeggio',
    name: 'Golden Solfeggio',
    badge: 'SOLAR 432Hz',
    tagline: 'Radiant solar gold, sacred harmonic amber, and copper flame.',
    colors: {
      primary: '#f59e0b', // Amber 500
      secondary: '#eab308', // Yellow 500
      accent: '#f97316', // Orange 500
      background: '#0c0802', // Deep golden obsidian
      surface: '#1c1305', // Warm deep amber surface
      cardBg: 'rgba(28, 19, 5, 0.85)',
      border: 'rgba(245, 158, 11, 0.35)',
      glow: 'rgba(245, 158, 11, 0.45)',
      textPrimary: '#fffbeb',
      textMuted: '#d6d3d1',
      badgeBg: 'rgba(245, 158, 11, 0.15)',
      badgeBorder: 'rgba(245, 158, 11, 0.4)',
      badgeText: '#fcd34d',
    },
  },
};

/**
 * Apply the selected theme's color palette directly to document root CSS variables
 */
export function applyThemeToCssVariables(themeId: SuiteTheme) {
  const theme = SUITE_THEMES[themeId] || SUITE_THEMES['cyber-neon'];
  const root = document.documentElement;

  // Set data-theme attribute
  root.setAttribute('data-theme', theme.id);

  // Set CSS variables
  root.style.setProperty('--theme-primary', theme.colors.primary);
  root.style.setProperty('--theme-secondary', theme.colors.secondary);
  root.style.setProperty('--theme-accent', theme.colors.accent);
  root.style.setProperty('--theme-bg', theme.colors.background);
  root.style.setProperty('--theme-surface', theme.colors.surface);
  root.style.setProperty('--theme-card-bg', theme.colors.cardBg);
  root.style.setProperty('--theme-border', theme.colors.border);
  root.style.setProperty('--theme-glow', theme.colors.glow);
  root.style.setProperty('--theme-text-primary', theme.colors.textPrimary);
  root.style.setProperty('--theme-text-muted', theme.colors.textMuted);
  root.style.setProperty('--theme-badge-bg', theme.colors.badgeBg);
  root.style.setProperty('--theme-badge-border', theme.colors.badgeBorder);
  root.style.setProperty('--theme-badge-text', theme.colors.badgeText);

  // Save to localStorage
  try {
    localStorage.setItem('dragon9_theme', themeId);
  } catch (e) {}
}
