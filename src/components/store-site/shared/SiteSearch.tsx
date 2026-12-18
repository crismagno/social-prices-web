"use client";

import {
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { CloseOutlined, SearchOutlined } from "@ant-design/icons";

import { IStoreSiteSearch } from "../../../shared/business/store-sites/store-site-search";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import FeatureIcon from "./blocks/FeatureIcon";
import { cssUrl } from "./site-format";
import {
  ISiteSearchData,
  ISiteSearchResult,
  SEARCH_MIN_LETTERS,
  SiteSearchContext,
  TSiteSearchKind,
  TSiteSearchResults,
  searchSite,
} from "./site-search";
import styles from "./SiteSearch.module.css";
import useSiteT from "./useSiteT";

interface Props {
  search: IStoreSiteSearch;
  className?: string;
  /** It takes the whole of the box it is in (an element of a free canvas). */
  isFill?: boolean;
}

const KINDS: TSiteSearchKind[] = ["products", "pages", "sections"];

/** Where the results float under a field: measured from the field itself. */
interface IPlace {
  top: number;
  left: number;
  width: number;
}

/**
 * A search over the whole site, as the owner styled it: a field that is
 * always there, or an icon that opens one over the page. What it finds is
 * shown kind by kind; a product opens, a page or a section is gone to. The
 * results float at the root of the site, so nothing it sits in can cut them.
 */
const SiteSearch = ({ search, className, isFill = false }: Props) => {
  const t = useSiteT();
  const data: ISiteSearchData | null = useContext(SiteSearchContext);

  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [root, setRoot] = useState<Element | null>(null);
  const [query, setQuery] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [place, setPlace] = useState<IPlace | null>(null);

  const isIcon: boolean = search.mode === StoreSitesEnum.SearchMode.ICON;

  useEffect(() => {
    setRoot(anchorRef.current?.closest("[data-site-root]") ?? document.body);
  }, []);

  // Escape closes it, wherever the focus is.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const close = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", close);

    return () => window.removeEventListener("keydown", close);
  }, [isOpen]);

  // A press outside the field and its results closes them.
  useEffect(() => {
    if (!isOpen || isIcon) {
      return;
    }

    const outside = (event: globalThis.MouseEvent): void => {
      const target = event.target as Node;

      if (
        !anchorRef.current?.contains(target) &&
        !dropdownRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", outside);

    return () => document.removeEventListener("mousedown", outside);
  }, [isOpen, isIcon]);

  // Under a field the results follow it while the page scrolls or resizes.
  useEffect(() => {
    if (!isOpen || isIcon) {
      return;
    }

    const measure = (): void => {
      const box: DOMRect | undefined =
        anchorRef.current?.getBoundingClientRect();

      if (box) {
        setPlace({
          top: box.bottom + 8,
          left: box.left,
          width: Math.max(box.width, 280),
        });
      }
    };

    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);

    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [isOpen, isIcon]);

  // An icon that opens the field: the field takes the focus at once.
  useEffect(() => {
    if (isOpen && isIcon) {
      inputRef.current?.focus();
    }
  }, [isOpen, isIcon]);

  const results: TSiteSearchResults | null = useMemo(
    () => (data ? searchSite(data, query, search.scope) : null),
    [data, query, search.scope],
  );

  const count: number = results
    ? KINDS.reduce(
        (total: number, kind: TSiteSearchKind) => total + results[kind].length,
        0,
      )
    : 0;

  // The owner's look, as variables the stylesheet reads.
  const look = {
    "--search-bg": search.background ?? undefined,
    "--search-text": search.textColor ?? undefined,
    "--search-icon": search.iconColor ?? undefined,
    "--search-border": search.borderColor ?? undefined,
    "--search-border-w": `${search.borderWidth}px`,
    "--search-radius":
      search.radius === null ? undefined : `${search.radius}px`,
    "--search-width": search.width === null ? undefined : `${search.width}px`,
    "--search-results-bg": search.resultsBackground ?? undefined,
  } as CSSProperties;

  const shared = {
    "data-size": search.size,
    "data-shadow": search.shadow,
  };

  const icon: ReactNode = search.icon ? (
    <FeatureIcon icon={search.icon} />
  ) : (
    <SearchOutlined />
  );

  const placeholder: string =
    search.placeholder?.trim() || t("storeSite.public.search.placeholder");

  const open = (result: ISiteSearchResult) => (event: MouseEvent) => {
    // In the editor nothing found leads anywhere.
    if (data?.isPreview) {
      event.preventDefault();

      return;
    }

    if (result.productId && data?.onProductOpen) {
      event.preventDefault();
      data.onProductOpen(result.productId);
    }

    setIsOpen(false);
  };

  const field = (isInOverlay: boolean): ReactNode => (
    <div
      className={styles.field}
      data-icon-end={
        search.iconPosition === StoreSitesEnum.SearchIconPosition.END ||
        undefined
      }
      {...shared}
      style={isInOverlay ? undefined : look}
    >
      {search.isIconVisible && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <input
        ref={inputRef}
        className={styles.input}
        type="search"
        value={query}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === "Enter") {
            const first: ISiteSearchResult | undefined = results
              ? KINDS.flatMap((kind: TSiteSearchKind) => results[kind])[0]
              : undefined;

            if (first && !data?.isPreview) {
              if (first.productId && data?.onProductOpen) {
                data.onProductOpen(first.productId);
                setIsOpen(false);
              } else {
                window.location.href = first.href;
              }
            }
          }
        }}
      />
      {query && (
        <button
          type="button"
          className={styles.clear}
          aria-label={t("storeSite.public.search.clear")}
          onClick={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
        >
          <CloseOutlined />
        </button>
      )}
    </div>
  );

  const list: ReactNode =
    query.trim().length < SEARCH_MIN_LETTERS ? (
      <p className={styles.note}>
        {t("storeSite.public.search.hint", { count: SEARCH_MIN_LETTERS })}
      </p>
    ) : count === 0 || !results ? (
      <p className={styles.note}>
        {t("storeSite.public.search.empty", { query: query.trim() })}
      </p>
    ) : (
      KINDS.filter((kind: TSiteSearchKind) => results[kind].length > 0).map(
        (kind: TSiteSearchKind) => (
          <div key={kind} className={styles.group}>
            <p className={styles.groupTitle}>
              {t(`storeSite.public.search.kinds.${kind}`)}
            </p>
            {results[kind].map((result: ISiteSearchResult) => (
              <a
                key={result.key}
                className={styles.result}
                href={result.href}
                onClick={open(result)}
              >
                {kind === "products" && (
                  <span
                    className={styles.thumb}
                    style={{ backgroundImage: cssUrl(result.imageUrl) }}
                    aria-hidden="true"
                  />
                )}
                <span className={styles.resultText}>
                  <strong>{result.title}</strong>
                  {result.detail && <small>{result.detail}</small>}
                </span>
                {kind === "sections" && (
                  <span className={styles.place}>
                    {result.place ?? t("storeSite.public.search.home")}
                  </span>
                )}
              </a>
            ))}
          </div>
        ),
      )
    );

  const panel: ReactNode =
    isOpen && root
      ? createPortal(
          isIcon ? (
            <div
              className={styles.overlay}
              data-site-search=""
              role="dialog"
              aria-label={placeholder}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setIsOpen(false);
                }
              }}
            >
              <div className={styles.sheet} {...shared} style={look}>
                <div className={styles.sheetHead}>
                  {field(true)}
                  <button
                    type="button"
                    className={styles.close}
                    aria-label={t("storeSite.public.search.close")}
                    onClick={() => setIsOpen(false)}
                  >
                    <CloseOutlined />
                  </button>
                </div>
                <div className={styles.results}>{list}</div>
              </div>
            </div>
          ) : (
            place && (
              <>
                <div
                  ref={dropdownRef}
                  className={`${styles.dropdown} ${styles.results}`}
                  data-site-search=""
                  {...shared}
                  style={{
                    ...look,
                    top: place.top,
                    left: place.left,
                    width: place.width,
                  }}
                >
                  {list}
                </div>
              </>
            )
          ),
          root,
        )
      : null;

  return (
    <div
      ref={anchorRef}
      className={`${styles.search} ${className ?? ""}`}
      data-fill={isFill || undefined}
      data-site-search=""
    >
      {isIcon ? (
        <button
          type="button"
          className={styles.trigger}
          {...shared}
          style={look}
          aria-label={placeholder}
          aria-expanded={isOpen}
          onClick={() => setIsOpen(true)}
        >
          {icon}
        </button>
      ) : (
        field(false)
      )}
      {panel}
    </div>
  );
};

export default SiteSearch;
