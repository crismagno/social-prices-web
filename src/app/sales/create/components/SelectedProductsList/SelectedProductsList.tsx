import { Card, Col, Empty, Image, Row, Tooltip } from "antd";
import { find } from "lodash";
import { Control, UseFormSetValue, UseFormWatch } from "react-hook-form";

import {
  CheckCircleTwoTone,
  CloseCircleTwoTone,
  ProfileOutlined,
  QuestionCircleTwoTone,
} from "@ant-design/icons";

import ButtonCommon from "../../../../../components/common/ButtonCommon/ButtonCommon";
import { IconTrash } from "../../../../../components/common/icons/icons";
import { CheckboxCustomAntd } from "../../../../../components/custom/antd/CheckboxCustomAntd/CheckboxCustomAntd";
import { InputNumberCustomAntd } from "../../../../../components/custom/antd/InputNumberCustomAntd/InputNumberCustomAntd";
import useLanguageData from "../../../../../data/context/language/useLanguageData";
import SalesEnum from "../../../../../shared/business/sales/sales.enum";
import { IStore } from "../../../../../shared/business/stores/stores.interface";
import { getImageUrl } from "../../../../../shared/utils/images/images-url";
import ImagesEnum from "../../../../../shared/utils/images/images.enum";
import {
  formatterMoney,
  formatToMoneyDecimal,
  parserMoney,
} from "../../../../../shared/utils/strings/string";
import {
  TFormSchema,
  TSaleStoreFormSchema,
  TSaleStoreProductFormSchema,
} from "../../page";
import { EditSelectedProductNoteButton } from "./EditSelectedProductNoteButton";
import { ISuggestedSaleCharges } from "../../useSuggestedSaleCharges";
import { SaleAmountNoteRow } from "./SaleAmountNoteRow";
import { ISuggestedSaleDiscount } from "../../useSuggestedSaleDiscount";
import { SalePromoCodeRow } from "./SalePromoCodeRow";

interface Props {
  stores: IStore[];
  control: Control<TFormSchema>;
  watch: UseFormWatch<TFormSchema>;
  setValue: UseFormSetValue<TFormSchema>;
  handleRemoveAllProduct: () => void;
  handleRemoveAllProductByStore: (storeId: string) => void;
  handleRemoveProduct: (storeId: string, indexToRemove: number) => void;
  subtotal: number;
  quantity: number;
  totalFinal: number;
  totalAfterDiscount: number;
  suggestedDiscount: ISuggestedSaleDiscount;
  suggestedCharges: ISuggestedSaleCharges;
}

export const SelectedProductsList: React.FC<Props> = ({
  stores,
  control,
  watch,
  setValue,
  handleRemoveAllProduct,
  handleRemoveAllProductByStore,
  handleRemoveProduct,
  subtotal,
  quantity,
  totalFinal,
  totalAfterDiscount,
  suggestedDiscount,
  suggestedCharges,
}) => {
  const { t } = useLanguageData();

  let saleStores: TSaleStoreFormSchema[] = watch("saleStores");

  let deliveryType: string = watch("deliveryType");

  const renderStoresProducts = () => {
    if (!saleStores?.length) {
      return <Empty />;
    }

    const storesProductsElements: JSX.Element[] = saleStores.map(
      (saleStore: TSaleStoreFormSchema, indexSaleStore: number) => {
        const store: IStore | undefined = find(stores, {
          _id: saleStore.storeId,
        });

        return (
          <div key={store?._id} className="my-2">
            <div
              className={`flex items-center border-b-2 border-slate-100 mb-1 w-full`}
            >
              <label className="my-2 text-lg font-semibold mr-2">
                <Tooltip title={t("stores.storeName")}>
                  {store?.name ?? ""}
                </Tooltip>
              </label>

              {saleStore.products.length > 1 ? (
                <Tooltip title={t("sales.removeAllProductsByStore")}>
                  <ButtonCommon
                    onClick={() =>
                      handleRemoveAllProductByStore(saleStore.storeId)
                    }
                    color="transparent"
                    className="rounded-r-full rounded-l-full shadow-none"
                  >
                    {IconTrash("w-3 h-3 text-red-500 hover:text-red-600")}
                  </ButtonCommon>
                </Tooltip>
              ) : null}
            </div>

            <Row
              gutter={[2, 2]}
              className="p-1 px-2 bg-zinc-50 text-black font-semibold dark:bg-ink-900 dark:text-ink-100"
            >
              <Col xs={1}>
                <Tooltip title={t("sales.markProductAsCompleted")}>
                  <CheckCircleTwoTone
                    twoToneColor={["green", "yellow"]}
                    style={{ fontSize: 18 }}
                  />
                </Tooltip>
              </Col>
              <Col xs={1}>
                <Tooltip title={t("sales.markProductAsValid")}>
                  <CloseCircleTwoTone
                    twoToneColor={["red", "orange"]}
                    style={{ fontSize: 18 }}
                  />
                </Tooltip>
              </Col>
              <Col xs={9}>{t("products.product")}</Col>
              <Col xs={3}>{t("common.quantity")}</Col>
              <Col xs={4}>{t("common.price")}</Col>
              <Col xs={3} className="text-center">
                {t("common.total")}
              </Col>
              <Col xs={2}>{t("common.actions")}</Col>
            </Row>

            {saleStore.products?.map(
              (
                saleStoreProduct: TSaleStoreProductFormSchema,
                indexSaleStoreProduct: number,
              ) => {
                const fileUrl: string = saleStoreProduct.fileUrl
                  ? getImageUrl(saleStoreProduct.fileUrl)
                  : ImagesEnum.FilesNames.DefaultProductImage;

                const quantity: number =
                  saleStores[indexSaleStore].products[indexSaleStoreProduct]
                    .quantity;

                const price: number =
                  saleStores[indexSaleStore].products[indexSaleStoreProduct]
                    .price;

                const total: number = quantity * price;

                let rowBackgroundColor: string = "bg-white dark:bg-transparent";

                if (!saleStoreProduct.isValid) {
                  rowBackgroundColor = "bg-red-100 dark:bg-red-500/15";
                } else if (saleStoreProduct.isCompleted) {
                  rowBackgroundColor = "bg-green-100 dark:bg-green-500/15";
                }

                return (
                  <Row
                    gutter={[2, 2]}
                    key={`${saleStoreProduct.productId}-${indexSaleStoreProduct}`}
                    className={`border-b border-slate-100 p-2 ${rowBackgroundColor}`}
                  >
                    <Col xs={1}>
                      <Tooltip title={t("sales.isCompleted")}>
                        <CheckboxCustomAntd
                          controller={{
                            control,
                            name: `saleStores.${indexSaleStore}.products.${indexSaleStoreProduct}.isCompleted`,
                          }}
                        />
                      </Tooltip>
                    </Col>

                    <Col xs={1}>
                      <Tooltip title={t("sales.isValid")}>
                        <CheckboxCustomAntd
                          controller={{
                            control,
                            name: `saleStores.${indexSaleStore}.products.${indexSaleStoreProduct}.isValid`,
                          }}
                        />
                      </Tooltip>
                    </Col>

                    <Col xs={9}>
                      <div className="flex items-center">
                        <div className="mr-2">
                          <Image
                            key={`${fileUrl}-${Date.now()}`}
                            width={30}
                            height={30}
                            src={fileUrl}
                            alt="mainUrl"
                            className="rounded-full"
                            fallback={ImagesEnum.FilesNames.DefaultProductImage}
                          />
                        </div>

                        <div className="flex flex-col">
                          <span className="text-base">
                            {saleStoreProduct.name}
                          </span>

                          <span className="text-xs">
                            {`${t("products.barcode")}: ${saleStoreProduct.barcode}`}
                          </span>

                          <span className="text-xs">
                            {`${t("products.sku")}: ${saleStoreProduct.sku || ""}`}
                          </span>
                        </div>
                      </div>
                    </Col>

                    <Col xs={3} className="flex items-center justify-center">
                      <InputNumberCustomAntd
                        min={1}
                        controller={{
                          control,
                          name: `saleStores.${indexSaleStore}.products.${indexSaleStoreProduct}.quantity`,
                        }}
                      />
                    </Col>

                    <Col xs={4} className="flex items-center justify-center">
                      <InputNumberCustomAntd
                        formatter={formatterMoney}
                        parser={parserMoney}
                        min={0}
                        controller={{
                          control,
                          name: `saleStores.${indexSaleStore}.products.${indexSaleStoreProduct}.price`,
                        }}
                      />
                    </Col>

                    <Col xs={3} className="flex items-center justify-center">
                      <label className="font-semibold">
                        {formatToMoneyDecimal(total)}
                      </label>
                    </Col>

                    <Col xs={2} className="flex items-center justify-center">
                      <Tooltip title={t("sales.removeProduct")}>
                        <ButtonCommon
                          onClick={() =>
                            handleRemoveProduct(
                              saleStore.storeId,
                              indexSaleStoreProduct,
                            )
                          }
                          color="transparent"
                          className="rounded-r-full rounded-l-full shadow-none"
                        >
                          {IconTrash("w-3 h-3 text-red-500 hover:text-red-600")}
                        </ButtonCommon>
                      </Tooltip>

                      <EditSelectedProductNoteButton
                        saleStoreProduct={watch(
                          `saleStores.${indexSaleStore}.products.${indexSaleStoreProduct}`,
                        )}
                        onConfirmNote={(note: string | null) => {
                          setValue(
                            `saleStores.${indexSaleStore}.products.${indexSaleStoreProduct}.note`,
                            note,
                          );
                        }}
                      />
                    </Col>
                  </Row>
                );
              },
            )}
          </div>
        );
      },
    );

    return storesProductsElements;
  };

  return (
    <Card
      title={
        <div className="flex items-center gap-2">
          <ProfileOutlined className="text-amber-500" />
          <span className="font-semibold">{t("sales.cart")}</span>
          <Tooltip title={t("sales.selectedProductsTooltip")}>
            <QuestionCircleTwoTone />
          </Tooltip>
        </div>
      }
      extra={
        saleStores?.length > 1 ? (
          <Tooltip title={t("sales.removeAllProducts")}>
            <ButtonCommon
              onClick={handleRemoveAllProduct}
              color="transparent"
              className="rounded-r-full rounded-l-full shadow-none"
            >
              {IconTrash("w-3 h-3 text-red-500 hover:text-red-600")}
            </ButtonCommon>
          </Tooltip>
        ) : null
      }
      className="flex-1 border-l-4 border-l-amber-500"
    >
      {/* A long cart scrolls inside the card instead of running over the
          totals and the cards below. */}
      <div
        className="overflow-y-auto overflow-x-hidden pr-1 [scrollbar-width:thin]"
        style={{ maxHeight: 878 }}
      >
        {renderStoresProducts()}
      </div>

      {/* Summary totals */}
      <div className="mt-5">
        {/* Subtotal */}
        <Row className="p-2 px-4 bg-zinc-100 text-black font-bold dark:bg-ink-900 dark:text-ink-100">
          <Col xs={4}>{t("common.subtotal")}:</Col>

          <Col xs={17} className="text-end">
            <Tooltip title={t("sales.sumAllPricesProducts")} className="mr-4">
              {formatToMoneyDecimal(subtotal)}
            </Tooltip>
          </Col>
        </Row>

        <SalePromoCodeRow
          control={control}
          suggestedDiscount={suggestedDiscount}
        />

        <SaleAmountNoteRow
          control={control}
          name="discount"
          label={t("common.discount")}
          amountLabel={t("sales.discountAmount")}
          max={subtotal}
        />

        {/* Total Discount */}
        <Row className="p-2 px-4 bg-zinc-100 text-black font-bold dark:bg-ink-900 dark:text-ink-100">
          <Col flex="none" className="whitespace-nowrap">
            {t("sales.subtotalAfterDiscount")}
          </Col>

          <Col flex="auto" className="text-end">
            <Tooltip title={t("sales.sumTotalAfterDiscounts")} className="mr-4">
              - {formatToMoneyDecimal(totalAfterDiscount)}
            </Tooltip>
          </Col>

          {/* Keeps the value under the other totals, which end at 21 of 24. */}
          <Col xs={3} />
        </Row>

        {deliveryType === SalesEnum.DeliveryType.DELIVERY && (
          <SaleAmountNoteRow
            control={control}
            name="shipping"
            label={t("common.shipping")}
            amountLabel={t("sales.shippingAmount")}
            onRecalculate={
              suggestedCharges.shipping.isChanged
                ? suggestedCharges.shipping.recalculate
                : undefined
            }
            warning={
              suggestedCharges.shipping.isRuleMissing
                ? t("sales.shippingRuleMissing")
                : undefined
            }
          />
        )}

        <SaleAmountNoteRow
          control={control}
          name="tax"
          label={t("common.tax")}
          amountLabel={t("sales.taxAmount")}
          onRecalculate={
            suggestedCharges.tax.isChanged
              ? suggestedCharges.tax.recalculate
              : undefined
          }
        />

        <SaleAmountNoteRow
          control={control}
          name="additionalCharges"
          label={t("sales.additionalCharges")}
          amountLabel={t("sales.additionalChargesAmount")}
        />

        {/* Total */}
        <Row className="p-2 px-4 bg-emerald-50 text-black font-bold dark:bg-emerald-950/60 dark:text-emerald-300">
          <Col xs={5}>{t("common.total")}:</Col>

          <Col xs={8} className="text-end">
            <Tooltip title={t("sales.productQuantity")}>
              {t("common.qty")}: {quantity}
            </Tooltip>
          </Col>

          <Col xs={8} className="text-end">
            <Tooltip title={t("sales.sumAllPricesProducts")} className="mr-4">
              {formatToMoneyDecimal(totalFinal)}
            </Tooltip>
          </Col>
        </Row>
      </div>
    </Card>
  );
};
