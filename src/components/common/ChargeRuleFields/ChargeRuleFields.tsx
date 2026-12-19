import { useMemo } from "react";

import { DatePicker, Form, Input, Select, Switch, Tag } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { sortBy } from "lodash";

import { useFindProductsByUser } from "../../../app/products/useFindProductsByUser";
import { useFindStoresByUser } from "../../../app/stores/useFindStoresByUser";
import { countries, states } from "../Addresses/Addresses";
import useLanguageData from "../../../data/context/language/useLanguageData";
import ChargeRulesEnum from "../../../shared/business/charge-rules/charge-rules.enum";
import { IChargeRegion } from "../../../shared/business/charge-rules/charge-rules.interface";
import { isRuleCurrent } from "../../../shared/business/charge-rules/shipping-calculator";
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

/** The region of a rule as its form holds it: every part there. */
export const toRegionFormValues = (
  region?: IChargeRegion | null,
): Required<IChargeRegion> => ({
  countryCodes: region?.countryCodes ?? [],
  stateCodes: region?.stateCodes ?? [],
  cities: region?.cities ?? [],
  zipStart: region?.zipStart ?? null,
  zipEnd: region?.zipEnd ?? null,
  street: region?.street ?? null,
});

/** The region as it is sent: a field the form hid goes as when it is empty. */
export const toRegionDto = (
  region?: IChargeRegion | null,
): Required<IChargeRegion> => ({
  countryCodes: region?.countryCodes ?? [],
  stateCodes: region?.stateCodes ?? [],
  cities: region?.cities ?? [],
  zipStart: region?.zipStart?.trim() || null,
  zipEnd: region?.zipEnd?.trim() || null,
  street: region?.street?.trim() || null,
});

/**
 * Where a rule is valid, inside its form, under `region`: country, states,
 * cities and a range of zip codes, and a street for the rules that have one.
 */
export const ChargeRuleRegionFields: React.FC<{
  hint: string;
  hasStreet?: boolean;
}> = ({ hint, hasStreet = false }) => {
  const { t } = useLanguageData();

  return (
    <>
      <p className="mb-3 text-xs text-gray-500">{hint}</p>

      <Form.Item name={["region", "countryCodes"]} label={t("address.country")}>
        <Select
          mode="multiple"
          allowClear
          optionFilterProp="label"
          placeholder={t("chargeRules.region.anyCountry")}
          options={countries.map((country) => ({
            value: country.code,
            label: country.name,
          }))}
        />
      </Form.Item>

      <Form.Item name={["region", "stateCodes"]} label={t("address.state")}>
        <Select
          mode="multiple"
          allowClear
          optionFilterProp="label"
          placeholder={t("chargeRules.region.anyState")}
          options={states.map((state) => ({
            value: state.code,
            label: `${state.code} - ${state.name}`,
          }))}
        />
      </Form.Item>

      <Form.Item
        name={["region", "cities"]}
        label={t("address.city")}
        extra={t("chargeRules.region.citiesHint")}
      >
        <Select
          mode="tags"
          allowClear
          open={false}
          suffixIcon={null}
          placeholder={t("chargeRules.region.anyCity")}
          tokenSeparators={[","]}
        />
      </Form.Item>

      <div className="flex gap-3">
        <Form.Item
          className="flex-1"
          name={["region", "zipStart"]}
          label={t("chargeRules.region.zipStart")}
          dependencies={[["region", "zipEnd"]]}
          rules={[
            ({ getFieldValue }) => ({
              validator: async (_, zipStart?: string | null) => {
                const zipEnd: string | null = getFieldValue([
                  "region",
                  "zipEnd",
                ]);

                if (!!zipStart?.trim() !== !!zipEnd?.trim()) {
                  throw new Error(t("chargeRules.region.zipBothRequired"));
                }
              },
            }),
          ]}
        >
          <Input maxLength={10} placeholder="00000-000" />
        </Form.Item>

        <Form.Item
          className="flex-1"
          name={["region", "zipEnd"]}
          label={t("chargeRules.region.zipEnd")}
        >
          <Input maxLength={10} placeholder="99999-999" />
        </Form.Item>
      </div>

      {hasStreet && (
        <Form.Item
          name={["region", "street"]}
          label={t("chargeRules.region.street")}
          extra={t("chargeRules.region.streetHint")}
        >
          <Input maxLength={ChargeRulesEnum.MAX_STREET_LENGTH} />
        </Form.Item>
      )}
    </>
  );
};

/** The region of a rule, as its grid shows it. */
export const ChargeRuleRegionTags: React.FC<{
  region?: IChargeRegion | null;
}> = ({ region }) => {
  const { t } = useLanguageData();

  const parts: string[] = [
    ...(region?.countryCodes ?? []),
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
    <span className="text-gray-400">{t("chargeRules.region.anywhere")}</span>
  );
};

interface IRuleDates {
  startAt?: string | Date | null;
  expireAt?: string | Date | null;
}

/** The dates of a rule as its form holds them: ISO texts, or null. */
export const toDatesFormValues = (
  rule?: IRuleDates | null,
): { startAt: string | null; expireAt: string | null } => ({
  startAt: rule?.startAt ? new Date(rule.startAt).toISOString() : null,
  expireAt: rule?.expireAt ? new Date(rule.expireAt).toISOString() : null,
});

// The form holds a date as its ISO text; the picker shows it as a day.
const toDateValue = (value?: string | null) => ({
  value: value ? dayjs(value) : null,
});

const toDateText = (value?: Dayjs | null): string | null =>
  value ? value.toISOString() : null;

const DATE_FORMAT = "DD/MM/YYYY HH:mm";

/**
 * From when and until when a rule is valid, inside its form, under `startAt`
 * and `expireAt`. Both empty, it is valid forever.
 */
export const ChargeRuleDatesFields: React.FC<{ hint: string }> = ({ hint }) => {
  const { t } = useLanguageData();

  return (
    <>
      <p className="mb-3 text-xs text-gray-500">{hint}</p>

      <div className="flex gap-3">
        <Form.Item
          className="flex-1"
          name="startAt"
          label={t("chargeRules.dates.startAt")}
          getValueProps={toDateValue}
          normalize={toDateText}
        >
          <DatePicker
            className="w-full"
            showTime
            // Kept as soon as it is picked: with a time, the picker would
            // otherwise drop it unless its OK button is pressed.
            needConfirm={false}
            format={DATE_FORMAT}
            placeholder={t("chargeRules.dates.sinceAlways")}
          />
        </Form.Item>

        <Form.Item
          className="flex-1"
          name="expireAt"
          label={t("chargeRules.dates.expireAt")}
          dependencies={["startAt"]}
          getValueProps={toDateValue}
          normalize={toDateText}
          rules={[
            ({ getFieldValue }) => ({
              validator: async (_, expireAt?: string | null) => {
                const startAt: string | null = getFieldValue("startAt");

                if (startAt && expireAt && dayjs(expireAt).isBefore(startAt)) {
                  throw new Error(t("chargeRules.dates.expireBeforeStart"));
                }
              },
            }),
          ]}
        >
          <DatePicker
            className="w-full"
            showTime
            // Kept as soon as it is picked: with a time, the picker would
            // otherwise drop it unless its OK button is pressed.
            needConfirm={false}
            format={DATE_FORMAT}
            placeholder={t("chargeRules.dates.forever")}
          />
        </Form.Item>
      </div>
    </>
  );
};

/** The dates of a rule, as its grid shows them: green while it is valid. */
export const ChargeRuleValidityTag: React.FC<{ rule: IRuleDates }> = ({
  rule,
}) => {
  const { t } = useLanguageData();

  if (!rule.startAt && !rule.expireAt) {
    return (
      <span className="text-gray-400">{t("chargeRules.dates.forever")}</span>
    );
  }

  const format = (date?: string | Date | null): string =>
    date ? dayjs(date).format(DATE_FORMAT) : "…";

  return (
    <Tag className="m-0" color={isRuleCurrent(rule) ? "green" : "default"}>
      {format(rule.startAt)} – {format(rule.expireAt)}
    </Tag>
  );
};
