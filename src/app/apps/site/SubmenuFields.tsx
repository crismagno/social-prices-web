"use client";

import { Button, Card, Collapse, Form, Segmented, Tag } from "antd";

import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import useLanguageData from "../../../data/context/language/useLanguageData";
import {
  IStoreSiteBlockButton,
  newBlockButton,
} from "../../../shared/business/store-sites/store-site-blocks";
import {
  IStoreSiteHeaderSubmenu,
  IStoreSiteHeaderSubmenuItem,
  siteHeaderOf,
} from "../../../shared/business/store-sites/store-site-header";
import {
  IStoreSitePage,
  sitePagesOf,
} from "../../../shared/business/store-sites/store-site-pages";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import ButtonFields from "./ButtonFields";
import { IStoreSiteEditor } from "./useStoreSiteEditor";

interface Props {
  editor: IStoreSiteEditor;
}

const HOME: string = StoreSitesEnum.MENU_HOME_KEY;
const TEXTS: string = "storeSite.editor.header.submenus";

type TKind = "LINK" | "BUTTON";

const move = <T,>(list: T[], from: number, to: number): T[] => {
  const next: T[] = [...list];

  next.splice(to, 0, next.splice(from, 1)[0]);

  return next;
};

/**
 * The submenus of the menu: under each item of the menu (the home and the
 * pages in it), the links and buttons that open from it. Each entry goes to
 * a page of the site, an address, a phone, an e-mail or a WhatsApp.
 */
const SubmenuFields = ({ editor }: Props) => {
  const { t } = useLanguageData();

  if (!editor.draft) {
    return null;
  }

  const header = siteHeaderOf(editor.draft.header);
  const pages: IStoreSitePage[] = sitePagesOf(editor.draft.pages);

  // The items of the menu, in its order: the home where the owner put it.
  const parents: { key: string; label: string }[] = pages
    .filter((page: IStoreSitePage) => page.isInMenu)
    .map((page: IStoreSitePage) => ({
      key: page.key,
      label:
        page.label?.trim() ||
        page.title?.trim() ||
        (page.type === StoreSitesEnum.SitePageType.CUSTOM
          ? page.slug
          : t(`storeSite.pages.types.${page.type}`)),
    }));

  if (header.home.isInMenu) {
    parents.splice(Math.min(header.home.position, parents.length), 0, {
      key: HOME,
      label: header.home.label ?? t("storeSite.pages.home"),
    });
  }

  if (!parents.length) {
    return null;
  }

  const itemsOf = (parentKey: string): IStoreSiteHeaderSubmenuItem[] =>
    header.submenus.find(
      (submenu: IStoreSiteHeaderSubmenu) => submenu.parentKey === parentKey,
    )?.items ?? [];

  // From the draft as it is when applied, like every change of the editor.
  const setItems = (
    parentKey: string,
    change: (
      items: IStoreSiteHeaderSubmenuItem[],
    ) => IStoreSiteHeaderSubmenuItem[],
  ): void =>
    editor.update((draft) => {
      const current = siteHeaderOf(draft.header);

      const items: IStoreSiteHeaderSubmenuItem[] = change(
        current.submenus.find(
          (submenu: IStoreSiteHeaderSubmenu) => submenu.parentKey === parentKey,
        )?.items ?? [],
      );

      const others: IStoreSiteHeaderSubmenu[] = current.submenus.filter(
        (submenu: IStoreSiteHeaderSubmenu) => submenu.parentKey !== parentKey,
      );

      return {
        header: {
          ...current,
          submenus: items.length ? [...others, { parentKey, items }] : others,
        },
      };
    });

  const setButton = (
    parentKey: string,
    index: number,
    patch: Partial<IStoreSiteBlockButton>,
  ): void =>
    setItems(parentKey, (items) =>
      items.map((item: IStoreSiteHeaderSubmenuItem, at: number) =>
        at === index
          ? { ...item, button: newBlockButton({ ...item.button, ...patch }) }
          : item,
      ),
    );

  return (
    <Form.Item label={t(`${TEXTS}.title`)} extra={t(`${TEXTS}.hint`)}>
      <Collapse
        size="small"
        items={parents.map(({ key, label }) => {
          const items: IStoreSiteHeaderSubmenuItem[] = itemsOf(key);

          return {
            key,
            label: (
              <span className="flex items-center gap-2">
                <span className="truncate font-medium">{label}</span>
                {items.length > 0 && <Tag className="m-0">{items.length}</Tag>}
              </span>
            ),
            children: (
              <div className="flex flex-col gap-2">
                {items.map(
                  (item: IStoreSiteHeaderSubmenuItem, index: number) => (
                    <Card
                      key={index}
                      size="small"
                      title={`${t(`${TEXTS}.item`)} ${index + 1}`}
                      extra={
                        <span className="flex items-center">
                          <Button
                            type="text"
                            size="small"
                            icon={<ArrowUpOutlined />}
                            disabled={index === 0}
                            aria-label={t("storeSite.editor.moveUp")}
                            onClick={() =>
                              setItems(key, (list) =>
                                move(list, index, index - 1),
                              )
                            }
                          />
                          <Button
                            type="text"
                            size="small"
                            icon={<ArrowDownOutlined />}
                            disabled={index === items.length - 1}
                            aria-label={t("storeSite.editor.moveDown")}
                            onClick={() =>
                              setItems(key, (list) =>
                                move(list, index, index + 1),
                              )
                            }
                          />
                          <Button
                            type="text"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                            aria-label={t("storeSite.editor.remove")}
                            onClick={() =>
                              setItems(key, (list) =>
                                list.filter((_, at: number) => at !== index),
                              )
                            }
                          />
                        </span>
                      }
                    >
                      <Form layout="vertical">
                        <Form.Item label={t(`${TEXTS}.kind`)}>
                          <Segmented<TKind>
                            block
                            value={item.isButton ? "BUTTON" : "LINK"}
                            onChange={(kind: TKind) =>
                              setItems(key, (list) =>
                                list.map((each, at: number) =>
                                  at === index
                                    ? { ...each, isButton: kind === "BUTTON" }
                                    : each,
                                ),
                              )
                            }
                            options={(["LINK", "BUTTON"] as TKind[]).map(
                              (kind: TKind) => ({
                                value: kind,
                                label: t(`${TEXTS}.kinds.${kind}`),
                              }),
                            )}
                          />
                        </Form.Item>
                        <ButtonFields
                          button={item.button}
                          pages={pages}
                          withVariant={item.isButton}
                          withIcon
                          onChange={(patch) => setButton(key, index, patch)}
                        />
                      </Form>
                    </Card>
                  ),
                )}
                <Button
                  icon={<PlusOutlined />}
                  disabled={items.length >= StoreSitesEnum.MAX_SUBMENU_ITEMS}
                  onClick={() =>
                    setItems(key, (list) => [
                      ...list,
                      {
                        isButton: false,
                        button: newBlockButton({
                          label: t(`${TEXTS}.newItem`),
                        }),
                      },
                    ])
                  }
                >
                  {t(`${TEXTS}.add`)} ({items.length}/
                  {StoreSitesEnum.MAX_SUBMENU_ITEMS})
                </Button>
              </div>
            ),
          };
        })}
      />
    </Form.Item>
  );
};

export default SubmenuFields;
