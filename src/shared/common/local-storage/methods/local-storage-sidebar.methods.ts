import MenuPositionEnum from "../../enums/menu-position.enum";
import LocalStorageEnum from "../local-storage.enum";

export default class LocalStorageSidebarMethods {
  public getIsCollapsed = (): boolean | null => {
    const isCollapsed: string | null = localStorage.getItem(
      LocalStorageEnum.keys.SIDEBAR_COLLAPSED
    );

    if (isCollapsed === null) {
      return null;
    }

    return isCollapsed === "true";
  };

  public setIsCollapsed = (isCollapsed: boolean): void => {
    localStorage.setItem(
      LocalStorageEnum.keys.SIDEBAR_COLLAPSED,
      String(isCollapsed)
    );
  };

  public getMenuPosition = (): MenuPositionEnum.Position | null => {
    const menuPosition: string | null = localStorage.getItem(
      LocalStorageEnum.keys.MENU_POSITION
    );

    return Object.values(MenuPositionEnum.Position).includes(
      menuPosition as MenuPositionEnum.Position
    )
      ? (menuPosition as MenuPositionEnum.Position)
      : null;
  };

  public setMenuPosition = (menuPosition: MenuPositionEnum.Position): void => {
    localStorage.setItem(LocalStorageEnum.keys.MENU_POSITION, menuPosition);
  };
}
