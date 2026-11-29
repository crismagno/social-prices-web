import { theme, type ThemeConfig } from "antd";

const PRIMARY_COLOR: string = "#1677ff";

// Matches Tailwind's slate-900, the panel background in dark mode, so antd
// surfaces (cards, tables, modals) are derived from the same base.
const DARK_BG_BASE: string = "#0f172a";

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
    colorBgBase: DARK_BG_BASE,
  },
};

export const getAntdThemeConfig = (isDark: boolean): ThemeConfig =>
  isDark ? antdDarkThemeConfig : antdThemeConfig;
