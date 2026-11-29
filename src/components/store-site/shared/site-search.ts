import { createContext } from "react";

import {
  IStoreSiteBlock,
  IStoreSiteBlockItem,
} from "../../../shared/business/store-sites/store-site-blocks";
import { PRODUCT_PAGE_SLUG } from "../../../shared/business/store-sites/store-site-checkout";
import {
  IStoreSitePage,
  sitePagePath,
} from "../../../shared/business/store-sites/store-site-pages";
import { IStoreSiteSearchScope } from "../../../shared/business/store-sites/store-site-search";
import { IPublicSiteProduct } from "../../../shared/business/store-sites/store-sites.types";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import { richTextToPlain } from "../../../shared/utils/rich-text/rich-text";

/** What a search on the site can look through: everything the site carries. */
export interface ISiteSearchData {
  slug: string;
  products: IPublicSiteProduct[];
  pages: IStoreSitePage[];
  blocks: IStoreSiteBlock[];
  /** The editor: nothing found leads anywhere. */
  isPreview: boolean;
  /** Opens a product where the site can (its window); else its own page. */
  onProductOpen?: (productId: string) => void;
  /**
   * The texts the template draws from the site itself (the entrance, the
   * strip of phrases, the cards, the about), which are not sections the
   * owner placed: see siteSearchTextsOf.
   */
  texts: ISiteSearchText[];
}

/** A text of the site to be found, and the page it is on (null: the home). */
export interface ISiteSearchText {
  key: string;
  title: string;
  text: string;
  pageKey: string | null;
}

/**
 * The site a search looks through, given once where the template is drawn so
 * a search in the header, in a section or on a canvas reaches all of it.
 */
export const SiteSearchContext = createContext<ISiteSearchData | null>(null);

export type TSiteSearchKind = "products" | "pages" | "sections";

export interface ISiteSearchResult {
  key: string;
  kind: TSiteSearchKind;
  title: string;
  /** A line under the title: the part of the text that was found. */
  detail: string | null;
  href: string;
  imageUrl: string | null;
  productId: string | null;
  /** The page it is on, when it is not the home; null is the home. */
  place: string | null;
}

/** What was found, kind by kind, in the order they are shown. */
export type TSiteSearchResults = Record<TSiteSearchKind, ISiteSearchResult[]>;

/** The fewest letters a search starts with. */
export const SEARCH_MIN_LETTERS: number = 2;

/** The most results of each kind shown at once. */
const MAX_PER_KIND: number = 6;

/** The words around what was found, on each side, in the line under it. */
const AROUND: number = 48;

/** Without accents or case: "Café" is found by "cafe". */
const plain = (text: string): string =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const textOf = (value: string | null | undefined): string =>
  value ? richTextToPlain(value).replace(/\s+/g, " ").trim() : "";

/** Every word typed is somewhere in the text. */
const matches = (haystack: string, words: string[]): boolean => {
  const text: string = plain(haystack);

  return words.every((word: string) => text.includes(word));
};

/** The bit of a text around its first word found, to show under the title. */
const excerptOf = (text: string, words: string[]): string | null => {
  if (!text) {
    return null;
  }

  const at: number = Math.max(
    0,
    Math.min(
      ...words
        .map((word: string) => plain(text).indexOf(word))
        .filter((index: number) => index >= 0),
    ),
  );

  const start: number = Math.max(0, at - AROUND);
  const end: number = Math.min(text.length, at + AROUND * 2);

  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${
    end < text.length ? "…" : ""
  }`;
};

/** The name of a page as the menu shows it. */
const pageNameOf = (page: IStoreSitePage): string =>
  page.label?.trim() || page.title?.trim() || page.slug;

/**
 * Everything on the site that has every word typed: products (their name,
 * description, brand and colours), pages (their name and title) and the
 * sections the owner wrote (their headings and the texts of their items), as
 * far as the search was told to look. Hidden sections are left out.
 */
export const searchSite = (
  data: ISiteSearchData,
  query: string,
  scope: IStoreSiteSearchScope,
): TSiteSearchResults => {
  const words: string[] = plain(query).split(/\s+/).filter(Boolean);

  const found: TSiteSearchResults = { products: [], pages: [], sections: [] };

  if (plain(query).trim().length < SEARCH_MIN_LETTERS) {
    return found;
  }

  const home: string = sitePagePath(data.slug);

  const pathOf = (pageKey: string | null): string | null => {
    if (pageKey === null) {
      return home;
    }

    const page: IStoreSitePage | undefined = data.pages.find(
      (each: IStoreSitePage) => each.key === pageKey,
    );

    return page ? sitePagePath(data.slug, page.slug) : null;
  };

  if (scope.products) {
    found.products = data.products
      .filter((product: IPublicSiteProduct) =>
        matches(
          [
            product.name,
            textOf(product.description),
            product.brand ?? "",
            ...(product.colors ?? []),
          ].join(" "),
          words,
        ),
      )
      .slice(0, MAX_PER_KIND)
      .map((product: IPublicSiteProduct) => ({
        key: `product-${product._id}`,
        kind: "products" as const,
        title: product.name,
        detail: excerptOf(textOf(product.description), words),
        href: `${home}/${PRODUCT_PAGE_SLUG}/${encodeURIComponent(product._id)}`,
        imageUrl: product.mainUrl,
        productId: product._id,
        place: null,
      }));
  }

  if (scope.pages) {
    found.pages = data.pages
      .filter((page: IStoreSitePage) =>
        matches(
          [
            pageNameOf(page),
            page.title ?? "",
            textOf(page.intro),
            ...page.faq.map(
              (item) => `${item.question ?? ""} ${textOf(item.answer)}`,
            ),
          ].join(" "),
          words,
        ),
      )
      .slice(0, MAX_PER_KIND)
      .map((page: IStoreSitePage) => ({
        key: `page-${page.key}`,
        kind: "pages" as const,
        title: pageNameOf(page),
        detail: textOf(page.intro) || null,
        href: sitePagePath(data.slug, page.slug),
        imageUrl: null,
        productId: null,
        place: null,
      }));
  }

  if (scope.sections) {
    // The sections the owner placed, and the texts of the site itself.
    const texts: ISiteSearchText[] = [
      ...data.blocks
        .filter((block: IStoreSiteBlock) => block.isActive)
        .map((block: IStoreSiteBlock): ISiteSearchText => {
          const heading: string = [block.kicker, block.title, block.subtitle]
            .map(textOf)
            .filter(Boolean)
            .join(" · ");

          const items: string = block.items
            .map((item: IStoreSiteBlockItem) =>
              [item.title, item.subtitle, item.text].map(textOf).join(" "),
            )
            .join(" ");

          return {
            key: `section-${block.key}`,
            title: textOf(block.title) || textOf(block.kicker) || heading,
            text: `${heading} ${items}`.trim(),
            pageKey: block.pageKey,
          };
        }),
      ...data.texts,
    ];

    const seen: Set<string> = new Set();

    found.sections = texts
      .filter((text: ISiteSearchText) => {
        // The same words on the same page are found once.
        const id: string = `${text.pageKey ?? ""}|${plain(text.title)}|${plain(
          text.text,
        )}`;

        if (!text.title || !text.text || seen.has(id)) {
          return false;
        }

        seen.add(id);

        return matches(`${text.title} ${text.text}`, words);
      })
      .flatMap((text: ISiteSearchText): ISiteSearchResult[] => {
        const href: string | null = pathOf(text.pageKey);

        if (!href) {
          return [];
        }

        const page: IStoreSitePage | undefined = data.pages.find(
          (each: IStoreSitePage) => each.key === text.pageKey,
        );

        return [
          {
            key: text.key,
            kind: "sections",
            title: text.title,
            detail: excerptOf(text.text, words),
            href,
            imageUrl: null,
            productId: null,
            place: page ? pageNameOf(page) : null,
          },
        ];
      })
      .slice(0, MAX_PER_KIND);
  }

  return found;
};

/**
 * The texts the template draws from the site itself, for the search: the
 * entrance, the strip of phrases and the cards on the home, and the about on
 * its own page (or the home, without one).
 */
export const siteSearchTextsOf = (site: {
  hero?: {
    tagline?: string | null;
    title?: string | null;
    subtitle?: string | null;
  } | null;
  marquee?: { isActive?: boolean; items?: string[] } | null;
  sections?:
    | {
        key: string;
        title: string;
        description: string | null;
        isActive: boolean;
      }[]
    | null;
  about?: { title?: string | null; texts?: string[] } | null;
  pages: IStoreSitePage[];
}): ISiteSearchText[] => {
  const aboutPage: IStoreSitePage | undefined = site.pages.find(
    (page: IStoreSitePage) => page.type === StoreSitesEnum.SitePageType.ABOUT,
  );

  const hero: string = [site.hero?.tagline, site.hero?.subtitle]
    .map(textOf)
    .filter(Boolean)
    .join(" · ");

  return [
    {
      key: "site-hero",
      title: textOf(site.hero?.title) || textOf(site.hero?.tagline),
      text: `${textOf(site.hero?.title)} ${hero}`.trim(),
      pageKey: null,
    },
    ...(site.marquee?.isActive
      ? [
          {
            key: "site-marquee",
            title:
              (site.marquee.items ?? []).map(textOf).filter(Boolean)[0] ?? "",
            text: (site.marquee.items ?? []).map(textOf).join(" · "),
            pageKey: null,
          },
        ]
      : []),
    ...(site.sections ?? [])
      .filter((section) => section.isActive)
      .map((section) => ({
        key: `site-card-${section.key}`,
        title: textOf(section.title),
        text: `${textOf(section.title)} ${textOf(section.description)}`.trim(),
        pageKey: null,
      })),
    {
      key: "site-about",
      title: textOf(site.about?.title),
      text: `${textOf(site.about?.title)} ${(site.about?.texts ?? [])
        .map(textOf)
        .join(" ")}`.trim(),
      pageKey: aboutPage?.key ?? null,
    },
  ];
};
