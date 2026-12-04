"use client";

import { useState } from "react";

import {
  Button,
  Card,
  ColorPicker,
  Form,
  Modal,
  Select,
  Tag,
  Tooltip,
} from "antd";

import { UndoOutlined } from "@ant-design/icons";

import { SITE_FONT_FAMILY } from "../../../components/store-site/shared/site-fonts";
import { TEMPLATE_REGISTRY } from "../../../components/store-site/template-registry";
import useLanguageData from "../../../data/context/language/useLanguageData";
import {
  IStoreSiteFonts,
  SITE_FONT_NAMES,
  SITE_FONT_PLACES,
  siteFontsOf,
  TSiteFontPlace,
} from "../../../shared/business/store-sites/store-site-fonts";
import {
  isTextStylesEmpty,
  IStoreSiteTextStyle,
  SITE_TEXT_KINDS,
  siteTextStylesOf,
  TStoreSiteTextStyles,
} from "../../../shared/business/store-sites/store-site-text-styles";
import { IStoreSiteTheme } from "../../../shared/business/store-sites/store-site.interface";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import EditorSection from "./EditorSection";
import { IStoreSiteEditor } from "./useStoreSiteEditor";

interface Props {
  editor: IStoreSiteEditor;
}

const COLOR_KEYS: (keyof IStoreSiteTheme)[] = [
  "primary",
  "secondary",
  "accent",
  "background",
  "text",
];

/** Which template draws the site. Changing it never changes the content. */
export const TemplateTab = ({ editor }: Props) => {
  const { t } = useLanguageData();
  // The template asked for, while the owner decides what to do with the colors.
  const [pending, setPending] = useState<StoreSitesEnum.Template | null>(null);

  const current: StoreSitesEnum.Template | undefined = editor.draft?.templateId;

  const choose = (templateId: StoreSitesEnum.Template): void => {
    if (templateId !== current) {
      setPending(templateId);
    }
  };

  const apply = (useDefaultColors: boolean): void => {
    if (pending) {
      editor.changeTemplate(pending, useDefaultColors);
    }

    setPending(null);
  };

  return (
    <>
      <Modal
        open={!!pending}
        title={t("storeSite.editor.changeTemplateTitle")}
        onCancel={() => setPending(null)}
        footer={[
          <Button key="cancel" onClick={() => setPending(null)}>
            {t("storeSite.editor.cancel")}
          </Button>,
          <Button key="keep" onClick={() => apply(false)}>
            {t("storeSite.editor.keepMyColors")}
          </Button>,
          <Button key="use" type="primary" onClick={() => apply(true)}>
            {t("storeSite.editor.useTemplateColors")}
          </Button>,
        ]}
      >
        {t("storeSite.editor.changeTemplateText")}
      </Modal>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(Object.keys(TEMPLATE_REGISTRY) as StoreSitesEnum.Template[]).map(
          (templateId: StoreSitesEnum.Template) => {
            const { defaultTheme, labelKey, descriptionKey } =
              TEMPLATE_REGISTRY[templateId];

            return (
              <Card
                key={templateId}
                size="small"
                hoverable
                onClick={() => choose(templateId)}
                className={
                  templateId === current ? "border-2 border-blue-500" : ""
                }
                cover={
                  <div
                    style={{
                      height: 64,
                      background: `linear-gradient(120deg, ${defaultTheme.background}, ${defaultTheme.secondary}, ${defaultTheme.primary}, ${defaultTheme.accent})`,
                    }}
                  />
                }
              >
                <div className="font-semibold">
                  {t(labelKey)}{" "}
                  {templateId === current && (
                    <Tag color="blue">{t("storeSite.editor.inUse")}</Tag>
                  )}
                </div>
                <div className="text-xs opacity-70">{t(descriptionKey)}</div>
              </Card>
            );
          },
        )}
      </div>
    </>
  );
};

export const ColorsTab = ({ editor }: Props) => {
  const { t } = useLanguageData();

  if (!editor.draft) {
    return null;
  }

  const { theme, templateId } = editor.draft;

  const defaultTheme: IStoreSiteTheme =
    TEMPLATE_REGISTRY[templateId].defaultTheme;

  const isOriginal = (key: keyof IStoreSiteTheme): boolean =>
    theme[key].toLowerCase() === defaultTheme[key].toLowerCase();

  const isDefault: boolean = COLOR_KEYS.every(isOriginal);

  return (
    <EditorSection
      id="colors"
      isCollapsible={false}
      title={t("storeSite.editor.groups.colors")}
      extra={
        // Only the colors: the template and the content stay as they are.
        <Tooltip title={t("storeSite.editor.colors.reset")}>
          <Button
            size="small"
            icon={<UndoOutlined />}
            aria-label={t("storeSite.editor.colors.reset")}
            disabled={isDefault}
            onClick={() => editor.update({ theme: { ...defaultTheme } })}
          />
        </Tooltip>
      }
    >
      <div className="flex flex-col divide-y divide-gray-100 dark:divide-ink-800">
        {COLOR_KEYS.map((key: keyof IStoreSiteTheme) => (
          <label
            key={key}
            className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
          >
            <span>{t(`storeSite.editor.colors.${key}`)}</span>

            <span className="flex items-center gap-1">
              {/* Only this color goes back to the template's; hidden, not
                  removed, while it is the original, so the pickers stay
                  aligned. */}
              <Tooltip title={t("storeSite.editor.colors.resetOne")}>
                <Button
                  type="text"
                  size="small"
                  icon={<UndoOutlined />}
                  aria-label={`${t("storeSite.editor.colors.resetOne")}: ${t(
                    `storeSite.editor.colors.${key}`,
                  )}`}
                  className={isOriginal(key) ? "invisible" : ""}
                  onClick={(event) => {
                    // Inside a label: must not open the picker too.
                    event.preventDefault();

                    editor.update({
                      theme: { ...theme, [key]: defaultTheme[key] },
                    });
                  }}
                />
              </Tooltip>

              <ColorPicker
                value={theme[key]}
                showText
                disabledAlpha
                onChangeComplete={(color) =>
                  editor.update({
                    theme: {
                      ...theme,
                      [key]: color.toHexString().slice(0, 7),
                    },
                  })
                }
              />
            </span>
          </label>
        ))}
      </div>
    </EditorSection>
  );
};

// What the select holds for "as the template has it": it takes no empty value.
const TEMPLATE_FONT: string = "";

/** The typefaces of the site: one for the titles, one for everything else. */
export const FontsTab = ({ editor }: Props) => {
  const { t } = useLanguageData();

  if (!editor.draft) {
    return null;
  }

  const fonts: IStoreSiteFonts = siteFontsOf(editor.draft.fonts);

  const isDefault: boolean = SITE_FONT_PLACES.every(
    (place: TSiteFontPlace) => !fonts[place],
  );

  return (
    <EditorSection
      id="fonts"
      isCollapsible={false}
      title={t("storeSite.editor.groups.fonts")}
      hint={t("storeSite.editor.fonts.hint")}
      extra={
        // Only the typefaces: the colors and the content stay as they are.
        <Tooltip title={t("storeSite.editor.fonts.reset")}>
          <Button
            size="small"
            icon={<UndoOutlined />}
            aria-label={t("storeSite.editor.fonts.reset")}
            disabled={isDefault}
            onClick={() => editor.update({ fonts: siteFontsOf(null) })}
          />
        </Tooltip>
      }
    >
      <Form layout="vertical">
        {SITE_FONT_PLACES.map((place: TSiteFontPlace) => (
          <Form.Item key={place} label={t(`storeSite.editor.fonts.${place}`)}>
            <Select<string>
              showSearch
              optionFilterProp="title"
              value={fonts[place] ?? TEMPLATE_FONT}
              onChange={(font: string) =>
                editor.update({
                  fonts: {
                    ...fonts,
                    [place]: (font as StoreSitesEnum.Font) || null,
                  },
                })
              }
              options={[
                {
                  value: TEMPLATE_FONT,
                  title: t("storeSite.editor.fonts.template"),
                  label: t("storeSite.editor.fonts.template"),
                },
                ...Object.values(StoreSitesEnum.Font).map(
                  (font: StoreSitesEnum.Font) => ({
                    value: font as string,
                    title: SITE_FONT_NAMES[font],
                    // Each one written in itself, to be chosen by eye.
                    label: (
                      <span style={{ fontFamily: SITE_FONT_FAMILY[font] }}>
                        {SITE_FONT_NAMES[font]}
                      </span>
                    ),
                  }),
                ),
              ]}
            />
          </Form.Item>
        ))}
      </Form>
    </EditorSection>
  );
};

/**
 * A colour and a typeface for each kind of text, on the whole site: titles,
 * texts, links, buttons, prices, the bar at the top and the footer. A kind
 * left alone stays as the template has it.
 */
export const TextStylesTab = ({ editor }: Props) => {
  const { t } = useLanguageData();

  if (!editor.draft) {
    return null;
  }

  const textStyles: TStoreSiteTextStyles = siteTextStylesOf(
    editor.draft.textStyles,
  );

  const changeStyle = (
    kind: StoreSitesEnum.TextKind,
    patch: Partial<IStoreSiteTextStyle>,
  ): void =>
    editor.update({
      textStyles: { ...textStyles, [kind]: { ...textStyles[kind], ...patch } },
    });

  return (
    <EditorSection
      id="textStyles"
      isCollapsible={false}
      title={t("storeSite.editor.textStyles.title")}
      hint={t("storeSite.editor.textStyles.hint")}
      extra={
        <Tooltip title={t("storeSite.editor.textStyles.reset")}>
          <Button
            size="small"
            icon={<UndoOutlined />}
            aria-label={t("storeSite.editor.textStyles.reset")}
            disabled={isTextStylesEmpty(textStyles)}
            onClick={() =>
              editor.update({ textStyles: siteTextStylesOf(null) })
            }
          />
        </Tooltip>
      }
    >
      <div className="flex flex-col divide-y divide-gray-100 dark:divide-ink-800">
        {SITE_TEXT_KINDS.map((kind: StoreSitesEnum.TextKind) => {
          const { color, font } = textStyles[kind];

          const kindLabel: string = t(
            `storeSite.editor.textStyles.kinds.${kind}`,
          );

          return (
            <div
              key={kind}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{kindLabel}</span>

                {/* Only this kind goes back to the template's; hidden, not
                    removed, while there is nothing to undo. */}
                <Tooltip title={t("storeSite.editor.textStyles.resetOne")}>
                  <Button
                    type="text"
                    size="small"
                    icon={<UndoOutlined />}
                    aria-label={`${t(
                      "storeSite.editor.textStyles.resetOne",
                    )}: ${kindLabel}`}
                    className={color || font ? "" : "invisible"}
                    onClick={() =>
                      changeStyle(kind, { color: null, font: null })
                    }
                  />
                </Tooltip>
              </div>

              <div className="flex items-center gap-2">
                <ColorPicker
                  // No colour set shows as an empty swatch: the template's.
                  value={color}
                  allowClear
                  disabledAlpha
                  aria-label={`${t(
                    "storeSite.editor.textStyles.color",
                  )}: ${kindLabel}`}
                  onClear={() => changeStyle(kind, { color: null })}
                  onChangeComplete={(next) =>
                    changeStyle(kind, {
                      color: next.toHexString().slice(0, 7),
                    })
                  }
                />

                <Select<string>
                  className="min-w-0 flex-1"
                  showSearch
                  optionFilterProp="title"
                  aria-label={`${t(
                    "storeSite.editor.textStyles.font",
                  )}: ${kindLabel}`}
                  value={font ?? TEMPLATE_FONT}
                  onChange={(next: string) =>
                    changeStyle(kind, {
                      font: (next as StoreSitesEnum.Font) || null,
                    })
                  }
                  options={[
                    {
                      value: TEMPLATE_FONT,
                      title: t("storeSite.editor.fonts.template"),
                      label: t("storeSite.editor.fonts.template"),
                    },
                    ...Object.values(StoreSitesEnum.Font).map(
                      (option: StoreSitesEnum.Font) => ({
                        value: option as string,
                        title: SITE_FONT_NAMES[option],
                        label: (
                          <span
                            style={{ fontFamily: SITE_FONT_FAMILY[option] }}
                          >
                            {SITE_FONT_NAMES[option]}
                          </span>
                        ),
                      }),
                    ),
                  ]}
                />
              </div>
            </div>
          );
        })}
      </div>
    </EditorSection>
  );
};
