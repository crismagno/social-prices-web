"use client";

import StoreSitesEnum from "../../../../shared/business/store-sites/store-sites.enum";
import SiteSearch from "../SiteSearch";
import { IBlockProps } from "./blockTypes";
import styles from "./PieceSearch.module.css";

/**
 * A search section: a search over the whole site, as the owner styled it,
 * under the section's own heading.
 */
const PieceSearch = ({ block, step }: IBlockProps) => {
  if (!block.settings.search) {
    return null;
  }

  return (
    <div
      className={`${styles.piece} ${
        block.settings.align === StoreSitesEnum.SectionAlign.CENTER
          ? styles.center
          : ""
      }`}
      style={step(0)}
    >
      <SiteSearch search={block.settings.search} className={styles.search} />
    </div>
  );
};

export default PieceSearch;
