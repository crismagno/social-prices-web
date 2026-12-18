"use client";

import { useState } from "react";

import { Badge, ConfigProvider, Menu, Modal, ThemeConfig, Tooltip } from "antd";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ShoppingCartOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";

import useAppData from "../../../data/context/app/useAppData";
import useAuthData from "../../../data/context/auth/useAuthData";
import useLanguageData from "../../../data/context/language/useLanguageData";
import EmployeesEnum from "../../../shared/business/employees/employees.enum";
import UsersEnum from "../../../shared/business/users/users.enum";
import MenuPositionEnum from "../../../shared/common/enums/menu-position.enum";
import ThemeEnum from "../../../shared/common/enums/theme.enum";
import Urls from "../../../shared/common/routes-app/routes-app";
import { getUserName } from "../../../shared/utils/strings/string";
import Avatar from "../../common/Avatar/Avatar";
import { FastSaleDrawer } from "../../common/FastSaleDrawer/FastSaleDrawer";
import { IconLogout } from "../../common/icons/icons";
import { Logo1 } from "../../common/Logo/Logo1";
import { AccountModeSwitch } from "../AccountModeSwitch/AccountModeSwitch";
import { useMenuPosition } from "./useMenuPosition";
import { useSidebarCollapsed } from "./useSidebarCollapsed";
import { useSidebarMenuItems } from "./useSidebarMenuItems";

interface Props {}

// Rounded "pill" rows with a soft highlight on the current page. The rows are
// kept short so the closed menu fits the screen without a scrollbar.
const MENU_THEME: ThemeConfig = {
  components: {
    Menu: {
      itemHeight: 36,
      itemMarginBlock: 2,
      itemMarginInline: 10,
      itemBorderRadius: 10,
      iconSize: 16,
      collapsedIconSize: 17,
      activeBarBorderWidth: 0,
      itemBg: "transparent",
      subMenuItemBg: "transparent",
      itemColor: "#475569",
      itemHoverColor: "#0f172a",
      itemHoverBg: "#f1f5f9",
      itemActiveBg: "#e2e8f0",
      itemSelectedBg: "#eff6ff",
      itemSelectedColor: "#2563eb",
      darkItemBg: "transparent",
      darkSubMenuItemBg: "transparent",
      darkItemColor: "#cbd5e1",
      darkItemHoverColor: "#ffffff",
      darkItemHoverBg: "rgba(255, 255, 255, 0.07)",
      darkItemSelectedBg: "rgba(59, 130, 246, 0.24)",
      darkItemSelectedColor: "#ffffff",
      // The menu as a bar (top or bottom): pills instead of an underline.
      activeBarHeight: 0,
      horizontalLineHeight: "36px",
      horizontalItemBorderRadius: 10,
      horizontalItemHoverBg: "#f1f5f9",
      horizontalItemSelectedBg: "#eff6ff",
      horizontalItemSelectedColor: "#2563eb",
    },
  },
};

// antd has no dark variant of the bar's hover and selected colours, so in
// dark mode they take the ones the side menu uses.
const DARK_MENU_THEME: ThemeConfig = {
  components: {
    Menu: {
      ...MENU_THEME.components?.Menu,
      horizontalItemHoverBg: "rgba(255, 255, 255, 0.07)",
      horizontalItemSelectedBg: "rgba(59, 130, 246, 0.24)",
      horizontalItemSelectedColor: "#ffffff",
    },
  },
};

const MENU_CLASS_NAME: string = `border-e-0 bg-transparent py-2
  [&_.ant-menu-item-selected]:font-semibold
  [&_.ant-menu-submenu-selected>.ant-menu-submenu-title]:font-semibold`;

// As a bar the items sit side by side and the ones that do not fit fold into
// antd's "..." entry.
// As a bar each entry stacks its icon above its text, like a tab bar. A small
// caret after the text marks the entries that open a list, which antd does
// not show on a horizontal menu.
const HORIZONTAL_MENU_CLASS_NAME: string = `border-b-0 bg-transparent
  [&>li]:mx-0.5 [&>li]:!px-2.5
  [&>.ant-menu-item]:!flex
  [&>.ant-menu-item]:flex-col
  [&>.ant-menu-item]:items-center
  [&>.ant-menu-item]:justify-center
  [&>.ant-menu-item]:gap-0.5
  [&>.ant-menu-item]:!h-[52px]
  [&>.ant-menu-submenu>.ant-menu-submenu-title]:!flex
  [&>.ant-menu-submenu>.ant-menu-submenu-title]:flex-col
  [&>.ant-menu-submenu>.ant-menu-submenu-title]:items-center
  [&>.ant-menu-submenu>.ant-menu-submenu-title]:justify-center
  [&>.ant-menu-submenu>.ant-menu-submenu-title]:gap-0.5
  [&>.ant-menu-submenu>.ant-menu-submenu-title]:!h-[52px]
  [&>li_.ant-menu-item-icon]:!text-[20px]
  [&>li_.ant-menu-item-icon]:!leading-none
  [&>li_.ant-menu-title-content]:!ms-0
  [&>li_.ant-menu-title-content]:text-xs
  [&>li_.ant-menu-title-content]:leading-4
  [&_.ant-menu-item-selected]:font-semibold
  [&_.ant-menu-submenu-selected>.ant-menu-submenu-title]:font-semibold
  [&>.ant-menu-submenu>.ant-menu-submenu-title>.ant-menu-title-content]:after:content-['▾']
  [&>.ant-menu-submenu>.ant-menu-submenu-title>.ant-menu-title-content]:after:ml-1
  [&>.ant-menu-submenu>.ant-menu-submenu-title>.ant-menu-title-content]:after:opacity-70`;

// Separates the groups of the bar.
const BAR_DIVIDER_CLASS_NAME: string = `shrink-0 w-px h-7 mx-1 bg-gray-200
  dark:bg-ink-700`;

// Where a tooltip opens so it never covers the menu itself.
const TOOLTIP_PLACEMENT: Record<
  MenuPositionEnum.Position,
  "right" | "left" | "bottom" | "top"
> = {
  [MenuPositionEnum.Position.LEFT]: "right",
  [MenuPositionEnum.Position.RIGHT]: "left",
  [MenuPositionEnum.Position.TOP]: "bottom",
  [MenuPositionEnum.Position.BOTTOM]: "top",
};

const ACTION_BUTTON_CLASS_NAME: string = `flex items-center justify-center
  gap-1.5 min-w-0 cursor-pointer text-white shadow-md
  transition-all duration-200 hover:scale-105`;

const ICON_BUTTON_CLASS_NAME: string = `flex items-center justify-center
  shrink-0 w-8 h-8 rounded-lg transition-colors`;

const Sidebar: React.FC<Props> = ({}) => {
  const { t } = useLanguageData();

  const { user, employee, isCustomer } = useAuthData();

  const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);

  const [showFastSale, setShowFastSale] = useState<boolean>(false);

  const {
    theme: { theme },
    notifications: {
      countNotificationNotSeen,
      isLoadingCountNotificationNotSeen,
    },
  } = useAppData();

  const router = useRouter();

  const pathname: string = usePathname() ?? "";

  const {
    isCollapsed: isSidebarCollapsed,
    isTransitionEnabled,
    toggleIsCollapsed,
  } = useSidebarCollapsed();

  const { menuPosition } = useMenuPosition();

  const isHorizontal: boolean = MenuPositionEnum.isHorizontal(menuPosition);

  // As a bar (top or bottom) everything but the menu itself is compact, the
  // same way the collapsed sidebar shows it.
  const isCollapsed: boolean = isHorizontal || isSidebarCollapsed;

  const isOnRight: boolean = menuPosition === MenuPositionEnum.Position.RIGHT;

  const compactTooltipPlacement = TOOLTIP_PLACEMENT[menuPosition];

  const { items, selectedKeys, openKeys, setOpenKeys } =
    useSidebarMenuItems(isCollapsed);

  if (!user) {
    return null;
  }

  const userName: string = getUserName(user);

  const isDark: boolean = theme === ThemeEnum.Theme.DARK;

  // An employee session shows its level next to the account name; seen as a
  // customer, it shows the customer tag instead.
  const employeeTagLabel: string = !employee
    ? ""
    : isCustomer
      ? t(UsersEnum.TypeLabels[UsersEnum.Type.CUSTOMER])
      : t(EmployeesEnum.LevelLabels[employee.level]);

  const avatarTitle: string = employee
    ? `${userName} · ${employeeTagLabel}`
    : userName;

  // Notifications are not a menu entry: a bell next to the account warns about
  // the unseen ones and opens the page.
  const hasUnseenNotifications: boolean =
    !isLoadingCountNotificationNotSeen && !!countNotificationNotSeen;

  const isOnNotifications: boolean =
    pathname === Urls.NOTIFICATIONS ||
    pathname.startsWith(`${Urls.NOTIFICATIONS}/`);

  const toggleLabel: string = isCollapsed
    ? t("navigation.expandMenu")
    : t("navigation.collapseMenu");

  return (
    <>
      <aside
        className={`shrink-0 sticky z-40 flex
          ${
            isHorizontal
              ? `w-full h-16 flex-row items-center gap-2 px-4
                ${
                  menuPosition === MenuPositionEnum.Position.TOP
                    ? "top-0 border-b shadow-sm"
                    : "bottom-0 border-t shadow-[0_-1px_3px_rgba(0,0,0,0.06)]"
                }`
              : `${isCollapsed ? "w-20" : "w-64"} top-0 h-screen
                overflow-hidden flex-col
                ${isOnRight ? "border-l" : "border-r"}
                ${isTransitionEnabled ? "transition-all duration-200" : ""}`
          }
          border-gray-200 dark:border-ink-800
          bg-white dark:bg-ink-850 dark:text-white`}
      >
        <div
          className={`shrink-0 flex items-center justify-center ${
            isHorizontal ? "px-1" : "px-2 pt-3 pb-1"
          }`}
        >
          <Link
            href={Urls.DASHBOARD}
            className="flex items-center justify-center shrink-0"
          >
            <Logo1
              size={isHorizontal ? 46 : isCollapsed ? 52 : 64}
              className="m-0"
            />
          </Link>
        </div>

        {isHorizontal && <span className={BAR_DIVIDER_CLASS_NAME} />}

        <div
          className={
            isHorizontal
              ? "flex-1 min-w-0"
              : `flex-1 min-h-0 overflow-y-auto overflow-x-hidden
                [scrollbar-width:thin]`
          }
        >
          {/* Shorter rows, so the closed menu fits the screen without a
              scrollbar. */}
          <ConfigProvider theme={isDark ? DARK_MENU_THEME : MENU_THEME}>
            <Menu
              mode={isHorizontal ? "horizontal" : "inline"}
              theme={isDark ? "dark" : "light"}
              inlineCollapsed={isHorizontal ? undefined : isCollapsed}
              items={items}
              selectedKeys={selectedKeys}
              // A bar opens and closes its lists on hover by itself.
              {...(isHorizontal
                ? {}
                : {
                    openKeys,
                    onOpenChange: (nextOpenKeys: string[]) =>
                      setOpenKeys(nextOpenKeys),
                  })}
              onClick={(event) => router.push(event.key)}
              className={
                isHorizontal ? HORIZONTAL_MENU_CLASS_NAME : MENU_CLASS_NAME
              }
            />
          </ConfigProvider>
        </div>

        <div
          className={`shrink-0 flex items-center gap-2 ${
            isHorizontal
              ? "flex-row"
              : "flex-col px-3 py-2 border-t border-gray-100 dark:border-ink-800"
          }`}
        >
          {!isCustomer && (
            <div
              className={
                isHorizontal
                  ? "flex flex-row items-center gap-2"
                  : isCollapsed
                    ? "flex flex-col items-center gap-2"
                    : "grid grid-cols-2 gap-2 w-full"
              }
            >
              <Tooltip title={t("sales.fastSale")}>
                <button
                  type="button"
                  onClick={() => setShowFastSale(true)}
                  aria-label={t("sales.fastSale")}
                  className={`${ACTION_BUTTON_CLASS_NAME}
                    bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500
                    shadow-amber-500/40
                    ${
                      isHorizontal
                        ? "h-9 min-w-9 rounded-full xl:rounded-lg xl:px-3"
                        : isCollapsed
                          ? "w-9 h-9 rounded-full"
                          : "h-9 rounded-lg px-2"
                    }`}
                >
                  <ThunderboltOutlined className="text-base" />

                  {(isHorizontal || !isCollapsed) && (
                    <span
                      className={`text-xs truncate ${
                        isHorizontal ? "hidden xl:inline" : ""
                      }`}
                    >
                      {t("sales.fastSale")}
                    </span>
                  )}
                </button>
              </Tooltip>

              <Tooltip title={t("sales.createSaleBtnCamelCase")}>
                <Link
                  href={Urls.SALES_CREATE}
                  aria-label={t("sales.createSaleBtnCamelCase")}
                  className={`${ACTION_BUTTON_CLASS_NAME}
                    bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600
                    hover:from-blue-300 hover:via-blue-400 hover:to-blue-500
                    hover:text-white shadow-blue-500/40
                    ${
                      isHorizontal
                        ? "h-9 min-w-9 rounded-full xl:rounded-lg xl:px-3"
                        : isCollapsed
                          ? "w-9 h-9 rounded-full"
                          : "h-9 rounded-lg px-2"
                    }`}
                >
                  <ShoppingCartOutlined className="text-base" />

                  {(isHorizontal || !isCollapsed) && (
                    <span
                      className={`text-xs truncate ${
                        isHorizontal ? "hidden xl:inline" : ""
                      }`}
                    >
                      {t("sales.createSaleBtnCamelCase")}
                    </span>
                  )}
                </Link>
              </Tooltip>
            </div>
          )}

          <AccountModeSwitch isCollapsed={isCollapsed} />
        </div>

        {isHorizontal && <span className={BAR_DIVIDER_CLASS_NAME} />}

        <div
          className={`shrink-0 flex items-center gap-1 ${
            isHorizontal
              ? "flex-row"
              : `border-t border-gray-100 dark:border-ink-800 ${
                  isCollapsed ? "flex-col py-2" : "justify-between px-3 py-2"
                }`
          }`}
        >
          <Tooltip
            placement={isCollapsed ? compactTooltipPlacement : "top"}
            title={avatarTitle}
          >
            <Link
              href={Urls.PROFILE}
              aria-label={avatarTitle}
              className="flex items-center justify-center shrink-0 rounded-lg
                p-1 transition-colors hover:bg-gray-100 dark:hover:bg-ink-800"
            >
              <Avatar src={user.avatar} alt={userName} width={32} />
            </Link>
          </Tooltip>

          <Tooltip
            placement={isCollapsed ? compactTooltipPlacement : "top"}
            title={t("navigation.notifications")}
          >
            <Link
              href={Urls.NOTIFICATIONS}
              aria-label={t("navigation.notifications")}
              aria-current={isOnNotifications ? "page" : undefined}
              className={`${ICON_BUTTON_CLASS_NAME} ${
                isOnNotifications
                  ? "bg-blue-50 text-blue-600 dark:bg-blue-500/25 dark:text-white"
                  : `text-slate-500 hover:bg-gray-100 hover:text-blue-500
                    dark:text-ink-300 dark:hover:bg-ink-700
                    dark:hover:text-white`
              }`}
            >
              <Badge
                count={hasUnseenNotifications ? countNotificationNotSeen : 0}
                size="small"
                overflowCount={99}
                offset={[2, -2]}
              >
                <BellOutlined
                  className={`text-base ${
                    hasUnseenNotifications
                      ? "animate-pulse text-yellow-500"
                      : "text-inherit"
                  }`}
                />
              </Badge>
            </Link>
          </Tooltip>

          <Tooltip
            placement={isCollapsed ? compactTooltipPlacement : "top"}
            title={t("navigation.logout")}
          >
            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              aria-label={t("navigation.logout")}
              className={`${ICON_BUTTON_CLASS_NAME}
                text-red-600 hover:bg-red-400 hover:text-white
                dark:text-red-300 dark:hover:bg-ink-700`}
            >
              {IconLogout}
            </button>
          </Tooltip>

          {/* A bar has nothing to collapse. */}
          {!isHorizontal && (
            <Tooltip
              placement={isCollapsed ? compactTooltipPlacement : "top"}
              title={toggleLabel}
            >
              <button
                type="button"
                onClick={toggleIsCollapsed}
                aria-label={toggleLabel}
                aria-expanded={!isCollapsed}
                className={`${ICON_BUTTON_CLASS_NAME}
                text-slate-500 hover:bg-gray-100 hover:text-blue-500
                dark:text-ink-300 dark:hover:bg-ink-700
                dark:hover:text-white`}
              >
                {/* On the right the arrows point the other way. */}
                {isCollapsed !== isOnRight ? (
                  <MenuUnfoldOutlined />
                ) : (
                  <MenuFoldOutlined />
                )}
              </button>
            </Tooltip>
          )}
        </div>
      </aside>

      {/* Mounted only for the company side: it loads the stores, which a
          customer account cannot read. */}
      {!isCustomer && (
        <FastSaleDrawer
          open={showFastSale}
          onClose={() => setShowFastSale(false)}
        />
      )}

      <Modal
        open={showLogoutModal}
        title={t("navigation.logout")}
        destroyOnHidden
        onCancel={() => setShowLogoutModal(false)}
        onOk={() => router.push(Urls.LOGOUT)}
        okText={t("common.yes")}
        cancelText={t("common.no")}
      >
        <div className="flex justify-center absolute right-0 w-full -top-16">
          <Avatar
            src={user?.avatar}
            width={120}
            className="shadow-lg border-none z-10"
          />
        </div>
        {t("auth.logoutConfirm")}
      </Modal>
    </>
  );
};

export default Sidebar;
