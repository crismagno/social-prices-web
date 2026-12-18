import { Col, DatePicker, Segmented, Select, Switch } from "antd";
import dayjs, { Dayjs } from "dayjs";
import { sortBy } from "lodash";
import { Control, Controller } from "react-hook-form";

import { useFindProductsByUser } from "../../../app/products/useFindProductsByUser";
import useLanguageData from "../../../data/context/language/useLanguageData";
import PriceRulesEnum from "../../../shared/business/price-rules/price-rules.enum";
import { IProduct } from "../../../shared/business/products/products.interface";
import { IStore } from "../../../shared/business/stores/stores.interface";
import { useFindStoresByUser } from "../../../app/stores/useFindStoresByUser";
import {
  formatterMoney,
  parserMoney,
} from "../../../shared/utils/strings/string";
import { InputNumberCustomAntd } from "../../custom/antd/InputNumberCustomAntd/InputNumberCustomAntd";
import { SelectCustomAntd } from "../../custom/antd/SelectCustomAntd/SelectCustomAntd";

interface Props {
  control: Control<any>;
  // What the form holds now: the fields shown depend on it.
  type: PriceRulesEnum.Type;
  valueType: PriceRulesEnum.ValueType;
  hasProducts: boolean;
  // The message of a field, already translated.
  errorOf: (field: string) => string | undefined;
  // Said under the products: whether leaving them empty means something.
  productsHint: string;
}

/**
 * The fields a discount and a promo code share: the kind of rule, its
 * products, the quantity that turns it on and how much it takes off.
 */
export const PriceRuleFields: React.FC<Props> = ({
  control,
  type,
  valueType,
  hasProducts,
  errorOf,
  productsHint,
}) => {
  const { t } = useLanguageData();

  const { products, isLoading: isLoadingProducts } = useFindProductsByUser();

  const isPercentage: boolean =
    valueType === PriceRulesEnum.ValueType.PERCENTAGE;

  const getValueHint = (): string => {
    if (isPercentage) {
      return t("priceRules.valueHints.percentage");
    }

    if (type === PriceRulesEnum.Type.COMBO) {
      return t("priceRules.valueHints.perCombo");
    }

    return hasProducts
      ? t("priceRules.valueHints.perUnit")
      : t("priceRules.valueHints.perPurchase");
  };

  return (
    <>
      <Col xs={24}>
        <SelectCustomAntd
          controller={{ control, name: "type" }}
          label={t("priceRules.type")}
          errorMessage={errorOf("type")}
        >
          {Object.keys(PriceRulesEnum.Type).map((each: string) => (
            <Select.Option key={each} value={each}>
              {t(PriceRulesEnum.TypeLabels[each as PriceRulesEnum.Type])}
            </Select.Option>
          ))}
        </SelectCustomAntd>

        <div className="mt-1 text-xs text-slate-500">
          {t(PriceRulesEnum.TypeHints[type])}
        </div>
      </Col>

      <Col xs={24}>
        <SelectCustomAntd
          controller={{ control, name: "productIds" }}
          label={t("priceRules.products")}
          placeholder={t("priceRules.selectProducts")}
          errorMessage={errorOf("productIds")}
          mode="multiple"
          allowClear
          loading={isLoadingProducts}
          optionFilterProp="children"
        >
          {sortBy(products, "name").map((product: IProduct) => (
            <Select.Option key={product._id} value={product._id}>
              {product.name}
            </Select.Option>
          ))}
        </SelectCustomAntd>

        <div className="mt-1 text-xs text-slate-500">{productsHint}</div>
      </Col>

      {type === PriceRulesEnum.Type.QUANTITY && (
        <Col xs={24}>
          <InputNumberCustomAntd
            controller={{ control, name: "minQuantity" }}
            label={t("priceRules.minQuantity")}
            errorMessage={errorOf("minQuantity")}
            min={PriceRulesEnum.MIN_QUANTITY}
            precision={0}
          />

          <div className="mt-1 text-xs text-slate-500">
            {t("priceRules.minQuantityHint")}
          </div>
        </Col>
      )}

      <Col xs={24}>
        <div className="mt-4 text-sm">{t("priceRules.valueType")}</div>

        <Controller
          control={control}
          name="valueType"
          render={({ field }) => (
            <Segmented
              className="mt-1"
              value={field.value}
              onChange={field.onChange}
              options={Object.keys(PriceRulesEnum.ValueType).map(
                (each: string) => ({
                  value: each,
                  label: t(
                    PriceRulesEnum.ValueTypeLabels[
                      each as PriceRulesEnum.ValueType
                    ],
                  ),
                }),
              )}
            />
          )}
        />
      </Col>

      <Col xs={24}>
        {isPercentage ? (
          <InputNumberCustomAntd
            key="percentage"
            controller={{ control, name: "value" }}
            label={t("priceRules.value")}
            errorMessage={errorOf("value")}
            min={0}
            max={PriceRulesEnum.MAX_PERCENTAGE}
            suffix="%"
          />
        ) : (
          <InputNumberCustomAntd
            key="amount"
            controller={{ control, name: "value" }}
            label={t("priceRules.value")}
            errorMessage={errorOf("value")}
            min={0}
            formatter={formatterMoney}
            parser={parserMoney}
          />
        )}

        <div className="mt-1 text-xs text-slate-500">{getValueHint()}</div>
      </Col>
    </>
  );
};

interface SwitchProps {
  control: Control<any>;
  name: string;
  label: string;
  hint: string;
}

/** A yes or no of a rule, with what it means said under its name. */
export const PriceRuleSwitch: React.FC<SwitchProps> = ({
  control,
  name,
  label,
  hint,
}) => (
  <Col xs={24}>
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-sm font-semibold">{label}</div>

        <div className="text-xs text-slate-500">{hint}</div>
      </div>

      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Switch
            aria-label={label}
            checked={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </div>
  </Col>
);

interface FieldProps {
  control: Control<any>;
  // The message of a field, already translated.
  errorOf: (field: string) => string | undefined;
}

/** The stores a rule is given in: none selected means all of them. */
export const PriceRuleStoresField: React.FC<FieldProps> = ({
  control,
  errorOf,
}) => {
  const { t } = useLanguageData();

  const { stores, isLoading } = useFindStoresByUser();

  return (
    <Col xs={24}>
      <SelectCustomAntd
        controller={{ control, name: "storeIds" }}
        label={t("priceRules.stores")}
        placeholder={t("priceRules.selectStores")}
        errorMessage={errorOf("storeIds")}
        mode="multiple"
        allowClear
        loading={isLoading}
        optionFilterProp="children"
      >
        {sortBy(stores, "name").map((store: IStore) => (
          <Select.Option key={store._id} value={store._id}>
            {store.name}
          </Select.Option>
        ))}
      </SelectCustomAntd>

      <div className="mt-1 text-xs text-slate-500">
        {t("priceRules.allStoresHint")}
      </div>
    </Col>
  );
};

/**
 * The last day a rule is given, kept as the end of that day. Left empty the
 * rule never expires.
 */
export const PriceRuleExpiryField: React.FC<FieldProps> = ({
  control,
  errorOf,
}) => {
  const { t } = useLanguageData();

  return (
    <Col xs={24}>
      <div className="mt-4 text-sm">{t("priceRules.expiresAt")}</div>

      <Controller
        control={control}
        name="expiresAt"
        render={({ field }) => (
          <DatePicker
            className="mt-1 w-full"
            aria-label={t("priceRules.expiresAt")}
            format="DD/MM/YYYY"
            placeholder={t("priceRules.noExpiry")}
            allowClear
            value={field.value ? dayjs(field.value) : null}
            onChange={(date: Dayjs | null) =>
              field.onChange(date ? date.endOf("day").toISOString() : null)
            }
            disabledDate={(date: Dayjs) => date.isBefore(dayjs(), "day")}
            status={errorOf("expiresAt") ? "error" : undefined}
          />
        )}
      />

      <div className="mt-1 text-xs text-slate-500">
        {t("priceRules.expiresAtHint")}
      </div>
    </Col>
  );
};
