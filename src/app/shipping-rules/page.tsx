"use client";

import { useState } from "react";

import { Alert, App, Button, Card, Popconfirm, Tag, Tooltip } from "antd";
import moment from "moment";

import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

import { useChargeRuleNames } from "../../components/common/ChargeRuleFields/ChargeRuleFields";
import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import TableCustomAntd2 from "../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import Layout from "../../components/template/Layout/Layout";
import useLanguageData from "../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IShippingRuleEntity } from "../../shared/business/charge-rules/charge-rule-entities.interface";
import ChargeRulesEnum from "../../shared/business/charge-rules/charge-rules.enum";
import { useChargeRulesTableState } from "../../shared/business/charge-rules/useChargeRulesTableState";
import DatesEnum from "../../shared/utils/dates/dates.enum";
import { formatToMoneyDecimal } from "../../shared/utils/strings/string";
import { createTableState } from "../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../shared/utils/table/table-state.interface";
import { ShippingRuleDrawer } from "./components/ShippingRuleDrawer/ShippingRuleDrawer";

const { ShippingValueType: ValueType } = ChargeRulesEnum;

const find = (tableState?: ITableStateRequest<IShippingRuleEntity>) =>
  serviceMethodsInstance.shippingRulesServiceMethods.findByUserTableState(
    tableState,
  );

export default function ShippingRulesPage() {
  const { message } = App.useApp();

  const { t } = useLanguageData();

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<IShippingRuleEntity> | undefined
  >(createTableState({ sort: { field: "createdAt", order: "descend" } }));

  const { isLoading, rules, total, fetchRules } = useChargeRulesTableState(
    find,
    tableStateRequest,
  );

  const { renderProducts, renderStores, renderChannels } = useChargeRuleNames();

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const [ruleToEdit, setRuleToEdit] = useState<
    IShippingRuleEntity | undefined
  >();

  const closeDrawer = () => {
    setRuleToEdit(undefined);
    setIsDrawerOpen(false);
  };

  const handleRemove = async (rule: IShippingRuleEntity) => {
    try {
      await serviceMethodsInstance.shippingRulesServiceMethods.remove(rule._id);

      message.success(t("chargeRules.ruleRemoved"));

      await fetchRules();
    } catch (error: any) {
      handleClientError(error);
    }
  };

  return (
    <Layout
      subtitle={t("shippingRules.subtitle")}
      title={t("shippingRules.title")}
      hasBackButton
    >
      <Card
        title={t("shippingRules.title")}
        className="h-min-80 mt-5"
        extra={
          <Button
            type="primary"
            onClick={() => {
              setRuleToEdit(undefined);
              setIsDrawerOpen(true);
            }}
            icon={<PlusOutlined />}
          >
            {t("shippingRules.newRule")}
          </Button>
        }
      >
        <Alert
          className="mb-4"
          type="info"
          showIcon
          message={t("shippingRules.howItWorks")}
        />

        <TableCustomAntd2<IShippingRuleEntity>
          rowKey={"_id"}
          dataSource={rules}
          columns={[
            {
              title: t("common.name"),
              dataIndex: "name",
              key: "name",
              align: "center",
              sorter: true,
            },
            {
              title: t("chargeRules.value"),
              dataIndex: "value",
              key: "value",
              align: "center",
              render: (value: number, rule: IShippingRuleEntity) => {
                if (rule.valueType === ValueType.FREE) {
                  return (
                    <Tag color="green" className="m-0">
                      {t(
                        ChargeRulesEnum.ShippingValueTypeLabels[rule.valueType],
                      )}
                    </Tag>
                  );
                }

                if (rule.valueType === ValueType.PERCENTAGE) {
                  return `${value}%`;
                }

                return `${formatToMoneyDecimal(value)} · ${t(
                  ChargeRulesEnum.ChargeModeLabels[rule.chargeMode],
                )}`;
              },
            },
            {
              title: t("shippingRules.region"),
              dataIndex: "region",
              key: "region",
              align: "center",
              render: (region: IShippingRuleEntity["region"]) => {
                const parts: string[] = [
                  ...(region?.stateCodes ?? []),
                  ...(region?.cities ?? []),
                  region?.zipStart && region?.zipEnd
                    ? `${region.zipStart}–${region.zipEnd}`
                    : "",
                  region?.street ?? "",
                ].filter(Boolean);

                return parts.length ? (
                  <div className="flex flex-wrap justify-center gap-1">
                    {parts.map((part: string) => (
                      <Tag key={part} className="m-0">
                        {part}
                      </Tag>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-400">
                    {t("shippingRules.anywhere")}
                  </span>
                );
              },
            },
            {
              title: t("shippingRules.freeFromAmount"),
              dataIndex: "freeFromAmount",
              key: "freeFromAmount",
              align: "center",
              render: (freeFromAmount: number | null) =>
                freeFromAmount === null || freeFromAmount === undefined
                  ? "-"
                  : formatToMoneyDecimal(freeFromAmount),
            },
            {
              title: t("chargeRules.products"),
              dataIndex: "productIds",
              key: "productIds",
              align: "center",
              render: renderProducts,
            },
            {
              title: t("chargeRules.stores"),
              dataIndex: "storeIds",
              key: "storeIds",
              align: "center",
              render: renderStores,
            },
            {
              title: t("chargeRules.channels.label"),
              dataIndex: "channels",
              key: "channels",
              align: "center",
              render: renderChannels,
            },
            {
              title: t("chargeRules.isActive"),
              dataIndex: "isActive",
              key: "isActive",
              align: "center",
              filters: [
                { text: t("common.yes"), value: true },
                { text: t("common.no"), value: false },
              ],
              render: (isActive: boolean) => (
                <Tag color={isActive ? "green" : "default"} className="m-0">
                  {isActive ? t("common.yes") : t("common.no")}
                </Tag>
              ),
            },
            {
              title: t("chargeRules.updatedAt"),
              dataIndex: "updatedAt",
              key: "updatedAt",
              align: "center",
              sorter: true,
              render: (updatedAt: Date) =>
                moment(updatedAt).format(DatesEnum.Format.DDMMYYYYhhmmss),
            },
            {
              title: t("chargeRules.action"),
              dataIndex: "action",
              key: "action",
              align: "center",
              render: (_: any, rule: IShippingRuleEntity) => (
                <div className="flex justify-center gap-1">
                  <Tooltip title={t("shippingRules.editRule")}>
                    <Button
                      type="primary"
                      aria-label={t("shippingRules.editRule")}
                      onClick={() => {
                        setRuleToEdit(rule);
                        setIsDrawerOpen(true);
                      }}
                      icon={<EditOutlined />}
                    />
                  </Tooltip>

                  <Popconfirm
                    title={t("chargeRules.removeRuleConfirm")}
                    okText={t("common.confirm")}
                    cancelText={t("common.cancel")}
                    onConfirm={() => handleRemove(rule)}
                  >
                    <Button
                      danger
                      aria-label={t("chargeRules.removeRule")}
                      icon={<DeleteOutlined />}
                    />
                  </Popconfirm>
                </div>
              ),
            },
          ]}
          search={{ placeholder: t("shippingRules.search") }}
          loading={isLoading}
          tableStateRequest={tableStateRequest}
          setTableStateRequest={setTableStateRequest}
          total={total}
        />

        <ShippingRuleDrawer
          isOpen={isDrawerOpen}
          rule={ruleToEdit}
          onClose={closeDrawer}
          onOk={() => {
            closeDrawer();
            fetchRules();
          }}
        />
      </Card>
    </Layout>
  );
}
