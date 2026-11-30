import { theme, type ThemeConfig } from "antd";

const PRIMARY_COLOR: string = "#1677ff";

// Dark palette — blue-gray. Kept in sync with the `ink` scale in
// tailwind.config.js (page = ink-925, surface = ink-850).
export const DARK_COLORS = {
  page: "#131a28",
  surface: "#1c2434",
  elevated: "#232c3e",
  border: "#2f394d",
  borderSecondary: "#252e40",
  text: "rgba(255, 255, 255, 0.88)",
} as const;

export const antdThemeConfig: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: PRIMARY_COLOR,
  },
};

export const antdDarkThemeConfig: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: PRIMARY_COLOR,
    colorBgLayout: DARK_COLORS.page,
    colorBgContainer: DARK_COLORS.surface,
    colorBgElevated: DARK_COLORS.elevated,
    colorBorder: DARK_COLORS.border,
    colorBorderSecondary: DARK_COLORS.borderSecondary,
    colorText: DARK_COLORS.text,
  },
};

export const getAntdThemeConfig = (isDark: boolean): ThemeConfig =>
  isDark ? antdDarkThemeConfig : antdThemeConfig;
