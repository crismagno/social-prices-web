import { Button, Descriptions, Drawer, Image, Tag, Tooltip } from "antd";

import { ExportOutlined } from "@ant-design/icons";

import RichTextView from "../../../../../components/common/RichText/RichTextView";
import { TagCategoriesCustomAntd } from "../../../../../components/common/TagCategoriesCustomAntd/TagCategoriesCustomAntd";
import { TagStoresCustomAntd } from "../../../../../components/common/TagStoresCustomAntd/TagStoresCustomAntd";
import YesNo from "../../../../../components/common/YesNo/YesNo";
import useLanguageData from "../../../../../data/context/language/useLanguageData";
import { ICategory } from "../../../../../shared/business/categories/categories.interface";
import {
  IProduct,
  yearRangeLabel,
} from "../../../../../shared/business/products/products.interface";
import { IStore } from "../../../../../shared/business/stores/stores.interface";
import Urls from "../../../../../shared/common/routes-app/routes-app";
import { getImageUrl } from "../../../../../shared/utils/images/images-url";
import ImagesEnum from "../../../../../shared/utils/images/images.enum";
import { formatToMoneyDecimal } from "../../../../../shared/utils/strings/string";

interface Props {
  /** The product to show; null keeps the drawer closed. */
  product: IProduct | null;
  stores: IStore[];
  categories: ICategory[];
  onClose: () => void;
}

const DRAWER_WIDTH_PX: number = 480;

/**
 * Read-only product details beside the sale being created, so the user can
 * check a product without leaving the form.
 */
export const ProductQuickViewDrawer: React.FC<Props> = ({
  product,
  stores,
  categories,
  onClose,
}) => {
  const { t } = useLanguageData();

  const renderContent = (productToShow: IProduct) => {
    const filesUrl: string[] = productToShow.filesUrl?.length
      ? productToShow.filesUrl
      : productToShow.mainUrl
      ? [productToShow.mainUrl]
      : [];

    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <Image.PreviewGroup>
            <div className="flex flex-wrap gap-2 shrink-0 max-w-44">
              {filesUrl.length ? (
                filesUrl.map((fileUrl: string, index: number) => (
                  <Image
                    key={fileUrl}
                    width={index === 0 ? 168 : 50}
                    height={index === 0 ? 168 : 50}
                    src={getImageUrl(fileUrl)}
                    alt={productToShow.name}
                    className="rounded-md object-cover"
                    fallback={ImagesEnum.FilesNames.DefaultProductImage}
                  />
                ))
              ) : (
                <Image
                  width={168}
                  height={168}
                  src={ImagesEnum.FilesNames.DefaultProductImage}
                  alt={productToShow.name}
                  className="rounded-md object-cover"
                  preview={false}
                />
              )}
            </div>
          </Image.PreviewGroup>

          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-lg font-semibold break-words">
              {productToShow.name}
            </span>

            <span className="text-xl font-bold text-green-600 dark:text-green-400 tabular-nums">
              {formatToMoneyDecimal(productToShow.price ?? 0)}
            </span>

            <div>
              <Tag color={productToShow.quantity > 0 ? "success" : "error"}>
                {t("sales.stock")}: {productToShow.quantity}
              </Tag>
            </div>
          </div>
        </div>

        <Descriptions bordered column={1} size="small">
          <Descriptions.Item label={t("products.barcode")}>
            {productToShow.barcode || "-"}
          </Descriptions.Item>

          <Descriptions.Item label={t("products.sku")}>
            {productToShow.sku || "-"}
          </Descriptions.Item>

          <Descriptions.Item label={t("products.brand")}>
            {productToShow.brand || "-"}
          </Descriptions.Item>

          <Descriptions.Item label={t("products.yearRange")}>
            {yearRangeLabel(productToShow.yearRange) || "-"}
          </Descriptions.Item>

          <Descriptions.Item label={t("products.location")}>
            {productToShow.location || "-"}
          </Descriptions.Item>

          <Descriptions.Item label={t("products.isActive")}>
            <Tag color={productToShow.isActive ? "green" : "red"}>
              <YesNo isTrue={productToShow.isActive} />
            </Tag>
          </Descriptions.Item>

          <Descriptions.Item label={t("products.categories")}>
            <div className="flex flex-wrap gap-1">
              <TagCategoriesCustomAntd
                categories={categories}
                categoriesIds={productToShow.categoriesIds}
                useTag
              />
            </div>
          </Descriptions.Item>

          <Descriptions.Item label={t("products.stores")}>
            <div className="flex flex-wrap gap-1">
              <TagStoresCustomAntd
                stores={stores}
                storeIds={productToShow.storeIds}
                useTag
              />
            </div>
          </Descriptions.Item>

          <Descriptions.Item label={t("common.description")}>
            {productToShow.description ? (
              <RichTextView value={productToShow.description} />
            ) : (
              "-"
            )}
          </Descriptions.Item>

          <Descriptions.Item label={t("common.details")}>
            {productToShow.details ? (
              <RichTextView value={productToShow.details} />
            ) : (
              "-"
            )}
          </Descriptions.Item>
        </Descriptions>
      </div>
    );
  };

  return (
    <Drawer
      title={t("products.productDetails")}
      open={!!product}
      onClose={onClose}
      width={DRAWER_WIDTH_PX}
      styles={{ wrapper: { maxWidth: "100vw" } }}
      destroyOnClose
      extra={
        product && (
          // The full page opens in a new tab, so the sale is not lost.
          <Tooltip title={t("products.goToProduct")}>
            <Button
              type="text"
              href={Urls.PRODUCT.replace(":productId", product._id)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("products.goToProduct")}
              icon={<ExportOutlined />}
            />
          </Tooltip>
        )
      }
    >
      {product && renderContent(product)}
    </Drawer>
  );
};
