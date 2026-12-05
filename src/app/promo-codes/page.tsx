"use client";

import { useMemo, useState } from "react";

import { Alert, Button, Card, Tag, Tooltip } from "antd";
import { sortBy } from "lodash";
import moment from "moment";

import { EditOutlined, PlusOutlined } from "@ant-design/icons";

import TableCustomAntd2 from "../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import Layout from "../../components/template/Layout/Layout";
import useLanguageData from "../../data/context/language/useLanguageData";
import { isPriceRuleExpired } from "../../shared/business/price-rules/price-rules-expiry";
import PriceRulesEnum from "../../shared/business/price-rules/price-rules.enum";
import { IPromoCode } from "../../shared/business/promo-codes/promo-codes.interface";
import DatesEnum from "../../shared/utils/dates/dates.enum";
import { formatToMoneyDecimal } from "../../shared/utils/strings/string";
import { createTableState } from "../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../shared/utils/table/table-state.interface";
import { IStore } from "../../shared/business/stores/stores.interface";
import { useFindStoresByUser } from "../stores/useFindStoresByUser";
import { PromoCodeDetailDrawer } from "./components/PromoCodeDetailDrawer/PromoCodeDetailDrawer";
import { useFindPromoCodesByUserTableState } from "./useFindPromoCodesByUserTableState";

export default function PromoCodesPage() {
  const { t } = useLanguageData();

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<IPromoCode> | undefined
  >(createTableState({ sort: { field: "createdAt", order: "descend" } }));

  const { isLoading, promoCodes, total, fetchFindPromoCodesByUserTableState } =
    useFindPromoCodesByUserTableState(tableStateRequest);

  const { stores } = useFindStoresByUser();

  const storeNameById: Map<string, string> = useMemo(
    () => new Map(stores.map((store: IStore) => [store._id, store.name])),
    [stores],
  );

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const [promoCodeId, setPromoCodeId] = useState<string | undefined>();

  const closeDrawer = () => {
    setPromoCodeId(undefined);
    setIsDrawerOpen(false);
  };

  const renderYesNo = (isYes: boolean) => (
    <Tag color={isYes ? "green" : "default"}>
      {isYes ? t("common.yes") : t("common.no")}
    </Tag>
  );

  return (
    <Layout
      subtitle={t("promoCodes.myPromoCodes")}
      title={t("promoCodes.title")}
      hasBackButton
    >
      <Card
        title={t("promoCodes.title")}
        className="h-min-80 mt-5"
        extra={
          <Button
            type="primary"
            onClick={() => {
              setPromoCodeId(undefined);
              setIsDrawerOpen(true);
            }}
            icon={<PlusOutlined />}
          >
            {t("promoCodes.newPromoCode")}
          </Button>
        }
      >
        <Alert
          className="mb-4"
          type="info"
          showIcon
          message={t("promoCodes.onTopHint")}
        />

        <TableCustomAntd2<IPromoCode>
          rowKey={"_id"}
          dataSource={promoCodes}
          columns={[
            {
              title: t("common.name"),
              dataIndex: "name",
              key: "name",
              align: "center",
              sorter: true,
            },
            {
              title: t("promoCodes.code"),
              dataIndex: "code",
              key: "code",
              align: "center",
              sorter: true,
              render: (code: string | null) =>
                code ? <Tag color="blue">{code}</Tag> : "-",
            },
            {
              title: t("priceRules.type"),
              dataIndex: "type",
              key: "type",
              align: "center",
              filters: Object.keys(PriceRulesEnum.Type).map((type: string) => ({
                text: t(PriceRulesEnum.TypeLabels[type as PriceRulesEnum.Type]),
                value: type,
              })),
              render: (type: PriceRulesEnum.Type, promoCode: IPromoCode) => (
                <Tag>
                  {t(PriceRulesEnum.TypeLabels[type])}
                  {type === PriceRulesEnum.Type.QUANTITY &&
                  promoCode.minQuantity
                    ? ` (${promoCode.minQuantity}+)`
                    : ""}
                </Tag>
              ),
            },
            {
              title: t("priceRules.value"),
              dataIndex: "value",
              key: "value",
              align: "center",
              sorter: true,
              render: (value: number, promoCode: IPromoCode) =>
                promoCode.valueType === PriceRulesEnum.ValueType.PERCENTAGE
                  ? `${value}%`
                  : formatToMoneyDecimal(value),
            },
            {
              title: t("priceRules.products"),
              dataIndex: "productIds",
              key: "productIds",
              filters: [
                { text: t("promoCodes.anyProduct"), value: "ANY_PRODUCT" },
                { text: t("promoCodes.someProducts"), value: "SOME_PRODUCTS" },
              ],
              align: "center",
              render: (productIds: string[]) =>
                productIds?.length || t("promoCodes.anyProduct"),
            },
            {
              title: t("priceRules.stores"),
              dataIndex: "storeIds",
              key: "storeIds",
              filterSearch: true,
              filters: [
                { text: t("priceRules.anyStore"), value: "ALL_STORES" },
                ...sortBy(stores, "name").map((store: IStore) => ({
                  text: store.name,
                  value: store._id,
                })),
              ],
              align: "center",
              render: (storeIds: string[]) =>
                storeIds?.length
                  ? storeIds
                      .map(
                        (storeId: string) => storeNameById.get(storeId) ?? "-",
                      )
                      .join(", ")
                  : t("priceRules.anyStore"),
            },
            {
              title: t("priceRules.expiresAt"),
              dataIndex: "expiresAt",
              key: "expiresAt",
              filters: [
                { text: t("priceRules.noExpiry"), value: "NONE" },
                { text: t("priceRules.notExpired"), value: "VALID" },
                { text: t("priceRules.expired"), value: "EXPIRED" },
              ],
              align: "center",
              sorter: true,
              render: (expiresAt: Date | null) => {
                if (!expiresAt) {
                  return t("priceRules.noExpiry");
                }

                return isPriceRuleExpired(expiresAt) ? (
                  <Tag color="red">{t("priceRules.expired")}</Tag>
                ) : (
                  moment(expiresAt).format("DD/MM/YYYY")
                );
              },
            },
            {
              title: t("priceRules.onSite"),
              dataIndex: "useOnSite",
              key: "useOnSite",
              filters: [
                { text: t("common.yes"), value: true },
                { text: t("common.no"), value: false },
              ],
              align: "center",
              render: renderYesNo,
            },
            {
              title: t("priceRules.isActive"),
              dataIndex: "isActive",
              key: "isActive",
              filters: [
                { text: t("common.yes"), value: true },
                { text: t("common.no"), value: false },
              ],
              align: "center",
              render: renderYesNo,
            },
            {
              title: t("priceRules.updatedAt"),
              dataIndex: "updatedAt",
              key: "updatedAt",
              align: "center",
              render: (updatedAt: Date) =>
                moment(updatedAt).format(DatesEnum.Format.DDMMYYYYhhmmss),
              sorter: true,
            },
            {
              title: t("priceRules.action"),
              dataIndex: "action",
              key: "action",
              align: "center",
              render: (_: any, promoCode: IPromoCode) => (
                <Tooltip title={t("promoCodes.editPromoCodeTooltip")}>
                  <Button
                    className="mr-1"
                    type="primary"
                    onClick={() => {
                      setPromoCodeId(promoCode._id);
                      setIsDrawerOpen(true);
                    }}
                    icon={<EditOutlined />}
                  />
                </Tooltip>
              ),
            },
          ]}
          search={{ placeholder: t("promoCodes.searchPromoCodes") }}
          loading={isLoading}
          tableStateRequest={tableStateRequest}
          setTableStateRequest={setTableStateRequest}
          total={total}
        />

        <PromoCodeDetailDrawer
          isOpen={isDrawerOpen}
          promoCodeId={promoCodeId}
          onClose={closeDrawer}
          onOk={() => {
            closeDrawer();
            fetchFindPromoCodesByUserTableState();
          }}
        />
      </Card>
    </Layout>
  );
}
