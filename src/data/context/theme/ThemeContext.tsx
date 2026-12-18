"use client";

import { createContext } from "react";

import { ConfigProvider } from "antd";

import { getAntdThemeConfig } from "../../../lib-antd/theme";
import {
  IAppContextTheme,
  useTheme,
  useThemeDefaultValue,
} from "../app/hooks/theme/useTheme";

// Theme state sits above antd's ConfigProvider (and so above AppContext),
// because the antd algorithm itself depends on it.
const ThemeContext = createContext<IAppContextTheme>(useThemeDefaultValue);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeData: IAppContextTheme = useTheme();

  return (
    <ThemeContext.Provider value={themeData}>
      <ConfigProvider theme={getAntdThemeConfig(themeData.isDark)}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}

export default ThemeContext;
