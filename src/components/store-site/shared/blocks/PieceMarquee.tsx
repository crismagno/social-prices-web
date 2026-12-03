"use client";

import {
  IStoreSiteBlock,
  IStoreSiteBlockItem,
} from "../../../../shared/business/store-sites/store-site-blocks";
import { siteMarqueeStyleOf } from "../../../../shared/business/store-sites/store-site-marquee-style";
import StoreSitesEnum from "../../../../shared/business/store-sites/store-sites.enum";
import { getImageUrl } from "../../../../shared/utils/images/images-url";
import styles from "./PieceMarquee.module.css";
import SiteButton from "./SiteButton";
import { IBlockContext } from "./blockTypes";

// How many items a strip needs, at the least, to fill a wide screen.
const MIN_ITEMS_ACROSS: number = 6;

const hasText = (value: string | null): boolean => !!value?.trim();

/** The items of a strip that have something to show. */
const shownItemsOf = (block: IStoreSiteBlock): IStoreSiteBlockItem[] =>
  block.items.filter(
    (item: IStoreSiteBlockItem) =>
      hasText(item.title) ||
      hasText(item.text) ||
      !!item.imageUrl ||
      !!item.button,
  );

/**
 * Whether a strip has more than phrases: a picture, a description or a
 * button on any of them. Then it is drawn here, the same in every template,
 * instead of the template's own strip of words.
 */
export const isRichMarquee = (block: IStoreSiteBlock): boolean =>
  block.type === StoreSitesEnum.BlockType.MARQUEE &&
  block.settings.isOwn === true &&
  block.items.some(
    (item: IStoreSiteBlockItem) =>
      hasText(item.text) || !!item.imageUrl || !!item.button,
  );

interface Props {
  block: IStoreSiteBlock;
  context: IBlockContext;
}

/**
 * A strip of items running by: each a picture, a phrase, a description and a
 * button, whichever it has. It stops under the pointer or the keyboard, so
 * its words can be read and its buttons pressed.
 */
const PieceMarquee = ({ block, context }: Props) => {
  const items: IStoreSiteBlockItem[] = shownItemsOf(block);

  if (!items.length) {
    return null;
  }

  const { separator, itemLayout } = siteMarqueeStyleOf(block.settings.marquee);

  // Two equal halves, each wide enough to fill the screen: the track runs
  // half of its width and starts over unseen.
  const copies: number = Math.ceil(MIN_ITEMS_ACROSS / items.length) * 2;

  return (
    <div className={styles.strip} data-layout={itemLayout}>
      <div className={styles.track}>
        {Array.from({ length: copies }).map((_, copy: number) => (
          <div
            key={copy}
            className={styles.copy}
            // Only the first copy is the content: the others are its echo,
            // out of reach of the keyboard and of screen readers.
            aria-hidden={copy > 0 || undefined}
            {...(copy > 0 ? { inert: "" } : {})}
          >
            {items.map((item: IStoreSiteBlockItem) => (
              <div key={item.key} className={styles.item}>
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className={styles.image}
                    src={getImageUrl(item.imageUrl)}
                    alt={hasText(item.title) ? "" : (item.text ?? "")}
                    loading="lazy"
                  />
                )}
                {/* The words and the button go together: beside each other,
                    or one over the other, as the layout says. */}
                {(hasText(item.title) || hasText(item.text) || item.button) && (
                  <span className={styles.body}>
                    {(hasText(item.title) || hasText(item.text)) && (
                      <span className={styles.words}>
                        {hasText(item.title) && (
                          <span className={styles.title}>{item.title}</span>
                        )}
                        {hasText(item.text) && (
                          <span className={styles.text}>{item.text}</span>
                        )}
                      </span>
                    )}
                    {item.button && (
                      <SiteButton
                        className={styles.button}
                        button={item.button}
                        context={context}
                      />
                    )}
                  </span>
                )}
                {separator && (
                  <span className={styles.separator} aria-hidden="true">
                    {separator}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieceMarquee;
