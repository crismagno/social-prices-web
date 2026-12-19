import { Dispatch, SetStateAction, useEffect, useState } from "react";

import { Badge } from "antd";
import { usePathname } from "next/navigation";

import {
  ApiOutlined,
  AppstoreOutlined,
  BankOutlined,
  BlockOutlined,
  CalendarOutlined,
  CarOutlined,
  CustomerServiceOutlined,
  DollarOutlined,
  GiftOutlined,
  HomeOutlined,
  InboxOutlined,
  MessageOutlined,
  PercentageOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  TagOutlined,
  TeamOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";

import useAppData from "../../../data/context/app/useAppData";
import useAuthData from "../../../data/context/auth/useAuthData";
import {
  isFeatureDisabled,
  useFeaturesUsage,
} from "../../common/FeatureUsageBadge/useFeaturesUsage";
import { useStoreChatUnread } from "./useStoreChatUnread";
import { useTodayPendingNotes } from "./useTodayPendingNotes";
import useLanguageData from "../../../data/context/language/useLanguageData";
import EmployeesEnum from "../../../shared/business/employees/employees.enum";
import UsersEnum from "../../../shared/business/users/users.enum";
import Urls from "../../../shared/common/routes-app/routes-app";
import AppsEnum from "../../../shared/business/apps/apps.enum";
import { IAppCatalogItem } from "../../../shared/business/apps/apps.types";
import { unreadShownInApps } from "../../../shared/business/apps/apps-unread";
import { APP_URLS } from "../../../shared/common/routes-app/apps-urls";
import AppIcon from "../../common/AppIcon/AppIcon";
import { getItem, MenuItem } from "../../utils/navigation/navigation.util";

// Every page under Apps, taken from APP_URLS so a new app (like the site) is
// selected in the menu without being listed here by hand.
const APPS_ROUTE_URLS: string[] = [
  Urls.APPS,
  ...(Object.values(APP_URLS) as string[]),
];

export namespace SidebarMenuKeys {
  export const STORES = "stores";
  export const GENERAL = "general";
  export const APPS = "apps";
  export const CHATS = "chats";
}

export interface IUseSidebarMenuItems {
  items: MenuItem[];
  selectedKeys: string[];
  openKeys: string[];
  setOpenKeys: Dispatch<SetStateAction<string[]>>;
}

// Keys of the submenus that hold each route, so the submenu holding the
// current page can start open.
const submenuKeyByUrl = (url: string): string | null => {
  const submenus: Record<string, string[]> = {
    [SidebarMenuKeys.STORES]: [
      Urls.STORES,
      Urls.CUSTOMERS,
      Urls.PRODUCTS,
      Urls.PRODUCT_ITEMS,
    ],
    [SidebarMenuKeys.GENERAL]: [
      Urls.TAGS,
      Urls.CATEGORIES,
      Urls.DISCOUNTS,
      Urls.PROMO_CODES,
      Urls.SHIPPING_RULES,
      Urls.TAX_RULES,
      Urls.EMPLOYEES,
    ],
    [SidebarMenuKeys.CHATS]: [Urls.CHATS, Urls.QUICK_MESSAGES],
    [SidebarMenuKeys.APPS]: APPS_ROUTE_URLS,
  };

  const entry = Object.entries(submenus).find(([, urls]) => urls.includes(url));

  return entry ? entry[0] : null;
};

export const useSidebarMenuItems = (
  isCollapsed: boolean,
): IUseSidebarMenuItems => {
  const { t } = useLanguageData();

  const { employee, isCustomer, isLogged, user } = useAuthData();

  // Says whether a manager switched quick messages off for this account.
  // Only the company menu reads the usage (quick messages); a customer account
  // has no access to it.
  const { usage } = useFeaturesUsage(isLogged && !!user && !isCustomer);

  const {
    apps: { catalog },
  } = useAppData();

  const pathname: string = usePathname() ?? "";

  const generalChildren: MenuItem[] = [
    getItem(t("navigation.tags"), Urls.TAGS, <TagOutlined />),
    getItem(t("navigation.categories"), Urls.CATEGORIES, <BlockOutlined />),
    getItem(t("navigation.discounts"), Urls.DISCOUNTS, <PercentageOutlined />),
    getItem(t("navigation.promoCodes"), Urls.PROMO_CODES, <GiftOutlined />),
    getItem(
      t("navigation.shippingRules"),
      Urls.SHIPPING_RULES,
      <CarOutlined />,
    ),
    getItem(t("navigation.taxRules"), Urls.TAX_RULES, <BankOutlined />),
  ];

  if (employee?.level !== EmployeesEnum.Level.EMPLOYEE) {
    generalChildren.push(
      getItem(t("navigation.employees"), Urls.EMPLOYEES, <TeamOutlined />),
    );
  }

  // Finances are hidden for the lowest employee level (the API refuses it too).
  const transactionsItems: MenuItem[] =
    employee?.level !== EmployeesEnum.Level.EMPLOYEE
      ? [
          getItem(
            t("navigation.transactions"),
            Urls.TRANSACTIONS,
            <DollarOutlined />,
          ),
        ]
      : [];

  // An app that is connected, has a page of its own, and has the manager's okay.
  const connectedApps: IAppCatalogItem[] = catalog.filter(
    (app: IAppCatalogItem) =>
      app.enabled && app.integrated && app.connected && !!APP_URLS[app.id],
  );

  // The central chat reads the apps that carry conversations, so it shows once
  // one of them is connected, with their unread messages.
  const chatApps: IAppCatalogItem[] = connectedApps.filter(
    (app: IAppCatalogItem) =>
      app.id === AppsEnum.App.TELEGRAM ||
      app.id === AppsEnum.App.FACEBOOK ||
      app.id === AppsEnum.App.INSTAGRAM ||
      app.id === AppsEnum.App.WHATSAPP ||
      // The site's chat: its visitors' messages arrive in the same inbox.
      app.id === AppsEnum.App.SITE,
  );

  // The store chat is the platform's own channel: it needs no app, so Chats is
  // in every company's menu, and its unread adds to the apps'.
  // Asked only once the account is known, and by what the account is: a
  // customer account must never ask for the store's count (the API refuses it).
  const unreadInStoreChat: number = useStoreChatUnread(
    !isLogged || !user
      ? null
      : isCustomer || user.type === UsersEnum.Type.CUSTOMER
        ? "customer"
        : "owner",
  );

  const unreadInChats: number =
    chatApps.reduce(
      (sum: number, app: IAppCatalogItem) => sum + app.unreadCount,
      0,
    ) + (isCustomer ? 0 : unreadInStoreChat);

  const chatsIcon: React.ReactNode =
    unreadInChats > 0 && isCollapsed ? (
      <Badge dot offset={[-3, 3]}>
        <MessageOutlined />
      </Badge>
    ) : (
      <MessageOutlined />
    );

  // The reminder of the day: today's notes still pending. A customer account
  // has no notes.
  const todayPendingNotes: number = useTodayPendingNotes(
    isLogged && !!user && !isCustomer && user.type !== UsersEnum.Type.CUSTOMER,
  );

  // Collapsed there is no label, so a dot is kept on the icon.
  const notesIcon: React.ReactNode =
    todayPendingNotes > 0 && isCollapsed ? (
      <Badge dot offset={[-3, 3]}>
        <CalendarOutlined />
      </Badge>
    ) : (
      <CalendarOutlined />
    );

  const unreadInApps: number = connectedApps.reduce(
    (sum: number, app: IAppCatalogItem) => sum + unreadShownInApps(app),
    0,
  );

  // A label with the count of unread messages at its right end.
  // `hasArrow`: a submenu has its arrow at the right end, so the count keeps clear of it.
  const labelWithCount = (
    label: string,
    count: number,
    hasArrow: boolean = false,
  ): React.ReactNode =>
    count > 0 ? (
      <span className="flex items-center justify-between w-full">
        <span>{label}</span>

        <Badge
          count={count}
          size="small"
          overflowCount={99}
          style={hasArrow ? { marginRight: 22 } : undefined}
        />
      </span>
    ) : (
      label
    );

  // Ready answers for the chat: managed by the owner, ADMIN and MASTER (the API
  // refuses the rest too).
  const canManageQuickMessages: boolean =
    employee?.level !== EmployeesEnum.Level.EMPLOYEE &&
    !isFeatureDisabled(usage, "quick-messages");

  // With quick messages, Chats is a submenu holding the conversations and the
  // ready answers; without them, a plain item straight to the conversations.
  const chatsItems: MenuItem[] = canManageQuickMessages
    ? [
        getItem(
          labelWithCount(t("navigation.chats"), unreadInChats, true),
          SidebarMenuKeys.CHATS,
          chatsIcon,
          [
            getItem(
              labelWithCount(t("navigation.conversations"), unreadInChats),
              Urls.CHATS,
              <MessageOutlined />,
            ),
            getItem(
              t("navigation.quickMessages"),
              Urls.QUICK_MESSAGES,
              <ThunderboltOutlined />,
            ),
          ],
        ),
      ]
    : [
        getItem(
          labelWithCount(t("navigation.chats"), unreadInChats),
          Urls.CHATS,
          chatsIcon,
        ),
      ];

  // Collapsed there is no label, so a dot is kept on the icon.
  const appsIcon: React.ReactNode =
    unreadInApps > 0 && isCollapsed ? (
      <Badge dot offset={[-3, 3]}>
        <ApiOutlined />
      </Badge>
    ) : (
      <ApiOutlined />
    );

  // Apps is always in the menu: the page lists every app, and only the ones the
  // manager enabled can be used. Once an app is connected it becomes a submenu:
  // the list of apps, then one entry per connected app, each with its unread
  // messages.
  const appsItems: MenuItem[] =
    connectedApps.length === 0
      ? [getItem(t("navigation.apps"), Urls.APPS, <ApiOutlined />)]
      : [
          getItem(
            labelWithCount(t("navigation.apps"), unreadInApps, true),
            SidebarMenuKeys.APPS,
            appsIcon,
            [
              getItem(t("navigation.allApps"), Urls.APPS, <AppstoreOutlined />),
              // Collapsed, an item with a badge inside loses its name in the flyout
              // (antd does not paint it), so there the count is part of the text.
              ...connectedApps.map((app: IAppCatalogItem) =>
                getItem(
                  isCollapsed
                    ? unreadShownInApps(app) > 0
                      ? `${t(`apps.names.${app.id}`)} (${unreadShownInApps(app)})`
                      : t(`apps.names.${app.id}`)
                    : labelWithCount(
                        t(`apps.names.${app.id}`),
                        unreadShownInApps(app),
                      ),
                  APP_URLS[app.id],
                  <AppIcon app={app.id as AppsEnum.App} />,
                ),
              ),
            ],
          ),
        ];

  const items: MenuItem[] = [
    getItem(t("navigation.home"), Urls.DASHBOARD, <HomeOutlined />),
    ...chatsItems,
    ...appsItems,
    getItem(t("navigation.stores"), SidebarMenuKeys.STORES, <ShopOutlined />, [
      getItem(t("navigation.stores"), Urls.STORES, <ShopOutlined />),
      getItem(t("navigation.customers"), Urls.CUSTOMERS, <TeamOutlined />),
      getItem(t("navigation.products"), Urls.PRODUCTS, <AppstoreOutlined />),
      getItem(
        t("navigation.productItems"),
        Urls.PRODUCT_ITEMS,
        <InboxOutlined />,
      ),
    ]),
    getItem(t("navigation.sales"), Urls.SALES, <ShoppingCartOutlined />),
    ...transactionsItems,
    getItem(
      labelWithCount(t("navigation.notes"), todayPendingNotes),
      Urls.NOTES,
      notesIcon,
    ),
    getItem(
      t("navigation.general"),
      SidebarMenuKeys.GENERAL,
      <BlockOutlined />,
      generalChildren,
    ),
    getItem(t("navigation.support"), Urls.SUPPORT, <CustomerServiceOutlined />),
    getItem(t("navigation.settings"), Urls.SETTINGS, <SettingOutlined />),
  ];

  // A customer account sees only its own area and the account pages.
  const customerItems: MenuItem[] = [
    getItem(t("navigation.home"), Urls.CUSTOMER_DASHBOARD, <HomeOutlined />),
    getItem(
      t("navigation.myPurchases"),
      Urls.CUSTOMER_PURCHASES,
      <ShoppingCartOutlined />,
    ),
    getItem(t("navigation.sites"), Urls.CUSTOMER_SITES, <ShopOutlined />),
    getItem(
      labelWithCount(t("navigation.chats"), unreadInStoreChat),
      Urls.CUSTOMER_CHATS,
      unreadInStoreChat > 0 && isCollapsed ? (
        <Badge dot offset={[-3, 3]}>
          <MessageOutlined />
        </Badge>
      ) : (
        <MessageOutlined />
      ),
    ),
    getItem(t("navigation.support"), Urls.SUPPORT, <CustomerServiceOutlined />),
    getItem(t("navigation.settings"), Urls.SETTINGS, <SettingOutlined />),
  ];

  // The longest matching route wins, so /sales/create selects "create sale"
  // rather than "sales".
  const routeUrls: string[] = [
    Urls.DASHBOARD,
    Urls.CUSTOMER_DASHBOARD,
    Urls.CUSTOMER_PURCHASES,
    Urls.CUSTOMER_CHATS,
    Urls.CUSTOMER_SITES,
    Urls.SETTINGS,
    Urls.SUPPORT,
    Urls.TRANSACTIONS,
    Urls.NOTES,
    Urls.CHATS,
    Urls.QUICK_MESSAGES,
    ...APPS_ROUTE_URLS,
    Urls.STORES,
    Urls.CUSTOMERS,
    Urls.PRODUCTS,
    Urls.PRODUCT_ITEMS,
    Urls.SALES,
    Urls.TAGS,
    Urls.CATEGORIES,
    Urls.PROMO_CODES,
    Urls.SHIPPING_RULES,
    Urls.TAX_RULES,
    Urls.EMPLOYEES,
  ];

  const selectedUrl: string | undefined = routeUrls
    .filter((url: string) => pathname === url || pathname.startsWith(`${url}/`))
    .sort((a: string, b: string) => b.length - a.length)[0];

  const selectedKeys: string[] = selectedUrl ? [selectedUrl] : [];

  const openSubmenuKey: string | null = selectedUrl
    ? submenuKeyByUrl(selectedUrl)
    : null;

  const [openKeys, setOpenKeys] = useState<string[]>(
    openSubmenuKey && !isCollapsed ? [openSubmenuKey] : [],
  );

  // While the sidebar is expanded, the submenu holding the current page is
  // opened on every navigation, without closing the ones the user opened by
  // hand. While collapsed nothing is forced open, so no flyout covers the page;
  // the current page shows only through antd's selected state (blue).
  useEffect(() => {
    if (isCollapsed) {
      setOpenKeys([]);
      return;
    }

    if (!openSubmenuKey) {
      return;
    }

    setOpenKeys((currentOpenKeys: string[]) =>
      currentOpenKeys.includes(openSubmenuKey)
        ? currentOpenKeys
        : [...currentOpenKeys, openSubmenuKey],
    );
  }, [pathname, openSubmenuKey, isCollapsed]);

  return {
    items: isCustomer ? customerItems : items,
    selectedKeys,
    openKeys,
    setOpenKeys,
  };
};
