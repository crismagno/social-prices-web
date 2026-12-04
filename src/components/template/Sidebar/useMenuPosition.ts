import { useEffect, useState } from "react";

import MenuPositionEnum from "../../../shared/common/enums/menu-position.enum";
import { localStorageMethodsInstance } from "../../../shared/common/local-storage/local-storage-methods";

export interface IUseMenuPosition {
  menuPosition: MenuPositionEnum.Position;
  changeMenuPosition: (menuPosition: MenuPositionEnum.Position) => void;
}

// Tells every mounted layout that the choice changed, so the menu moves
// without a reload.
const MENU_POSITION_EVENT: string = "menu-position-change";

// The layout remounts on every page navigation; keeping the last value at
// module level lets it start on the right side instead of jumping.
let cachedMenuPosition: MenuPositionEnum.Position | null = null;

/**
 * The side of the screen the main menu sits on. Kept in this browser only,
 * like the theme, so each person (an employee included) has their own.
 */
export const useMenuPosition = (): IUseMenuPosition => {
  const [menuPosition, setMenuPosition] = useState<MenuPositionEnum.Position>(
    cachedMenuPosition ?? MenuPositionEnum.DEFAULT_POSITION,
  );

  // localStorage is not available while rendering on the server, so the stored
  // choice can only be read after mounting.
  useEffect(() => {
    const storedMenuPosition: MenuPositionEnum.Position | null =
      localStorageMethodsInstance.localStorageSidebarMethods.getMenuPosition();

    if (storedMenuPosition) {
      cachedMenuPosition = storedMenuPosition;
      setMenuPosition(storedMenuPosition);
    }

    const handleChange = (): void =>
      setMenuPosition(cachedMenuPosition ?? MenuPositionEnum.DEFAULT_POSITION);

    window.addEventListener(MENU_POSITION_EVENT, handleChange);

    return () => window.removeEventListener(MENU_POSITION_EVENT, handleChange);
  }, []);

  const changeMenuPosition = (
    nextMenuPosition: MenuPositionEnum.Position,
  ): void => {
    cachedMenuPosition = nextMenuPosition;

    localStorageMethodsInstance.localStorageSidebarMethods.setMenuPosition(
      nextMenuPosition,
    );

    window.dispatchEvent(new Event(MENU_POSITION_EVENT));
  };

  return { menuPosition, changeMenuPosition };
};
