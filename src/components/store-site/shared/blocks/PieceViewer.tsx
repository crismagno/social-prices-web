"use client";

import SiteViewer from "../SiteViewer";
import { IBlockProps } from "./blockTypes";

/**
 * A 3D showcase section: what the owner chose to show, to be turned by the
 * visitor, under the section's own heading.
 */
const PieceViewer = ({ block, step }: IBlockProps) => {
  if (!block.settings.viewer) {
    return null;
  }

  return (
    <div style={step(0)}>
      <SiteViewer viewer={block.settings.viewer} />
    </div>
  );
};

export default PieceViewer;
