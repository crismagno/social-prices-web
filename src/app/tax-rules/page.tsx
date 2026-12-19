"use client";

import { useState } from "react";

import { Alert, App, Button, Card, Popconfirm, Tag, Tooltip } from "antd";
import moment from "moment";

import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";

import {
  ChargeRuleRegionTags,
  ChargeRuleValidityTag,
  useChargeRuleNames,
} from "../../components/common/ChargeRuleFields/ChargeRuleFields";
import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import TableCustomAntd2 from "../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import Layout from "../../components/template/Layout/Layout";
import useLanguageData from "../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { ITaxRuleEntity } from "../../shared/business/charge-rules/charge-rule-entities.interface";
import ChargeRulesEnum from "../../shared/business/charge-rules/charge-rules.enum";
import { useChargeRulesTableState } from "../../shared/business/charge-rules/useChargeRulesTableState";
import DatesEnum from "../../shared/utils/dates/dates.enum";
import { formatToMoneyDecimal } from "../../shared/utils/strings/string";
import { createTableState } from "../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../shared/utils/table/table-state.interface";
import { TaxRuleDrawer } from "./components/TaxRuleDrawer/TaxRuleDrawer";

const { TaxValueType: ValueType } = ChargeRulesEnum;

const find = (tableState?: ITableStateRequest<ITaxRuleEntity>) =>
  serviceMethodsInstance.taxRulesServiceMethods.findByUserTableState(
    tableState,
  );

export default function TaxRulesPage() {
  const { message } = App.useApp();

  const { t } = useLanguageData();

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<ITaxRuleEntity> | undefined
  >(createTableState({ sort: { field: "createdAt", order: "descend" } }));

  const { isLoading, rules, total, fetchRules } = useChargeRulesTableState(
    find,
    tableStateRequest,
  );

  const { renderProducts, renderStores, renderChannels } = useChargeRuleNames();

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const [ruleToEdit, setRuleToEdit] = useState<ITaxRuleEntity | undefined>();

  const closeDrawer = () => {
    setRuleToEdit(undefined);
    setIsDrawerOpen(false);
  };

  const handleRemove = async (rule: ITaxRuleEntity) => {
    try {
      await serviceMethodsInstance.taxRulesServiceMethods.remove(rule._id);

      message.success(t("chargeRules.ruleRemoved"));

      await fetchRules();
    } catch (error: any) {
      handleClientError(error);
    }
  };

  return (
    <Layout
      subtitle={t("taxRules.subtitle")}
      title={t("taxRules.title")}
      hasBackButton
    >
      <Card
        title={t("taxRules.title")}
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
            {t("taxRules.newRule")}
          </Button>
        }
      >
        <Alert
          className="mb-4"
          type="info"
          showIcon
          message={t("taxRules.howItWorks")}
        />

        <TableCustomAntd2<ITaxRuleEntity>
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
              render: (value: number, rule: ITaxRuleEntity) => {
                if (rule.valueType === ValueType.EXEMPT) {
                  return (
                    <Tag color="green" className="m-0">
                      {t(ChargeRulesEnum.TaxValueTypeLabels[rule.valueType])}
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
              title: t("taxRules.exemptFromAmount"),
              dataIndex: "exemptFromAmount",
              key: "exemptFromAmount",
              align: "center",
              render: (exemptFromAmount?: number | null) =>
                exemptFromAmount === null || exemptFromAmount === undefined
                  ? "-"
                  : formatToMoneyDecimal(exemptFromAmount),
            },
            {
              title: t("chargeRules.region.label"),
              dataIndex: "region",
              key: "region",
              align: "center",
              render: (region: ITaxRuleEntity["region"]) => (
                <ChargeRuleRegionTags region={region} />
              ),
            },
            {
              title: t("chargeRules.dates.validity"),
              dataIndex: "startAt",
              key: "startAt",
              align: "center",
              render: (_: any, rule: ITaxRuleEntity) => (
                <ChargeRuleValidityTag rule={rule} />
              ),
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
              render: (_: any, rule: ITaxRuleEntity) => (
                <div className="flex justify-center gap-1">
                  <Tooltip title={t("taxRules.editRule")}>
                    <Button
                      type="primary"
                      aria-label={t("taxRules.editRule")}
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
                      type="primary"
                      danger
                      aria-label={t("chargeRules.removeRule")}
                      icon={<DeleteOutlined />}
                    />
                  </Popconfirm>
                </div>
              ),
            },
          ]}
          search={{ placeholder: t("taxRules.search") }}
          loading={isLoading}
          tableStateRequest={tableStateRequest}
          setTableStateRequest={setTableStateRequest}
          total={total}
        />

        <TaxRuleDrawer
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
