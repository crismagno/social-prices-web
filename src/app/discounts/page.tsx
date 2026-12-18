"use client";

import { ReactNode, useMemo, useState } from "react";

import { Alert, Button, Card, Tag, Tooltip } from "antd";
import { sortBy } from "lodash";
import moment from "moment";

import { EditOutlined, PlusOutlined } from "@ant-design/icons";

import TableCustomAntd2 from "../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import Layout from "../../components/template/Layout/Layout";
import useLanguageData from "../../data/context/language/useLanguageData";
import { IDiscount } from "../../shared/business/discounts/discounts.interface";
import { isPriceRuleExpired } from "../../shared/business/price-rules/price-rules-expiry";
import PriceRulesEnum from "../../shared/business/price-rules/price-rules.enum";
import { IProduct } from "../../shared/business/products/products.interface";
import { formatToMoneyDecimal } from "../../shared/utils/strings/string";
import { createTableState } from "../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../shared/utils/table/table-state.interface";
import { IStore } from "../../shared/business/stores/stores.interface";
import { useFindProductsByUserTableState } from "../products/useFindProductsByUserTableState";
import { useFindStoresByUser } from "../stores/useFindStoresByUser";
import {
  ALL_STORES_FILTER,
  DiscountExpiryFilter,
  DiscountGridFilter,
  filterDiscounts,
  NO_PRODUCT_ID,
  withoutDiscountFilters,
} from "./discount-grid-filters";
import { DiscountDetailDrawer } from "./components/DiscountDetailDrawer/DiscountDetailDrawer";
import { useFindDiscountsByUser } from "./useFindDiscountsByUser";

// One line of a cell per discount of the product, so the columns line up.
const LINE_CLASS: string = "flex h-7 items-center whitespace-nowrap";

/** What the drawer is open for: a discount to change, or a new one. */
interface IDrawerState {
  discountId?: string;
  // The product a new discount was asked from.
  productId?: string;
}

/**
 * The discounts, seen from the products: each product with the discounts it
 * has, and where a new one is given to it.
 */
export default function DiscountsPage() {
  const { t } = useLanguageData();

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<IProduct> | undefined
  >(createTableState({ sort: { field: "name", order: "ascend" } }));

  const { discounts, fetchFindDiscountsByUser } = useFindDiscountsByUser();

  // What the filters of the discounts leave; null while none is on.
  const filteredDiscounts: IDiscount[] | null = useMemo(
    () => filterDiscounts(discounts, tableStateRequest?.filters),
    [discounts, tableStateRequest?.filters],
  );

  const shownDiscounts: IDiscount[] = filteredDiscounts ?? discounts;

  // The grid is of products, but the search and most filters are of the
  // discounts: they are turned into the products of the discounts they pick.
  const productsRequest: ITableStateRequest<IProduct> | undefined =
    useMemo(() => {
      if (!tableStateRequest) {
        return tableStateRequest;
      }

      const productIdsOf = (list: IDiscount[]): string[] =>
        Array.from(
          new Set(list.flatMap((discount: IDiscount) => discount.productIds)),
        );

      const filters: Record<string, unknown> = withoutDiscountFilters(
        tableStateRequest.filters,
      );

      if (filteredDiscounts) {
        const productIds: string[] = productIdsOf(filteredDiscounts);

        filters.productIds = productIds.length ? productIds : [NO_PRODUCT_ID];
      }

      const search: string =
        tableStateRequest.search?.trim().toLowerCase() ?? "";

      if (search) {
        filters.searchProductIds = productIdsOf(
          shownDiscounts.filter((discount: IDiscount) =>
            `${discount.name} ${discount.description ?? ""}`
              .toLowerCase()
              .includes(search),
          ),
        );
      }

      return { ...tableStateRequest, filters };
    }, [tableStateRequest, filteredDiscounts, shownDiscounts]);

  const { isLoading, products, total } =
    useFindProductsByUserTableState(productsRequest);

  const [drawer, setDrawer] = useState<IDrawerState | null>(null);

  const discountsByProductId: Map<string, IDiscount[]> = useMemo(() => {
    const byProductId: Map<string, IDiscount[]> = new Map();

    for (const discount of shownDiscounts) {
      for (const productId of discount.productIds) {
        byProductId.set(productId, [
          ...(byProductId.get(productId) ?? []),
          discount,
        ]);
      }
    }

    return byProductId;
  }, [shownDiscounts]);

  const { stores } = useFindStoresByUser();

  const storeNameById: Map<string, string> = useMemo(
    () => new Map(stores.map((store: IStore) => [store._id, store.name])),
    [stores],
  );

  const storeNamesOf = (storeIds: string[] | undefined): string =>
    storeIds?.length
      ? storeIds
          .map((storeId: string) => storeNameById.get(storeId) ?? "-")
          .join(", ")
      : t("priceRules.anyStore");

  // Whether the discount is being given now: on and not expired.
  const isGiven = (discount: IDiscount): boolean =>
    discount.isActive && !isPriceRuleExpired(discount.expiresAt);

  // A cell with one line per discount of the product, in the same order.
  const linesOf = (
    productId: string,
    render: (discount: IDiscount) => ReactNode,
  ): ReactNode =>
    (discountsByProductId.get(productId) ?? []).map((discount: IDiscount) => (
      <div key={discount._id} className={LINE_CLASS}>
        {render(discount)}
      </div>
    ));

  const renderYesNo = (isYes: boolean) => (
    <Tag color={isYes ? "green" : "default"}>
      {isYes ? t("common.yes") : t("common.no")}
    </Tag>
  );

  const valueOf = (discount: IDiscount): string =>
    discount.valueType === PriceRulesEnum.ValueType.PERCENTAGE
      ? `${discount.value}%`
      : formatToMoneyDecimal(discount.value);

  const expiryOf = (discount: IDiscount): string => {
    if (!discount.expiresAt) {
      return "";
    }

    return isPriceRuleExpired(discount.expiresAt)
      ? ` · ${t("priceRules.expired")}`
      : ` · ${t("priceRules.expiresAt")}: ${moment(discount.expiresAt).format(
          "DD/MM/YYYY",
        )}`;
  };

  // What the discount is, in a few words: "10% · By quantity (3+)".
  const summaryOf = (discount: IDiscount): string => {
    const quantity: string =
      discount.type === PriceRulesEnum.Type.QUANTITY && discount.minQuantity
        ? ` (${discount.minQuantity}+)`
        : "";

    const stores: string = discount.storeIds?.length
      ? ` · ${t("priceRules.stores")}: ${discount.storeIds.length}`
      : "";

    const isOff: string = discount.isActive ? "" : ` · ${t("discounts.off")}`;

    return `${valueOf(discount)} · ${t(
      PriceRulesEnum.TypeLabels[discount.type],
    )}${quantity}${stores}${expiryOf(discount)}${isOff}`;
  };

  return (
    <Layout
      subtitle={t("discounts.myDiscounts")}
      title={t("discounts.title")}
      hasBackButton
    >
      <Card
        title={t("discounts.title")}
        className="h-min-80 mt-5"
        extra={
          <Button
            type="primary"
            onClick={() => setDrawer({})}
            icon={<PlusOutlined />}
          >
            {t("discounts.newDiscount")}
          </Button>
        }
      >
        <Alert
          className="mb-4"
          type="info"
          showIcon
          message={t("discounts.bestWins")}
        />

        <TableCustomAntd2<IProduct>
          rowKey={"_id"}
          dataSource={products}
          columns={[
            {
              title: t("discounts.product"),
              dataIndex: "name",
              key: "name",
              sorter: true,
            },
            {
              title: t("discounts.price"),
              dataIndex: "price",
              key: "price",
              align: "center",
              sorter: true,
              render: (price: number) => formatToMoneyDecimal(price),
            },
            {
              title: t("discounts.discountsOfProduct"),
              dataIndex: "_id",
              key: DiscountGridFilter.DISCOUNTS,
              filterSearch: true,
              filters: sortBy(discounts, "name").map((discount: IDiscount) => ({
                text: discount.name,
                value: discount._id,
              })),
              render: (productId: string) => {
                const ofProduct: IDiscount[] =
                  discountsByProductId.get(productId) ?? [];

                if (!ofProduct.length) {
                  return (
                    <span className="text-slate-400">
                      {t("discounts.noDiscount")}
                    </span>
                  );
                }

                return ofProduct.map((discount: IDiscount) => (
                  <div key={discount._id} className={LINE_CLASS}>
                    <Tooltip title={summaryOf(discount)}>
                      <Tag
                        className="cursor-pointer"
                        color={isGiven(discount) ? "green" : "default"}
                        onClick={() => setDrawer({ discountId: discount._id })}
                      >
                        {discount.name}: {valueOf(discount)}
                      </Tag>
                    </Tooltip>

                    <Tooltip title={t("discounts.editDiscount")}>
                      <Button
                        type="text"
                        size="small"
                        aria-label={`${t("discounts.editDiscount")}: ${discount.name}`}
                        icon={<EditOutlined />}
                        onClick={() => setDrawer({ discountId: discount._id })}
                      />
                    </Tooltip>
                  </div>
                ));
              },
            },
            {
              title: t("priceRules.type"),
              dataIndex: "_id",
              key: DiscountGridFilter.TYPE,
              filters: Object.keys(PriceRulesEnum.Type).map((type: string) => ({
                text: t(PriceRulesEnum.TypeLabels[type as PriceRulesEnum.Type]),
                value: type,
              })),
              render: (productId: string) =>
                linesOf(productId, (discount: IDiscount) => (
                  <>
                    {t(PriceRulesEnum.TypeLabels[discount.type])}
                    {discount.type === PriceRulesEnum.Type.QUANTITY &&
                    discount.minQuantity
                      ? ` (${discount.minQuantity}+)`
                      : ""}
                  </>
                )),
            },
            {
              title: t("priceRules.stores"),
              dataIndex: "_id",
              key: DiscountGridFilter.STORES,
              filterSearch: true,
              filters: [
                { text: t("priceRules.anyStore"), value: ALL_STORES_FILTER },
                ...sortBy(stores, "name").map((store: IStore) => ({
                  text: store.name,
                  value: store._id,
                })),
              ],
              render: (productId: string) =>
                linesOf(productId, (discount: IDiscount) =>
                  storeNamesOf(discount.storeIds),
                ),
            },
            {
              title: t("priceRules.expiresAt"),
              dataIndex: "_id",
              key: DiscountGridFilter.EXPIRY,
              filters: [
                {
                  text: t("priceRules.noExpiry"),
                  value: DiscountExpiryFilter.NONE,
                },
                {
                  text: t("priceRules.notExpired"),
                  value: DiscountExpiryFilter.VALID,
                },
                {
                  text: t("priceRules.expired"),
                  value: DiscountExpiryFilter.EXPIRED,
                },
              ],
              render: (productId: string) =>
                linesOf(productId, (discount: IDiscount) => {
                  if (!discount.expiresAt) {
                    return t("priceRules.noExpiry");
                  }

                  return isPriceRuleExpired(discount.expiresAt) ? (
                    <Tag color="red">{t("priceRules.expired")}</Tag>
                  ) : (
                    moment(discount.expiresAt).format("DD/MM/YYYY")
                  );
                }),
            },
            {
              title: t("priceRules.onSite"),
              dataIndex: "_id",
              key: DiscountGridFilter.ON_SITE,
              filters: [
                { text: t("common.yes"), value: true },
                { text: t("common.no"), value: false },
              ],
              render: (productId: string) =>
                linesOf(productId, (discount: IDiscount) =>
                  renderYesNo(discount.useOnSite),
                ),
            },
            {
              title: t("priceRules.isActive"),
              dataIndex: "_id",
              key: DiscountGridFilter.ACTIVE,
              filters: [
                { text: t("common.yes"), value: true },
                { text: t("common.no"), value: false },
              ],
              render: (productId: string) =>
                linesOf(productId, (discount: IDiscount) =>
                  renderYesNo(discount.isActive),
                ),
            },
            {
              title: t("priceRules.action"),
              dataIndex: "action",
              key: "action",
              align: "center",
              render: (_: any, product: IProduct) => (
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => setDrawer({ productId: product._id })}
                >
                  {t("discounts.addDiscount")}
                </Button>
              ),
            },
          ]}
          search={{ placeholder: t("discounts.searchProducts") }}
          loading={isLoading}
          tableStateRequest={tableStateRequest}
          setTableStateRequest={setTableStateRequest}
          total={total}
        />

        <DiscountDetailDrawer
          isOpen={!!drawer}
          discountId={drawer?.discountId}
          initialProductId={drawer?.productId}
          onClose={() => setDrawer(null)}
          onOk={() => {
            setDrawer(null);
            fetchFindDiscountsByUser();
          }}
        />
      </Card>
    </Layout>
  );
}
