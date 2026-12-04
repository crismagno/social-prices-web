import StoreSitesEnum from "./store-sites.enum";

/** The colour and the typeface of one kind of text; empty is the template's. */
export interface IStoreSiteTextStyle {
  /** Hex colour (#rrggbb). */
  color: string | null;
  font: StoreSitesEnum.Font | null;
}

export type TStoreSiteTextStyles = Record<
  StoreSitesEnum.TextKind,
  IStoreSiteTextStyle
>;

/** In the order the editor lists them. */
export const SITE_TEXT_KINDS: StoreSitesEnum.TextKind[] = Object.values(
  StoreSitesEnum.TextKind,
);

const FONTS: string[] = Object.values(StoreSitesEnum.Font);

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

const styleOf = (value: unknown): IStoreSiteTextStyle => {
  const source: Record<string, unknown> =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return {
    color:
      typeof source.color === "string" && HEX_COLOR.test(source.color)
        ? source.color
        : null,
    font:
      typeof source.font === "string" && FONTS.includes(source.font)
        ? (source.font as StoreSitesEnum.Font)
        : null,
  };
};

/**
 * The colour and the typeface of each kind of text, whatever was stored: every
 * kind is there, and one the owner did not set is left to the template. The
 * API checks them the same way.
 */
export const siteTextStylesOf = (
  textStyles: Partial<TStoreSiteTextStyles> | null | undefined,
): TStoreSiteTextStyles => {
  const source: Record<string, unknown> =
    textStyles && typeof textStyles === "object" && !Array.isArray(textStyles)
      ? (textStyles as Record<string, unknown>)
      : {};

  return SITE_TEXT_KINDS.reduce(
    (styles: TStoreSiteTextStyles, kind: StoreSitesEnum.TextKind) => ({
      ...styles,
      [kind]: styleOf(source[kind]),
    }),
    {} as TStoreSiteTextStyles,
  );
};

/** Nothing set: every kind of text is as the template has it. */
export const isTextStylesEmpty = (textStyles: TStoreSiteTextStyles): boolean =>
  SITE_TEXT_KINDS.every(
    (kind: StoreSitesEnum.TextKind) =>
      !textStyles[kind].color && !textStyles[kind].font,
  );
