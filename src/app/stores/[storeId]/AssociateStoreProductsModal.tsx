"use client";

import { Key, useState } from "react";

import { App, Button, Image, Modal, Tag } from "antd";
import { includes } from "lodash";

import { PlusOutlined } from "@ant-design/icons";

import handleClientError from "../../../components/common/HandleClientError/HandleClientError";
import TableCustomAntd2 from "../../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import useLanguageData from "../../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import { IProduct } from "../../../shared/business/products/products.interface";
import { getImageUrl } from "../../../shared/utils/images/images-url";
import ImagesEnum from "../../../shared/utils/images/images.enum";
import { formatToMoneyDecimal } from "../../../shared/utils/strings/string";
import { createTableState } from "../../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../../shared/utils/table/table-state.interface";
import { useFindProductsByUserTableState } from "../../products/useFindProductsByUserTableState";

interface Props {
  storeId: string;
  isOpen: boolean;
  onClose: () => void;
  /** Called after products were added to the store. */
  onAssociated: () => void | Promise<void>;
}

const MODAL_WIDTH_PX: number = 720;

/** Picks, among all the user's products, the ones to add to a store. */
export const AssociateStoreProductsModal: React.FC<Props> = (props) => {
  const { t } = useLanguageData();

  return (
    <Modal
      title={t("stores.associateProductsTitle")}
      open={props.isOpen}
      onCancel={props.onClose}
      width={MODAL_WIDTH_PX}
      footer={null}
      // The content only exists while open, so each opening starts clean and
      // nothing is fetched before it is needed.
      destroyOnClose
    >
      <AssociateStoreProducts {...props} />
    </Modal>
  );
};

const AssociateStoreProducts: React.FC<Props> = ({
  storeId,
  onClose,
  onAssociated,
}) => {
  const { t } = useLanguageData();

  const { message } = App.useApp();

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<IProduct> | undefined
  >(createTableState({ sort: { field: "name", order: "ascend" } }));

  const { products, total, isLoading } =
    useFindProductsByUserTableState(tableStateRequest);

  const [selectedProductIds, setSelectedProductIds] = useState<Key[]>([]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const isInStore = (product: IProduct): boolean =>
    includes(product.storeIds, storeId);

  const handleAssociate = async () => {
    try {
      setIsSubmitting(true);

      await serviceMethodsInstance.productsServiceMethods.updateProductsStore({
        storeId,
        productIds: selectedProductIds as string[],
        isAssociated: true,
      });

      message.success(t("stores.productsAssociated"));

      await onAssociated();

      onClose();
    } catch (error) {
      handleClientError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <TableCustomAntd2<IProduct>
        rowKey={"_id"}
        size="small"
        dataSource={products}
        loading={isLoading}
        tableStateRequest={tableStateRequest}
        setTableStateRequest={setTableStateRequest}
        total={total}
        search={{ placeholder: t("products.searchProducts") }}
        rowSelection={{
          selectedRowKeys: selectedProductIds,
          preserveSelectedRowKeys: true,
          onChange: setSelectedProductIds,
          getCheckboxProps: (product: IProduct) => ({
            disabled: isInStore(product),
          }),
        }}
        columns={[
          {
            title: t("sales.product"),
            dataIndex: "name",
            key: "name",
            sorter: true,
            render: (_: unknown, product: IProduct) => (
              <div className="flex items-center gap-3">
                <Image
                  width={40}
                  height={40}
                  src={
                    product.filesUrl?.length
                      ? getImageUrl(product.filesUrl[0])
                      : ImagesEnum.FilesNames.DefaultProductImage
                  }
                  alt=""
                  className="rounded-md object-cover"
                  rootClassName="shrink-0"
                  fallback={ImagesEnum.FilesNames.DefaultProductImage}
                  preview={false}
                />

                <div className="flex flex-col min-w-0">
                  <span className="font-medium break-words">
                    {product.name}
                  </span>

                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {[product.sku, product.barcode].filter(Boolean).join(" · ")}
                  </span>
                </div>
              </div>
            ),
          },
          {
            title: t("common.price"),
            dataIndex: "price",
            key: "price",
            sorter: true,
            align: "right",
            render: (price: number) => formatToMoneyDecimal(price ?? 0),
          },
          {
            key: "inStore",
            align: "right",
            render: (_: unknown, product: IProduct) =>
              isInStore(product) && (
                <Tag color="green" className="m-0">
                  {t("stores.alreadyInStore")}
                </Tag>
              ),
          },
        ]}
      />

      <div className="flex justify-end gap-2 mt-3">
        <Button onClick={onClose} disabled={isSubmitting}>
          {t("common.cancel")}
        </Button>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          disabled={!selectedProductIds.length}
          loading={isSubmitting}
          onClick={handleAssociate}
        >
          {t("stores.associateProducts")}
          {selectedProductIds.length ? ` (${selectedProductIds.length})` : ""}
        </Button>
      </div>
    </div>
  );
};
