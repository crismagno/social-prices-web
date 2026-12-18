"use client";

import { CSSProperties, ReactNode, useId, useState } from "react";

import { PlusOutlined } from "@ant-design/icons";

import { IStoreSiteBlockItem } from "../../../../shared/business/store-sites/store-site-blocks";
import StoreSitesEnum from "../../../../shared/business/store-sites/store-sites.enum";
import { getImageUrl } from "../../../../shared/utils/images/images-url";
import SiteButton from "./SiteButton";
import styles from "./SiteBlocks.module.css";
import { IBlockContext } from "./blockTypes";

interface Props {
  items: IStoreSiteBlockItem[];
  context: IBlockContext;
  /** The turn of its n-th question to come in; none where nothing comes in. */
  step?: (index: number) => CSSProperties;
  className?: string;
}

/**
 * Questions that open and close: one open at a time, the first one to begin
 * with. Opened, a question shows what was chosen for it: its words, an image
 * or a button. The same list in the questions section and on a free canvas.
 */
const FaqList = ({ items, context, step, className }: Props) => {
  const baseId: string = useId();
  const [openKey, setOpenKey] = useState<string | null>(items[0]?.key ?? null);

  const answerOf = (item: IStoreSiteBlockItem): ReactNode => {
    switch (item.answer) {
      case StoreSitesEnum.FaqAnswer.IMAGE:
        return item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={styles.faqImage}
            src={getImageUrl(item.imageUrl)}
            alt={item.title ?? ""}
            loading="lazy"
          />
        ) : null;
      case StoreSitesEnum.FaqAnswer.BUTTON:
        return (
          <div className={styles.faqButton}>
            <SiteButton button={item.button} context={context} />
          </div>
        );
      default:
        return <p>{item.text}</p>;
    }
  };

  return (
    <div className={`${styles.faq} ${className ?? ""}`}>
      {items.map((item: IStoreSiteBlockItem, index: number) => {
        const isOpen: boolean = openKey === item.key;
        const panelId: string = `${baseId}-${item.key}`;

        return (
          <div
            key={item.key}
            className={`${styles.faqItem} ${styles.item}`}
            data-open={isOpen}
            style={step?.(index)}
          >
            <button
              type="button"
              className={styles.faqQuestion}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenKey(isOpen ? null : item.key)}
            >
              <span>{item.title}</span>
              <PlusOutlined className={styles.faqIcon} />
            </button>
            <div id={panelId} className={styles.faqAnswer} role="region">
              <div>{answerOf(item)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FaqList;
