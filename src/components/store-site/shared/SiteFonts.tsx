"use client";

import {
  createContext,
  CSSProperties,
  ReactNode,
  useContext,
  useMemo,
} from "react";

import {
  IStoreSiteFonts,
  siteFontsOf,
} from "../../../shared/business/store-sites/store-site-fonts";
import {
  isTextStylesEmpty,
  SITE_TEXT_KINDS,
  siteTextStylesOf,
  TStoreSiteTextStyles,
} from "../../../shared/business/store-sites/store-site-text-styles";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import base from "./site-base.module.css";
import { SITE_FONT_FAMILY } from "./site-fonts";

interface ISiteFontProps {
  className: string;
  style: CSSProperties;
  /** Which kinds of text have a colour or a typeface of their own. */
  attributes: Record<string, string>;
}

const NONE: ISiteFontProps = { className: "", style: {}, attributes: {} };

const SiteFontsContext = createContext<ISiteFontProps>(NONE);

// The variables the templates read their display faces from.
const DISPLAY_VARS: string[] = [
  "--site-serif",
  "--site-condensed",
  "--site-fraunces",
  "--site-pixel",
];

/**
 * What changes the typefaces the owner replaced: the one of the texts goes
 * straight on the root of the site, the one of the titles into the variables
 * the templates read and a class for the titles they draw by other means. A
 * place left to the template gets nothing.
 */
export const siteFontProps = (
  fonts: Partial<IStoreSiteFonts> | null | undefined,
  textStyles?: Partial<TStoreSiteTextStyles> | null,
): ISiteFontProps => {
  const { heading, body } = siteFontsOf(fonts);

  const kinds: TStoreSiteTextStyles = siteTextStylesOf(textStyles);

  if (!heading && !body && isTextStylesEmpty(kinds)) {
    return NONE;
  }

  const style: Record<string, string> = {};

  if (body) {
    style.fontFamily = SITE_FONT_FAMILY[body];
  }

  if (heading) {
    const family: string = SITE_FONT_FAMILY[heading];

    style["--site-font-heading"] = family;

    DISPLAY_VARS.forEach((name: string) => {
      style[name] = family;
    });
  }

  // One variable per colour or typeface that was set, and the kinds that have
  // one listed for the CSS: a kind left alone gets no rule at all.
  const colored: string[] = [];
  const faced: string[] = [];

  SITE_TEXT_KINDS.forEach((kind: StoreSitesEnum.TextKind) => {
    const { color, font } = kinds[kind];

    if (color) {
      style[`--site-tc-${kind}`] = color;
      colored.push(kind);
    }

    if (font) {
      style[`--site-tf-${kind}`] = SITE_FONT_FAMILY[font];
      faced.push(kind);
    }
  });

  const attributes: Record<string, string> = {};

  if (colored.length) {
    attributes["data-text-color"] = colored.join(" ");
  }

  if (faced.length) {
    attributes["data-text-font"] = faced.join(" ");
  }

  return {
    className: [
      heading ? base.fontHeading : "",
      colored.length || faced.length ? base.textStyles : "",
    ]
      .filter(Boolean)
      .join(" "),
    style: style as CSSProperties,
    attributes,
  };
};

interface Props {
  fonts: Partial<IStoreSiteFonts> | null | undefined;
  textStyles?: Partial<TStoreSiteTextStyles> | null;
  children: ReactNode;
}

/**
 * Hands the owner's typefaces to every root of the site under it: the page,
 * and whatever opens over it (a product, the bag), wherever it is drawn.
 */
const SiteFonts = ({ fonts, textStyles, children }: Props) => {
  const heading = fonts?.heading ?? null;
  const body = fonts?.body ?? null;

  // Compared by content: the editor hands a new object on every change.
  const textStylesKey: string = JSON.stringify(siteTextStylesOf(textStyles));

  const value: ISiteFontProps = useMemo(
    () => siteFontProps({ heading, body }, JSON.parse(textStylesKey)),
    [heading, body, textStylesKey],
  );

  return (
    <SiteFontsContext.Provider value={value}>
      {children}
    </SiteFontsContext.Provider>
  );
};

/** The class and the style a root of the site takes for the typefaces. */
export const useSiteFontProps = (): ISiteFontProps =>
  useContext(SiteFontsContext);

export default SiteFonts;
