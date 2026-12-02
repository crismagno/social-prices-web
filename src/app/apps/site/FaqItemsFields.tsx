"use client";

import { Button, Card, Space } from "antd";

import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  PlusOutlined,
} from "@ant-design/icons";

import useLanguageData from "../../../data/context/language/useLanguageData";
import {
  IStoreSiteBlockItem,
  maxItemsOf,
  newBlockItem,
} from "../../../shared/business/store-sites/store-site-blocks";
import { IStoreSitePage } from "../../../shared/business/store-sites/store-site-pages";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import BlockItemFields from "./BlockItemFields";

interface Props {
  storeId: string;
  /** Where a button can lead. */
  pages: IStoreSitePage[];
  /** Applied to the questions as they are then: an upload may finish later. */
  onChange: (
    change: (items: IStoreSiteBlockItem[]) => IStoreSiteBlockItem[],
  ) => void;
  items: IStoreSiteBlockItem[];
}

const FAQ = StoreSitesEnum.BlockType.FAQ;

/**
 * The questions of a canvas element: the same fields as those of the
 * questions section, to add, order and remove.
 */
const FaqItemsFields = ({ items, storeId, pages, onChange }: Props) => {
  const { t } = useLanguageData();

  const max: number = maxItemsOf(FAQ);

  const move = (from: number, to: number): void =>
    onChange((current) => {
      const next: IStoreSiteBlockItem[] = [...current];

      next.splice(to, 0, next.splice(from, 1)[0]);

      return next;
    });

  return (
    <Space direction="vertical" style={{ width: "100%" }} size={10}>
      {items.map((item: IStoreSiteBlockItem, index: number) => (
        <Card
          key={item.key}
          size="small"
          title={`${t("storeSite.editor.blocks.item")} ${index + 1}`}
          extra={
            <Space size={2}>
              <Button
                type="text"
                size="small"
                icon={<ArrowUpOutlined />}
                disabled={index === 0}
                aria-label={t("storeSite.editor.moveUp")}
                onClick={() => move(index, index - 1)}
              />
              <Button
                type="text"
                size="small"
                icon={<ArrowDownOutlined />}
                disabled={index === items.length - 1}
                aria-label={t("storeSite.editor.moveDown")}
                onClick={() => move(index, index + 1)}
              />
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                aria-label={t("storeSite.editor.remove")}
                onClick={() =>
                  onChange((current) =>
                    current.filter(
                      (each: IStoreSiteBlockItem) => each.key !== item.key,
                    ),
                  )
                }
              />
            </Space>
          }
        >
          <BlockItemFields
            type={FAQ}
            item={item}
            storeId={storeId}
            pages={pages}
            onChange={(patch) =>
              onChange((current) =>
                current.map((each: IStoreSiteBlockItem) =>
                  each.key === item.key ? { ...each, ...patch } : each,
                ),
              )
            }
          />
        </Card>
      ))}
      <Button
        block
        type="dashed"
        icon={<PlusOutlined />}
        disabled={items.length >= max}
        onClick={() => onChange((current) => [...current, newBlockItem(FAQ)])}
      >
        {t("storeSite.editor.blocks.addItem")} ({items.length}/{max})
      </Button>
    </Space>
  );
};

export default FaqItemsFields;
