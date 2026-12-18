import { useMemo } from "react";

import { Form, Select, Switch, Tag } from "antd";
import { sortBy } from "lodash";

import { useFindProductsByUser } from "../../../app/products/useFindProductsByUser";
import { useFindStoresByUser } from "../../../app/stores/useFindStoresByUser";
import useLanguageData from "../../../data/context/language/useLanguageData";
import ChargeRulesEnum from "../../../shared/business/charge-rules/charge-rules.enum";
import { IProduct } from "../../../shared/business/products/products.interface";
import { IStore } from "../../../shared/business/stores/stores.interface";

/**
 * What a shipping rule and a tax rule have in common, inside their form: the
 * products, the stores and the channels it is for, and whether it is on.
 */
export const ChargeRuleScopeFields: React.FC = () => {
  const { t } = useLanguageData();

  const { products, isLoading: isLoadingProducts } = useFindProductsByUser();

  const { stores, isLoading: isLoadingStores } = useFindStoresByUser();

  return (
    <>
      <Form.Item
        name="productIds"
        label={t("chargeRules.products")}
        extra={t("chargeRules.productsHint")}
      >
        <Select
          mode="multiple"
          allowClear
          loading={isLoadingProducts}
          optionFilterProp="label"
          placeholder={t("chargeRules.anyProduct")}
          options={sortBy(products, "name").map((product: IProduct) => ({
            value: product._id,
            label: product.name,
          }))}
        />
      </Form.Item>

      <Form.Item
        name="storeIds"
        label={t("chargeRules.stores")}
        extra={t("chargeRules.storesHint")}
      >
        <Select
          mode="multiple"
          allowClear
          loading={isLoadingStores}
          optionFilterProp="label"
          placeholder={t("chargeRules.everyStore")}
          options={sortBy(stores, "name").map((store: IStore) => ({
            value: store._id,
            label: store.name,
          }))}
        />
      </Form.Item>

      <Form.Item
        name="channels"
        label={t("chargeRules.channels.label")}
        extra={t("chargeRules.channels.hint")}
      >
        <Select
          mode="multiple"
          allowClear
          placeholder={t("chargeRules.channels.every")}
          options={Object.values(ChargeRulesEnum.Channel).map(
            (channel: ChargeRulesEnum.Channel) => ({
              value: channel,
              label: t(ChargeRulesEnum.ChannelLabels[channel]),
            }),
          )}
        />
      </Form.Item>

      <Form.Item
        name="isActive"
        label={t("chargeRules.isActive")}
        valuePropName="checked"
      >
        <Switch />
      </Form.Item>
    </>
  );
};

/** The names the grids of rules show in place of ids. */
export const useChargeRuleNames = (): {
  renderProducts: (productIds: string[]) => React.ReactNode;
  renderStores: (storeIds: string[]) => React.ReactNode;
  renderChannels: (channels: ChargeRulesEnum.Channel[]) => React.ReactNode;
} => {
  const { t } = useLanguageData();

  const { products } = useFindProductsByUser();

  const { stores } = useFindStoresByUser();

  const productNameById: Map<string, string> = useMemo(
    () =>
      new Map(products.map((product: IProduct) => [product._id, product.name])),
    [products],
  );

  const storeNameById: Map<string, string> = useMemo(
    () => new Map(stores.map((store: IStore) => [store._id, store.name])),
    [stores],
  );

  const renderNames = (
    ids: string[] | undefined,
    nameById: Map<string, string>,
    emptyLabel: string,
  ): React.ReactNode =>
    ids?.length ? (
      <div className="flex flex-wrap justify-center gap-1">
        {ids.map((id: string) => (
          <Tag key={id} className="m-0">
            {nameById.get(id) ?? "-"}
          </Tag>
        ))}
      </div>
    ) : (
      <span className="text-gray-400">{emptyLabel}</span>
    );

  return {
    renderProducts: (productIds: string[]) =>
      renderNames(productIds, productNameById, t("chargeRules.anyProduct")),
    renderStores: (storeIds: string[]) =>
      renderNames(storeIds, storeNameById, t("chargeRules.everyStore")),
    renderChannels: (channels: ChargeRulesEnum.Channel[]) =>
      channels?.length ? (
        <div className="flex flex-wrap justify-center gap-1">
          {channels.map((channel: ChargeRulesEnum.Channel) => (
            <Tag key={channel} className="m-0" color="blue">
              {t(ChargeRulesEnum.ChannelLabels[channel])}
            </Tag>
          ))}
        </div>
      ) : (
        <span className="text-gray-400">{t("chargeRules.channels.every")}</span>
      ),
  };
};
