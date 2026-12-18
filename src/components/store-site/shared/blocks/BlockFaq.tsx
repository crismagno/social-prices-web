"use client";

import FaqList from "./FaqList";
import { IBlockProps } from "./blockTypes";

/** Questions and answers: one open at a time, the first one to begin with. */
const BlockFaq = ({ block, step, context }: IBlockProps) => (
  <FaqList items={block.items} step={step} context={context} />
);

export default BlockFaq;
