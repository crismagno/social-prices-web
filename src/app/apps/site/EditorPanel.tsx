"use client";

import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";

import { Alert, App, Badge, Button, Card, Select, Tag, Tooltip } from "antd";

import {
  AppstoreAddOutlined,
  AppstoreOutlined,
  BgColorsOutlined,
  BorderBottomOutlined,
  BorderTopOutlined,
  CheckCircleFilled,
  CommentOutlined,
  ExportOutlined,
  FileTextOutlined,
  FontSizeOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  NodeCollapseOutlined,
  NodeExpandOutlined,
  PictureOutlined,
  SaveOutlined,
  SnippetsOutlined,
  UndoOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";

import useLanguageData from "../../../data/context/language/useLanguageData";
import { invalidPageKeys } from "../../../shared/business/store-sites/store-site-pages";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import { IStore } from "../../../shared/business/stores/stores.interface";
import Urls from "../../../shared/common/routes-app/routes-app";
import { ProductsTab, PublishTab } from "./CatalogPublishTabs";
import { HeroTab } from "./ContentTabs";
import { ColorsTab, FontsTab, TextStylesTab, TemplateTab } from "./DesignTabs";
import BuilderTab from "./BuilderTab";
import CartTab from "./CartTab";
import ChatTab from "./ChatTab";
import { EditorSectionsContext, IEditorSectionsBulk } from "./EditorSection";
import FooterTab from "./FooterTab";
import HeaderTab from "./HeaderTab";
import MocksTab from "./MocksTab";
import PagesTab from "./PagesTab";
import useAvailableHeight from "./useAvailableHeight";
import { ISiteBuilder } from "./useSiteBuilder";
import { IStoreSiteEditor } from "./useStoreSiteEditor";

type TTab =
  | "builder"
  | "template"
  | "colors"
  | "fonts"
  | "header"
  | "hero"
  | "products"
  | "cart"
  | "pages"
  | "chat"
  | "footer"
  | "publish"
  | "mocks";

interface Props {
  editor: IStoreSiteEditor;
  stores: IStore[];
  storeId: string;
  onStoreChange: (storeId: string) => void;
  /** Side by side with the preview: the panel is as tall as the window allows. */
  isSideBySide: boolean;
  /** The page builder, shared with the preview. */
  builder: ISiteBuilder;
}

type TGroup = "design" | "page" | "sell" | "site";

// Kept by what they change: the look, the parts of a page, the selling, and
// where the site lives. The first of each group stands a little apart.
const TABS: { key: TTab; icon: ReactNode; group: TGroup }[] = [
  { key: "builder", icon: <AppstoreAddOutlined />, group: "design" },
  { key: "template", icon: <AppstoreOutlined />, group: "design" },
  { key: "colors", icon: <BgColorsOutlined />, group: "design" },
  { key: "fonts", icon: <FontSizeOutlined />, group: "design" },
  { key: "pages", icon: <FileTextOutlined />, group: "page" },
  { key: "header", icon: <BorderTopOutlined />, group: "page" },
  { key: "hero", icon: <PictureOutlined />, group: "page" },
  { key: "footer", icon: <BorderBottomOutlined />, group: "page" },
  { key: "products", icon: <ShoppingOutlined />, group: "sell" },
  { key: "cart", icon: <ShoppingCartOutlined />, group: "sell" },
  { key: "chat", icon: <CommentOutlined />, group: "sell" },
  { key: "publish", icon: <LinkOutlined />, group: "site" },
  { key: "mocks", icon: <SnippetsOutlined />, group: "site" },
];

const COLLAPSED_KEY: string = "site-editor-panel-collapsed";

// Side by side with the preview: as wide as the fields need, or only its rail.
const PANEL_WIDTH: string = "clamp(360px, 32vw, 460px)";
const RAIL_WIDTH: number = 70;

/**
 * Everything the owner controls, in one card: the tabs of the editor down a
 * rail, which store and its state at the top, the fields of the open tab in
 * sections that close to their titles (the only part that scrolls), and saving
 * always within reach at the bottom. Beside the preview the card can be
 * minimized to its rail.
 */
const EditorPanel = ({
  editor,
  stores,
  storeId,
  onStoreChange,
  isSideBySide,
  builder,
}: Props) => {
  const { t } = useLanguageData();
  const { modal } = App.useApp();

  // Asked first, and said plainly: it throws away what the owner wrote.
  const confirmReset = (): void => {
    modal.confirm({
      title: t("storeSite.editor.reset.title"),
      content: (
        <div className="text-sm">
          <p className="mb-2">{t("storeSite.editor.reset.lost")}</p>
          <p className="mb-2">{t("storeSite.editor.reset.kept")}</p>
          <p className="mb-0 opacity-70">
            {t("storeSite.editor.reset.notSaved")}
          </p>
        </div>
      ),
      okText: t("storeSite.editor.reset.confirm"),
      okButtonProps: { danger: true },
      cancelText: t("storeSite.editor.cancel"),
      // Enter and the highlighted button keep things as they are.
      autoFocusButton: "cancel",
      onOk: () => editor.resetToDefaults(),
    });
  };

  const [tab, setTab] = useState<TTab>("builder");

  // Minimized to its rail, the preview takes the room. Kept between visits.
  const [isMinimized, setIsMinimized] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(COLLAPSED_KEY) === "1";
    } catch {
      return false;
    }
  });

  const minimize = useCallback((next: boolean): void => {
    setIsMinimized(next);

    try {
      window.localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
    } catch {
      // Private mode: it lasts this visit only.
    }
  }, []);

  // Only beside the preview: stacked above it, the panel is the page.
  const isRailOnly: boolean = isSideBySide && isMinimized;

  // A section picked on the preview brings its fields back into sight.
  const pickedKey: string | null = builder.selectedKey;

  useEffect(() => {
    if (pickedKey) {
      setIsMinimized(false);
    }
  }, [pickedKey]);

  // The sections of the open tab, and the order last given to all of them.
  const [sections, setSections] = useState<Record<string, boolean>>({});
  const [bulk, setBulk] = useState<IEditorSectionsBulk | null>(null);

  const report = useCallback((id: string, isOpen: boolean | null): void => {
    setSections((current: Record<string, boolean>) => {
      if (isOpen === null) {
        if (!(id in current)) {
          return current;
        }

        const rest: Record<string, boolean> = { ...current };

        delete rest[id];

        return rest;
      }

      return current[id] === isOpen ? current : { ...current, [id]: isOpen };
    });
  }, []);

  const sectionsContext = useMemo(
    () => ({ scope: tab, bulk, report }),
    [tab, bulk, report],
  );

  const sectionStates: boolean[] = Object.values(sections);
  const isAnySectionOpen: boolean = sectionStates.some(Boolean);

  const openTab = (next: TTab): void => {
    setTab(next);
    minimize(false);
  };

  const { ref, height } = useAvailableHeight<HTMLDivElement>(420);

  const { draft, saved } = editor;

  if (!draft) {
    return null;
  }

  const currentStore: IStore | undefined = stores.find(
    (store: IStore) => store._id === storeId,
  );

  const isSlugValid: boolean = StoreSitesEnum.SLUG_REGEX.test(draft.slug);

  // Which section is holding the save back, so its tab can say so.
  const problems: Record<TTab, boolean> = {
    template: false,
    colors: false,
    fonts: false,
    header: false,
    hero: false,
    products: false,
    cart: false,
    builder: false,
    pages: invalidPageKeys(draft.pages).length > 0,
    chat: false,
    footer: false,
    publish: !isSlugValid || !!editor.slugError,
    mocks: false,
  };

  const firstProblem: TTab | undefined = TABS.find(
    ({ key }: { key: TTab }) => problems[key],
  )?.key;

  const canSave: boolean = !firstProblem;

  const siteUrl: string | null =
    saved?.isPublished && typeof window !== "undefined"
      ? `${window.location.origin}${Urls.SITE.replace(":slug", saved.slug)}`
      : null;

  const content: Record<TTab, ReactNode> = {
    builder: (
      <BuilderTab
        editor={editor}
        builder={builder}
        storeId={storeId}
        onOpenTab={(next: string) => openTab(next as TTab)}
        storeAbout={currentStore?.about ?? null}
      />
    ),
    template: <TemplateTab editor={editor} />,
    colors: <ColorsTab editor={editor} />,
    fonts: (
      <>
        <FontsTab editor={editor} />
        <TextStylesTab editor={editor} />
      </>
    ),
    header: (
      <HeaderTab
        editor={editor}
        storeId={storeId}
        storeName={currentStore?.name ?? ""}
      />
    ),
    hero: <HeroTab editor={editor} storeId={storeId} />,
    products: <ProductsTab editor={editor} />,
    cart: <CartTab editor={editor} />,
    pages: <PagesTab editor={editor} storeId={storeId} />,
    chat: <ChatTab editor={editor} />,
    footer: <FooterTab editor={editor} storeId={storeId} />,
    publish: <PublishTab editor={editor} storeId={storeId} />,
    mocks: <MocksTab editor={editor} storeId={storeId} />,
  };

  const current = TABS.find(({ key }: { key: TTab }) => key === tab) ?? TABS[0];

  const tabButton = (
    { key, icon }: { key: TTab; icon: ReactNode },
    isFirstOfGroup: boolean,
  ): ReactNode => {
    const isActive: boolean = key === tab;

    return (
      <button
        key={key}
        type="button"
        role="tab"
        aria-selected={isActive}
        aria-controls={`site-editor-${key}`}
        title={t(`storeSite.editor.tabs.${key}`)}
        onClick={() => openTab(key)}
        className={`relative flex shrink-0 flex-col items-center justify-center gap-1 px-0.5 text-[10.5px] leading-none transition-colors ${
          isSideBySide
            ? `w-full h-[42px] rounded-lg ${isFirstOfGroup ? "mt-[9px]" : ""}`
            : `flex-1 min-w-[58px] py-2.5 border-b-2 ${
                isFirstOfGroup
                  ? "border-l border-l-gray-200 dark:border-l-ink-800"
                  : ""
              } ${isActive ? "border-b-blue-500" : "border-b-transparent"}`
        } ${
          isActive
            ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 font-semibold"
            : "opacity-70 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-ink-800"
        }`}
      >
        {/* Where one group ends and the next starts. */}
        {isSideBySide && isFirstOfGroup && (
          <span
            aria-hidden
            className="absolute -top-[5px] left-2 right-2 border-t border-gray-200 dark:border-ink-700"
          />
        )}
        <Badge dot={problems[key]} offset={[4, -2]}>
          <span className="text-base text-current">{icon}</span>
        </Badge>
        <span className="truncate max-w-full">
          {t(`storeSite.editor.tabs.${key}`)}
        </span>
      </button>
    );
  };

  const tabButtons: ReactNode[] = TABS.map((each, index: number) =>
    tabButton(each, index > 0 && TABS[index - 1].group !== each.group),
  );

  return (
    <Card
      ref={ref}
      className="min-w-0 overflow-hidden"
      style={
        isSideBySide
          ? {
              height,
              width: isRailOnly ? RAIL_WIDTH : PANEL_WIDTH,
              transition: "width 0.2s",
            }
          : undefined
      }
      styles={{
        body: {
          padding: 0,
          height: "100%",
          display: "flex",
          flexDirection: isSideBySide ? "row" : "column",
        },
      }}
    >
      {/* The tabs of the editor. A dot marks the one that needs attention. */}
      {isSideBySide ? (
        <div
          className="flex shrink-0 flex-col border-r border-gray-200 dark:border-ink-800"
          style={{ width: RAIL_WIDTH - 2 }}
        >
          <Tooltip
            placement="right"
            title={t(
              `storeSite.editor.panel.${isMinimized ? "expand" : "minimize"}`,
            )}
          >
            <button
              type="button"
              aria-label={t(
                `storeSite.editor.panel.${isMinimized ? "expand" : "minimize"}`,
              )}
              aria-expanded={!isMinimized}
              onClick={() => minimize(!isMinimized)}
              className="flex h-11 shrink-0 items-center justify-center border-b border-gray-200 dark:border-ink-800 text-base opacity-70 hover:opacity-100 hover:bg-gray-100 dark:hover:bg-ink-800 transition-colors"
            >
              {isMinimized ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </button>
          </Tooltip>
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label={t("storeSite.editor.title")}
            className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-1.5"
            style={{ scrollbarWidth: "none" }}
          >
            {tabButtons}
          </div>
          {/* Minimized, saving is still one click away. */}
          {isRailOnly && (
            <div className="flex shrink-0 justify-center border-t border-gray-200 dark:border-ink-800 py-2">
              <Tooltip
                placement="right"
                title={
                  editor.hasUnsaved
                    ? t("storeSite.editor.save")
                    : t("storeSite.editor.panel.allSaved")
                }
              >
                <Badge dot={editor.hasUnsaved} color="orange">
                  <Button
                    type="primary"
                    icon={<SaveOutlined />}
                    aria-label={t("storeSite.editor.save")}
                    loading={editor.isSaving}
                    disabled={!editor.hasUnsaved || !canSave}
                    onClick={editor.save}
                  />
                </Badge>
              </Tooltip>
            </div>
          )}
        </div>
      ) : null}

      {/* Minimized, the fields are only out of sight: the builder stays on. */}
      <div
        className={`min-w-0 flex-1 flex-col ${isRailOnly ? "hidden" : "flex"}`}
      >
        {/* Which store, and where its site stands. */}
        <div className="px-4 pt-4 pb-3 border-b border-gray-200 dark:border-ink-800">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-wide opacity-60">
                {t("storeSite.editor.panel.store")}
              </div>
              {stores.length > 1 ? (
                <Tooltip
                  title={
                    editor.isDirty
                      ? t("storeSite.editor.panel.saveBeforeSwitching")
                      : undefined
                  }
                >
                  <Select
                    variant="borderless"
                    className="-ml-3 font-semibold"
                    popupMatchSelectWidth={false}
                    value={storeId}
                    disabled={editor.isDirty}
                    onChange={onStoreChange}
                    options={stores.map((store: IStore) => ({
                      value: store._id,
                      label: store.name,
                    }))}
                  />
                </Tooltip>
              ) : (
                <div className="font-semibold truncate">
                  {currentStore?.name}
                </div>
              )}
            </div>
            <Tag
              className="m-0 shrink-0"
              color={saved?.isPublished ? "green" : saved ? "default" : "blue"}
            >
              {saved?.isPublished
                ? t("storeSite.editor.publish.online")
                : saved
                  ? t("storeSite.editor.publish.offline")
                  : t("storeSite.editor.panel.notCreated")}
            </Tag>
          </div>
          {siteUrl && (
            <a
              href={siteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 max-w-full"
            >
              <span className="truncate">
                {siteUrl.replace(/^https?:\/\//, "")}
              </span>
              <ExportOutlined />
            </a>
          )}
        </div>

        {!isSideBySide && (
          <div
            role="tablist"
            aria-label={t("storeSite.editor.title")}
            className="flex overflow-x-auto border-b border-gray-200 dark:border-ink-800"
          >
            {tabButtons}
          </div>
        )}

        {/* Where the owner is: the open tab, its group, and its sections. */}
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-200 dark:border-ink-800">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
            {current.icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] uppercase tracking-wide opacity-60 leading-tight">
              {t(`storeSite.editor.panel.groups.${current.group}`)}
            </div>
            <h2 className="m-0 truncate text-base font-semibold leading-tight">
              {t(`storeSite.editor.tabs.${tab}`)}
            </h2>
          </div>
          {sectionStates.length > 1 && (
            <Tooltip
              title={t(
                `storeSite.editor.panel.${isAnySectionOpen ? "collapseAll" : "expandAll"}`,
              )}
            >
              <Button
                type="text"
                icon={
                  isAnySectionOpen ? (
                    <NodeCollapseOutlined />
                  ) : (
                    <NodeExpandOutlined />
                  )
                }
                aria-label={t(
                  `storeSite.editor.panel.${isAnySectionOpen ? "collapseAll" : "expandAll"}`,
                )}
                onClick={() =>
                  setBulk((last: IEditorSectionsBulk | null) => ({
                    isOpen: !isAnySectionOpen,
                    tick: (last?.tick ?? 0) + 1,
                  }))
                }
              />
            </Tooltip>
          )}
        </div>

        {/* The fields of the open tab: the only part that scrolls. */}
        <div
          id={`site-editor-${tab}`}
          role="tabpanel"
          className="flex-1 min-h-0 overflow-y-auto px-3 py-3 bg-gray-50 dark:bg-ink-900"
        >
          <p className="mb-3 flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs leading-relaxed text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
            <InfoCircleOutlined className="mt-0.5 shrink-0" />
            <span>{t(`storeSite.editor.hints.${tab}`)}</span>
          </p>
          <EditorSectionsContext.Provider value={sectionsContext}>
            {content[tab]}
          </EditorSectionsContext.Provider>
        </div>

        {/* Saving, always within reach. */}
        <div className="px-4 py-3 border-t border-gray-200 dark:border-ink-800">
          {/* A mock was opened over what the editor had: the way back stays in
            sight, whatever tab is open, until the owner keeps the mock. */}
          {editor.openedMockName && (
            <Alert
              className="mb-3"
              type="info"
              showIcon
              message={t("storeSite.editor.mocks.openedBanner").replace(
                "{name}",
                editor.openedMockName,
              )}
              action={
                <div className="flex flex-col gap-1">
                  <Button
                    size="small"
                    icon={<UndoOutlined />}
                    onClick={editor.undoOpenContent}
                  >
                    {t("storeSite.editor.mocks.undo")}
                  </Button>
                  <Button
                    size="small"
                    type="text"
                    onClick={editor.keepOpenContent}
                  >
                    {t("storeSite.editor.mocks.keep")}
                  </Button>
                </div>
              }
            />
          )}
          {firstProblem && (
            <Alert
              className="mb-3"
              type="warning"
              showIcon
              message={t(`storeSite.editor.problems.${firstProblem}`)}
              action={
                firstProblem !== tab ? (
                  <Button
                    size="small"
                    type="link"
                    onClick={() => setTab(firstProblem)}
                  >
                    {t("storeSite.editor.panel.goThere")}
                  </Button>
                ) : undefined
              }
            />
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs min-w-0 flex-1 truncate">
              {editor.hasUnsaved ? (
                <span className="text-orange-500">
                  ● {t("storeSite.editor.unsaved")}
                </span>
              ) : (
                <span className="text-green-600">
                  <CheckCircleFilled /> {t("storeSite.editor.panel.allSaved")}
                </span>
              )}
            </span>
            <Tooltip title={t("storeSite.editor.reset.button")}>
              <Button
                danger
                type="primary"
                icon={<UndoOutlined />}
                aria-label={t("storeSite.editor.reset.button")}
                disabled={editor.isSaving}
                onClick={confirmReset}
              />
            </Tooltip>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={editor.isSaving}
              disabled={!editor.hasUnsaved || !canSave}
              onClick={editor.save}
            >
              {t("storeSite.editor.save")}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default EditorPanel;
