"use client";

import { ReactElement } from "react";

import CustomerRouteGuard from "../../auth/CustomerRouteGuard/CustomerRouteGuard";
import ForceAuth from "../../auth/ForceAuth/ForceAuth";
import Content from "../Content/Content";
import Header from "../Header/Header";
import MenuPositionEnum from "../../../shared/common/enums/menu-position.enum";
import Sidebar from "../Sidebar/Sidebar";
import { useMenuPosition } from "../Sidebar/useMenuPosition";

interface Props {
  title: string | ReactElement;
  subtitle?: string;
  children?: any;
  hasBackButton?: boolean;
}

// The menu is always the first child; the direction puts it on its side.
const LAYOUT_DIRECTION_CLASS_NAME: Record<MenuPositionEnum.Position, string> = {
  [MenuPositionEnum.Position.LEFT]: "flex-row",
  [MenuPositionEnum.Position.RIGHT]: "flex-row-reverse",
  [MenuPositionEnum.Position.TOP]: "flex-col",
  [MenuPositionEnum.Position.BOTTOM]: "flex-col-reverse",
};

const Layout: React.FC<Props> = ({
  subtitle,
  title,
  children,
  hasBackButton,
}) => {
  const { menuPosition } = useMenuPosition();

  return (
    <ForceAuth>
      <div
        className={`relative flex min-h-screen ${LAYOUT_DIRECTION_CLASS_NAME[menuPosition]}`}
      >
        <Sidebar />

        <main className="p-7 bg-gray-100 dark:bg-ink-925 flex-grow min-w-0 overflow-x-auto">
          <Header
            subtitle={subtitle}
            title={title}
            hasBackButton={hasBackButton}
          />
          <Content>
            <CustomerRouteGuard>{children}</CustomerRouteGuard>
          </Content>
        </main>
      </div>
    </ForceAuth>
  );
};

export default Layout;
