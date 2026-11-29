import { useEffect, useState } from "react";

import ThemeEnum from "../../../../../shared/common/enums/theme.enum";
import { localStorageMethodsInstance } from "../../../../../shared/common/local-storage/local-storage-methods";

export interface IAppContextTheme {
  theme: ThemeEnum.Theme;
  isDark: boolean;
  changeTheme: () => void;
}

export const useThemeDefaultValue: IAppContextTheme = {
  theme: ThemeEnum.Theme.LIGHT,
  isDark: false,
  changeTheme: () => {},
};

// The `dark` class lives on <html> (not on a layout div) so Tailwind `dark:`
// variants also reach antd portals — modals, drawers, dropdowns — which are
// mounted on <body>. The inline script in app/layout.tsx sets it before paint.
export const applyThemeToDocument = (theme: ThemeEnum.Theme): void => {
  const root: HTMLElement = document.documentElement;
  const isDark: boolean = theme === ThemeEnum.Theme.DARK;

  root.classList.toggle(ThemeEnum.Theme.DARK, isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
};

export const useTheme = (): IAppContextTheme => {
  const [theme, setTheme] = useState<ThemeEnum.Theme>(ThemeEnum.Theme.LIGHT);

  const changeTheme = () => {
    const selectedTheme: ThemeEnum.Theme =
      theme === ThemeEnum.Theme.LIGHT
        ? ThemeEnum.Theme.DARK
        : ThemeEnum.Theme.LIGHT;

    setTheme(selectedTheme);
    applyThemeToDocument(selectedTheme);

    localStorageMethodsInstance.localStorageThemeMethods.setTheme(
      selectedTheme
    );
  };

  useEffect(() => {
    const selectedTheme: ThemeEnum.Theme | null =
      localStorageMethodsInstance.localStorageThemeMethods.getTheme();

    if (selectedTheme) {
      setTheme(selectedTheme);
      applyThemeToDocument(selectedTheme);
    }
  }, []);

  return {
    theme,
    isDark: theme === ThemeEnum.Theme.DARK,
    changeTheme,
  };
};
