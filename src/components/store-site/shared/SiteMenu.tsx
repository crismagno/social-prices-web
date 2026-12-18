"use client";

import { MouseEvent, useEffect, useRef, useState } from "react";

import { CloseOutlined, DownOutlined, MenuOutlined } from "@ant-design/icons";

import {
  IStoreSitePage,
  sitePagePath,
  sitePagesOf,
} from "../../../shared/business/store-sites/store-site-pages";
import {
  IStoreSiteBlockButton,
  blockButtonHref,
} from "../../../shared/business/store-sites/store-site-blocks";
import {
  IStoreSiteHeaderHome,
  IStoreSiteHeaderSubmenu,
  IStoreSiteHeaderSubmenuItem,
} from "../../../shared/business/store-sites/store-site-header";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import FeatureIcon from "./blocks/FeatureIcon";
import styles from "./SiteMenu.module.css";
import useSiteT from "./useSiteT";

interface Props {
  pages: IStoreSitePage[] | null | undefined;
  siteSlug: string;
  /** The page shown, to mark it in the menu; none is the home. */
  currentKey?: string | null;
  /** Whether the site has an about to show: its page leaves the menu if not. */
  hasAbout: boolean;
  /** The link to the first page: whether it is there, and its own words. */
  home?: IStoreSiteHeaderHome | null;
  /** What opens under the items of the menu that have a submenu. */
  submenus?: IStoreSiteHeaderSubmenu[] | null;
}

// How long a submenu waits before closing once the pointer leaves it, so
// the way from its item to it does not close it.
const SUBMENU_CLOSE_DELAY_MS: number = 180;

// The room a submenu needs, to keep it from going past the header's edge.
const SUBMENU_WIDTH_PX: number = 240;

/** An entry of a submenu that leads somewhere, with where it leads. */
interface ISubmenuEntry {
  item: IStoreSiteHeaderSubmenuItem;
  href: string;
}

/** The submenu open and where it sits, under its item. */
interface IOpenSubmenu {
  key: string;
  left: number;
  top: number;
}

/** The name of a page in the menu: the owner's, else its kind's. */
export const usePageLabel = (): ((page: IStoreSitePage) => string) => {
  const t = useSiteT();

  return (page: IStoreSitePage): string =>
    page.label?.trim() ||
    page.title?.trim() ||
    (page.type === StoreSitesEnum.SitePageType.CUSTOM
      ? page.slug
      : t(`storeSite.pages.types.${page.type}`));
};

/**
 * The top menu of the site: one link per page the owner put in it, in the
 * order chosen. On a phone it folds into a button that opens a panel.
 */
const SiteMenu = ({
  pages,
  siteSlug,
  currentKey,
  hasAbout,
  home,
  submenus,
}: Props) => {
  const t = useSiteT();
  const labelOf = usePageLabel();

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [openSubmenu, setOpenSubmenu] = useState<IOpenSubmenu | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const keepSubmenu = (): void => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const closeSubmenuSoon = (): void => {
    keepSubmenu();
    closeTimer.current = setTimeout(
      () => setOpenSubmenu(null),
      SUBMENU_CLOSE_DELAY_MS,
    );
  };

  // Under its item, kept within the header when the item is near its edge.
  const showSubmenu = (key: string, link: HTMLElement): void => {
    keepSubmenu();

    const room: number =
      (link.offsetParent as HTMLElement | null)?.clientWidth ??
      window.innerWidth;

    setOpenSubmenu({
      key,
      left: Math.max(0, Math.min(link.offsetLeft, room - SUBMENU_WIDTH_PX)),
      top: link.offsetTop + link.offsetHeight,
    });
  };

  useEffect(() => keepSubmenu, []);

  useEffect(() => {
    if (!openSubmenu) {
      return;
    }

    const close = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setOpenSubmenu(null);
      }
    };

    window.addEventListener("keydown", close);

    return () => window.removeEventListener("keydown", close);
  }, [openSubmenu]);

  // The entries of the submenu of an item that lead somewhere safe.
  const submenuOf = (key: string): ISubmenuEntry[] =>
    (
      submenus?.find(
        (submenu: IStoreSiteHeaderSubmenu) => submenu.parentKey === key,
      )?.items ?? []
    ).flatMap((item: IStoreSiteHeaderSubmenuItem) => {
      const href: string | null = blockButtonHref(item.button, siteSlug, pages);

      return href === null ? [] : [{ item, href }];
    });

  // What an item with a submenu adds to its link: it opens under the pointer
  // or the keyboard, and on a screen with no pointer its first touch opens
  // it instead of following the link.
  const submenuProps = (key: string) => {
    if (!submenuOf(key).length) {
      return {};
    }

    const isThisOpen: boolean = openSubmenu?.key === key;

    return {
      "aria-haspopup": true,
      "aria-expanded": isThisOpen,
      onMouseEnter: (event: MouseEvent<HTMLAnchorElement>) =>
        showSubmenu(key, event.currentTarget),
      onMouseLeave: closeSubmenuSoon,
      onFocus: (event: React.FocusEvent<HTMLAnchorElement>) =>
        showSubmenu(key, event.currentTarget),
      onBlur: closeSubmenuSoon,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        if (!isThisOpen && window.matchMedia("(hover: none)").matches) {
          event.preventDefault();
          showSubmenu(key, event.currentTarget);
        }
      },
    };
  };

  const entryLabel = (button: IStoreSiteBlockButton): string =>
    button.label?.trim() || t("storeSite.blocks.ctaButton");

  const submenuLink = (
    { item, href }: ISubmenuEntry,
    index: number,
    className: string,
  ) => (
    <a
      key={index}
      href={href}
      className={`${className} ${
        item.isButton
          ? item.button.variant === StoreSitesEnum.ButtonVariant.OUTLINE
            ? styles.subButtonOutline
            : styles.subButton
          : ""
      }`}
      {...(/^https?:/.test(href)
        ? { target: "_blank", rel: "noreferrer" }
        : {})}
    >
      {item.button.icon && (
        <span className={styles.icon} aria-hidden="true">
          <FeatureIcon icon={item.button.icon} />
        </span>
      )}
      {entryLabel(item.button)}
    </a>
  );

  // The submenu of an item, open under it; it stays while the pointer or
  // the keyboard is on it.
  const submenuPanel = (key: string) =>
    openSubmenu?.key === key && (
      <span
        key={`${key}-submenu`}
        className={styles.submenu}
        style={{ left: openSubmenu.left, top: openSubmenu.top }}
        onMouseEnter={keepSubmenu}
        onMouseLeave={closeSubmenuSoon}
        onFocus={keepSubmenu}
        onBlur={closeSubmenuSoon}
      >
        {submenuOf(key).map((entry: ISubmenuEntry, index: number) =>
          submenuLink(entry, index, styles.subLink),
        )}
      </span>
    );

  const caret = (key: string) =>
    submenuOf(key).length > 0 && (
      <DownOutlined className={styles.caret} aria-hidden="true" />
    );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const close = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", close);

    return () => window.removeEventListener("keydown", close);
  }, [isOpen]);

  // The pages the owner put in the menu, in their order.
  const inMenu: IStoreSitePage[] = sitePagesOf(pages).filter(
    (page: IStoreSitePage) => page.isInMenu,
  );

  // An about page with nothing to say stays out of the menu.
  const isShown = (page: IStoreSitePage): boolean =>
    page.type !== StoreSitesEnum.SitePageType.ABOUT || hasAbout;

  const items: IStoreSitePage[] = inMenu.filter(isShown);

  // The way back to the first page: there unless the owner hid it.
  const hasHome: boolean = home?.isInMenu !== false;
  const homeLabel: string = home?.label?.trim() || t("storeSite.pages.home");

  // The menu in order: the home (told apart as "no page") where the owner
  // put it among the pages. Counted with every page of the menu, shown or
  // not, so it keeps its place when one of them has nothing to show.
  const entries: (IStoreSitePage | null)[] = [...inMenu];

  if (hasHome) {
    entries.splice(Math.min(home?.position ?? 0, inMenu.length), 0, null);
  }

  const shownEntries: (IStoreSitePage | null)[] = entries.filter(
    (entry: IStoreSitePage | null) => entry === null || isShown(entry),
  );

  const homeLink = (className: string, extra = {}) => (
    <a
      key="home"
      href={sitePagePath(siteSlug)}
      className={className}
      aria-current={currentKey ? undefined : "page"}
      {...extra}
    >
      {homeLabel}
      {"data-navlink" in extra && caret(StoreSitesEnum.MENU_HOME_KEY)}
    </a>
  );

  const link = (page: IStoreSitePage, className: string, extra = {}) => (
    <a
      key={page.key}
      href={sitePagePath(siteSlug, page.slug)}
      className={className}
      aria-current={page.key === currentKey ? "page" : undefined}
      {...extra}
    >
      {page.icon && (
        <span className={styles.icon} aria-hidden="true">
          <FeatureIcon icon={page.icon} />
        </span>
      )}
      {labelOf(page)}
      {"data-navlink" in extra && caret(page.key)}
    </a>
  );

  return (
    <>
      {items.length > 0 &&
        shownEntries.flatMap((entry: IStoreSitePage | null) => {
          const key: string = entry?.key ?? StoreSitesEnum.MENU_HOME_KEY;
          const extra = { "data-navlink": "", ...submenuProps(key) };

          // The link stays a child of the menu, as every template styles it;
          // its submenu comes right after it, so the keyboard goes into it.
          return [
            entry
              ? link(entry, styles.link, extra)
              : homeLink(styles.link, extra),
            submenuPanel(key),
          ];
        })}

      {items.length > 0 && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-label={
            isOpen
              ? t("storeSite.pages.closeMenu")
              : t("storeSite.pages.openMenu")
          }
          onClick={() => setIsOpen((open: boolean) => !open)}
        >
          {isOpen ? <CloseOutlined /> : <MenuOutlined />}
        </button>
      )}

      {isOpen && (
        <nav className={styles.panel} aria-label={t("storeSite.pages.menu")}>
          {shownEntries.flatMap((entry: IStoreSitePage | null) => [
            entry ? link(entry, styles.panelLink) : homeLink(styles.panelLink),
            // On a phone the submenu is open under its item, a step in.
            ...submenuOf(entry?.key ?? StoreSitesEnum.MENU_HOME_KEY).map(
              (each: ISubmenuEntry, index: number) =>
                submenuLink(
                  each,
                  index,
                  `${styles.panelLink} ${styles.panelSubLink}`,
                ),
            ),
          ])}
        </nav>
      )}
    </>
  );
};

export default SiteMenu;
