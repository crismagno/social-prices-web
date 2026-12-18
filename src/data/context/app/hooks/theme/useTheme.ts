import { useEffect, useState } from "react";

import { usePathname } from "next/navigation";

import ThemeEnum from "../../../../../shared/common/enums/theme.enum";
import { localStorageMethodsInstance } from "../../../../../shared/common/local-storage/local-storage-methods";
import { isLightOnlyPath } from "../../../../../shared/common/theme/light-only-paths";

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
  const pathname: string | null = usePathname();
  const [theme, setTheme] = useState<ThemeEnum.Theme>(ThemeEnum.Theme.LIGHT);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // The saved choice is kept as is; light-only screens just don't show it.
  const appliedTheme: ThemeEnum.Theme = isLightOnlyPath(pathname)
    ? ThemeEnum.Theme.LIGHT
    : theme;

  const changeTheme = () => {
    const selectedTheme: ThemeEnum.Theme =
      theme === ThemeEnum.Theme.LIGHT
        ? ThemeEnum.Theme.DARK
        : ThemeEnum.Theme.LIGHT;

    setTheme(selectedTheme);

    localStorageMethodsInstance.localStorageThemeMethods.setTheme(
      selectedTheme
    );
  };

  useEffect(() => {
    const selectedTheme: ThemeEnum.Theme | null =
      localStorageMethodsInstance.localStorageThemeMethods.getTheme();

    if (selectedTheme) {
      setTheme(selectedTheme);
    }

    setIsLoaded(true);
  }, []);

  // Waits for the saved theme, so the class set by the inline script isn't
  // dropped for a frame. Also re-runs when navigating to/from a light-only
  // screen (e.g. panel -> logout).
  useEffect(() => {
    if (isLoaded) {
      applyThemeToDocument(appliedTheme);
    }
  }, [appliedTheme, isLoaded]);

  return {
    theme: appliedTheme,
    isDark: appliedTheme === ThemeEnum.Theme.DARK,
    changeTheme,
  };
};
