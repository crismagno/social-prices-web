"use client";

import { createContext, useContext } from "react";

import {
  IAppContextApps,
  useApps,
  useAppsDefaultValue,
} from "./hooks/apps/useApps";
import {
  IAppContextNotifications,
  useCountNotSeenNotificationsByUser,
  useCountNotSeenNotificationsByUserDefaultValue,
} from "./hooks/notifications/useCountNotSeenNotificationsByUser";
import ThemeContext from "../theme/ThemeContext";
import {
  IAppContextTheme,
  useThemeDefaultValue,
} from "./hooks/theme/useTheme";

interface IAppContext {
  theme: IAppContextTheme;
  notifications: IAppContextNotifications;
  apps: IAppContextApps;
}

const AppContext = createContext<IAppContext>({
  theme: useThemeDefaultValue,
  notifications: useCountNotSeenNotificationsByUserDefaultValue,
  apps: useAppsDefaultValue,
});

export function AppProvider({ children }: any) {
  return (
    <AppContext.Provider
      value={{
        theme: useContext(ThemeContext),
        notifications: useCountNotSeenNotificationsByUser(),
        apps: useApps(),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export default AppContext;
