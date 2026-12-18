"use client";

import { Segmented } from "antd";

import { useMenuPosition } from "../../components/template/Sidebar/useMenuPosition";
import useLanguageData from "../../data/context/language/useLanguageData";
import MenuPositionEnum from "../../shared/common/enums/menu-position.enum";

/** Moves the main menu to another side of the screen, in this browser. */
export const MenuPositionSelector: React.FC = () => {
  const { t } = useLanguageData();
  const { menuPosition, changeMenuPosition } = useMenuPosition();

  return (
    <Segmented<MenuPositionEnum.Position>
      value={menuPosition}
      onChange={changeMenuPosition}
      options={Object.values(MenuPositionEnum.Position).map(
        (position: MenuPositionEnum.Position) => ({
          value: position,
          label: t(MenuPositionEnum.PositionLabels[position]),
        }),
      )}
    />
  );
};
