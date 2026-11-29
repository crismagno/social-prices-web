"use client";

import {
  Button,
  Checkbox,
  Divider,
  Form,
  Input,
  Segmented,
  Switch,
} from "antd";

import { SearchOutlined } from "@ant-design/icons";

import useLanguageData from "../../../data/context/language/useLanguageData";
import {
  IStoreSiteSearch,
  IStoreSiteSearchScope,
  SEARCH_LIMITS,
} from "../../../shared/business/store-sites/store-site-search";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import { ColorField, PixelsField } from "./ContactStyleControls";
import FeatureIconPicker from "./FeatureIconPicker";

interface Props {
  search: IStoreSiteSearch;
  /** Applied to the search as it is then. */
  onChange: (
    change: (current: IStoreSiteSearch) => Partial<IStoreSiteSearch>,
  ) => void;
  /** Without it the width is not asked: the search takes its box's (a canvas). */
  hasWidth?: boolean;
}

const KEY = "storeSite.editor.search";

const SCOPES: (keyof IStoreSiteSearchScope)[] = [
  "products",
  "pages",
  "sections",
];

/**
 * A search in the panel: what it looks in, how it shows, and everything of
 * its look. The header, a search section and a search on a free canvas all
 * use it.
 */
const SearchFields = ({ search, onChange, hasWidth = true }: Props) => {
  const { t } = useLanguageData();

  const set = (patch: Partial<IStoreSiteSearch>): void => onChange(() => patch);

  return (
    <Form layout="vertical">
      <Form.Item label={t(`${KEY}.mode`)}>
        <Segmented<StoreSitesEnum.SearchMode>
          value={search.mode}
          onChange={(mode) => set({ mode })}
          options={Object.values(StoreSitesEnum.SearchMode).map((mode) => ({
            value: mode,
            label: t(`${KEY}.modes.${mode}`),
          }))}
        />
      </Form.Item>

      <Form.Item label={t(`${KEY}.placeholder`)}>
        <Input
          allowClear
          maxLength={SEARCH_LIMITS.placeholder}
          placeholder={t("storeSite.public.search.placeholder")}
          value={search.placeholder ?? ""}
          onChange={(event) => set({ placeholder: event.target.value || null })}
        />
      </Form.Item>

      <Form.Item label={t(`${KEY}.scope`)} extra={t(`${KEY}.scopeHint`)}>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {SCOPES.map((scope) => (
            <Checkbox
              key={scope}
              checked={search.scope[scope]}
              // At least one kind stays: a search that looks nowhere finds nothing.
              disabled={
                search.scope[scope] &&
                SCOPES.filter((each) => search.scope[each]).length === 1
              }
              onChange={(event) =>
                onChange((current) => ({
                  scope: { ...current.scope, [scope]: event.target.checked },
                }))
              }
            >
              {t(`${KEY}.scopes.${scope}`)}
            </Checkbox>
          ))}
        </div>
      </Form.Item>

      <Divider orientation="left" plain>
        {t(`${KEY}.look`)}
      </Divider>

      <Form.Item label={t(`${KEY}.size`)}>
        <Segmented<StoreSitesEnum.SearchSize>
          value={search.size}
          onChange={(size) => set({ size })}
          options={Object.values(StoreSitesEnum.SearchSize).map((size) => ({
            value: size,
            label: t(`${KEY}.sizes.${size}`),
          }))}
        />
      </Form.Item>

      {hasWidth && search.mode === StoreSitesEnum.SearchMode.FIELD && (
        <PixelsField
          label={t(`${KEY}.width`)}
          value={search.width}
          fallback={320}
          limits={SEARCH_LIMITS.width}
          step={10}
          onChange={(width) => set({ width })}
          extra={
            search.width !== null && (
              <Button
                type="link"
                size="small"
                className="p-0"
                onClick={() => set({ width: null })}
              >
                {t(`${KEY}.auto`)}
              </Button>
            )
          }
        />
      )}

      <PixelsField
        label={t(`${KEY}.radius`)}
        value={search.radius}
        fallback={SEARCH_LIMITS.radius.max}
        limits={SEARCH_LIMITS.radius}
        onChange={(radius) => set({ radius })}
        extra={
          search.radius !== null && (
            <Button
              type="link"
              size="small"
              className="p-0"
              onClick={() => set({ radius: null })}
            >
              {t(`${KEY}.pill`)}
            </Button>
          )
        }
      />

      <label className="mb-3 flex items-center justify-between gap-2">
        <span>{t(`${KEY}.showIcon`)}</span>
        <Switch
          size="small"
          checked={search.isIconVisible}
          onChange={(isIconVisible: boolean) => set({ isIconVisible })}
        />
      </label>

      {(search.isIconVisible ||
        search.mode === StoreSitesEnum.SearchMode.ICON) && (
        <Form.Item label={t(`${KEY}.icon`)}>
          <FeatureIconPicker
            value={search.icon}
            noneLabel={t(`${KEY}.magnifier`)}
            onClear={() => set({ icon: null })}
            onChange={(icon) => set({ icon })}
          />
        </Form.Item>
      )}

      {search.isIconVisible &&
        search.mode === StoreSitesEnum.SearchMode.FIELD && (
          <Form.Item label={t(`${KEY}.iconPosition`)}>
            <Segmented<StoreSitesEnum.SearchIconPosition>
              value={search.iconPosition}
              onChange={(iconPosition) => set({ iconPosition })}
              options={Object.values(StoreSitesEnum.SearchIconPosition).map(
                (position) => ({
                  value: position,
                  label: t(`${KEY}.iconPositions.${position}`),
                }),
              )}
            />
          </Form.Item>
        )}

      <div className="flex flex-wrap gap-x-6">
        <ColorField
          label={t(`${KEY}.background`)}
          value={search.background}
          onChange={(background) => set({ background })}
        />
        <ColorField
          label={t(`${KEY}.textColor`)}
          value={search.textColor}
          onChange={(textColor) => set({ textColor })}
        />
        <ColorField
          label={t(`${KEY}.iconColor`)}
          value={search.iconColor}
          onChange={(iconColor) => set({ iconColor })}
        />
        <ColorField
          label={t(`${KEY}.borderColor`)}
          value={search.borderColor}
          onChange={(borderColor) => set({ borderColor })}
        />
        <ColorField
          label={t(`${KEY}.resultsBackground`)}
          value={search.resultsBackground}
          onChange={(resultsBackground) => set({ resultsBackground })}
        />
      </div>

      <PixelsField
        label={t(`${KEY}.borderWidth`)}
        value={search.borderWidth}
        fallback={1}
        limits={SEARCH_LIMITS.borderWidth}
        onChange={(borderWidth) => set({ borderWidth: borderWidth ?? 0 })}
      />

      <Form.Item label={t(`${KEY}.shadow`)}>
        <Segmented<StoreSitesEnum.SearchShadow>
          value={search.shadow}
          onChange={(shadow) => set({ shadow })}
          options={Object.values(StoreSitesEnum.SearchShadow).map((shadow) => ({
            value: shadow,
            label: t(`${KEY}.shadows.${shadow}`),
          }))}
        />
      </Form.Item>

      <p className="m-0 flex items-center gap-2 text-xs opacity-70">
        <SearchOutlined />
        {t(`${KEY}.hint`)}
      </p>
    </Form>
  );
};

export default SearchFields;
