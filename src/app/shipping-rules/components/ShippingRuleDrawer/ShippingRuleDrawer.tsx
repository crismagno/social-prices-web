import { useEffect, useState } from "react";

import {
  App,
  Button,
  Drawer,
  Form,
  Input,
  InputNumber,
  Segmented,
  Select,
} from "antd";

import { ChargeRuleScopeFields } from "../../../../components/common/ChargeRuleFields/ChargeRuleFields";
import { states } from "../../../../components/common/Addresses/Addresses";
import handleClientError from "../../../../components/common/HandleClientError/HandleClientError";
import HrCustom from "../../../../components/common/HrCustom/HrCustom";
import useLanguageData from "../../../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../../../services/social-prices-api/service-methods";
import {
  IShippingRuleEntity,
  TShippingRuleForm,
} from "../../../../shared/business/charge-rules/charge-rule-entities.interface";
import ChargeRulesEnum from "../../../../shared/business/charge-rules/charge-rules.enum";
import {
  formatterMoney,
  parserMoney,
} from "../../../../shared/utils/strings/string";

interface Props {
  isOpen: boolean;
  /** The rule being changed; none, a new one. */
  rule?: IShippingRuleEntity;
  onClose: () => void;
  onOk: () => void;
}

const { ChargeMode, ShippingValueType: ValueType } = ChargeRulesEnum;

const toFormValues = (rule?: IShippingRuleEntity): TShippingRuleForm => ({
  name: rule?.name ?? "",
  description: rule?.description ?? null,
  valueType: rule?.valueType ?? ValueType.AMOUNT,
  value: rule?.value ?? 0,
  chargeMode: rule?.chargeMode ?? ChargeMode.PER_SALE,
  freeFromAmount: rule?.freeFromAmount ?? null,
  productIds: rule?.productIds ?? [],
  storeIds: rule?.storeIds ?? [],
  channels: rule?.channels ?? [],
  region: {
    stateCodes: rule?.region?.stateCodes ?? [],
    cities: rule?.region?.cities ?? [],
    zipStart: rule?.region?.zipStart ?? null,
    zipEnd: rule?.region?.zipEnd ?? null,
    street: rule?.region?.street ?? null,
  },
  isActive: rule?.isActive ?? true,
});

// A field the form hid is not in its values: it goes as when it is empty.
const toDto = (values: TShippingRuleForm): TShippingRuleForm => ({
  name: values.name,
  description: values.description || null,
  valueType: values.valueType,
  value: values.valueType === ValueType.FREE ? 0 : (values.value ?? 0),
  chargeMode: values.chargeMode ?? ChargeMode.PER_SALE,
  freeFromAmount: values.freeFromAmount ?? null,
  productIds: values.productIds ?? [],
  storeIds: values.storeIds ?? [],
  channels: values.channels ?? [],
  region: {
    stateCodes: values.region?.stateCodes ?? [],
    cities: values.region?.cities ?? [],
    zipStart: values.region?.zipStart?.trim() || null,
    zipEnd: values.region?.zipEnd?.trim() || null,
    street: values.region?.street?.trim() || null,
  },
  isActive: !!values.isActive,
});

export const ShippingRuleDrawer: React.FC<Props> = ({
  isOpen,
  rule,
  onClose,
  onOk,
}) => {
  const { message } = App.useApp();

  const { t } = useLanguageData();

  const [form] = Form.useForm<TShippingRuleForm>();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const valueType = Form.useWatch("valueType", form) ?? ValueType.AMOUNT;

  useEffect(() => {
    if (isOpen) {
      form.setFieldsValue(toFormValues(rule));
    }
  }, [isOpen, rule, form]);

  const handleSubmit = async (values: TShippingRuleForm) => {
    try {
      setIsSubmitting(true);

      const dto: TShippingRuleForm = toDto(values);

      if (rule) {
        await serviceMethodsInstance.shippingRulesServiceMethods.update(
          rule._id,
          dto,
        );
      } else {
        await serviceMethodsInstance.shippingRulesServiceMethods.create(dto);
      }

      message.success(
        t(rule ? "chargeRules.ruleUpdated" : "chargeRules.ruleCreated"),
      );

      onOk();
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPercentage: boolean = valueType === ValueType.PERCENTAGE;

  return (
    <Drawer
      title={t(rule ? "shippingRules.editRule" : "shippingRules.newRule")}
      onClose={onClose}
      open={isOpen}
      width={560}
      destroyOnClose
      extra={
        <Button
          type="primary"
          loading={isSubmitting}
          onClick={() => form.submit()}
        >
          {t("common.save")}
        </Button>
      }
    >
      <Form<TShippingRuleForm>
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        disabled={isSubmitting}
      >
        <Form.Item
          name="name"
          label={t("common.name")}
          rules={[
            {
              required: true,
              whitespace: true,
              message: t("chargeRules.nameRequired"),
            },
          ]}
        >
          <Input maxLength={ChargeRulesEnum.MAX_NAME_LENGTH} />
        </Form.Item>

        <Form.Item name="description" label={t("common.description")}>
          <Input.TextArea
            rows={2}
            maxLength={ChargeRulesEnum.MAX_DESCRIPTION_LENGTH}
          />
        </Form.Item>

        <HrCustom className="my-4" />

        <Form.Item name="valueType" label={t("chargeRules.valueType")}>
          <Segmented
            options={Object.values(ValueType).map((each) => ({
              value: each,
              label: t(ChargeRulesEnum.ShippingValueTypeLabels[each]),
            }))}
          />
        </Form.Item>

        {valueType !== ValueType.FREE && (
          <Form.Item
            name="value"
            label={
              isPercentage
                ? t("chargeRules.percentage")
                : t("chargeRules.amount")
            }
            extra={isPercentage ? t("shippingRules.percentageHint") : undefined}
            rules={[
              { required: true, message: t("chargeRules.valueRequired") },
            ]}
          >
            {isPercentage ? (
              <InputNumber
                className="w-full"
                min={0}
                max={ChargeRulesEnum.MAX_PERCENTAGE}
                addonAfter="%"
              />
            ) : (
              <InputNumber
                className="w-full"
                min={0}
                formatter={formatterMoney}
                parser={parserMoney}
              />
            )}
          </Form.Item>
        )}

        {valueType === ValueType.AMOUNT && (
          <Form.Item
            name="chargeMode"
            label={t("chargeRules.chargeModes.label")}
            extra={t("chargeRules.chargeModes.hint")}
          >
            <Segmented
              options={Object.values(ChargeMode).map((each) => ({
                value: each,
                label: t(ChargeRulesEnum.ChargeModeLabels[each]),
              }))}
            />
          </Form.Item>
        )}

        {valueType !== ValueType.FREE && (
          <Form.Item
            name="freeFromAmount"
            label={t("shippingRules.freeFromAmount")}
            extra={t("shippingRules.freeFromAmountHint")}
          >
            <InputNumber
              className="w-full"
              min={0}
              formatter={formatterMoney}
              parser={parserMoney}
            />
          </Form.Item>
        )}

        <HrCustom className="my-4" />

        <p className="mb-3 text-xs text-gray-500">
          {t("shippingRules.regionHint")}
        </p>

        <Form.Item name={["region", "stateCodes"]} label={t("address.state")}>
          <Select
            mode="multiple"
            allowClear
            optionFilterProp="label"
            placeholder={t("shippingRules.anyState")}
            options={states.map((state) => ({
              value: state.code,
              label: `${state.code} - ${state.name}`,
            }))}
          />
        </Form.Item>

        <Form.Item
          name={["region", "cities"]}
          label={t("address.city")}
          extra={t("shippingRules.citiesHint")}
        >
          <Select
            mode="tags"
            allowClear
            open={false}
            suffixIcon={null}
            placeholder={t("shippingRules.anyCity")}
            tokenSeparators={[","]}
          />
        </Form.Item>

        <div className="flex gap-3">
          <Form.Item
            className="flex-1"
            name={["region", "zipStart"]}
            label={t("shippingRules.zipStart")}
            dependencies={[["region", "zipEnd"]]}
            rules={[
              ({ getFieldValue }) => ({
                validator: async (_, zipStart?: string | null) => {
                  const zipEnd: string | null = getFieldValue([
                    "region",
                    "zipEnd",
                  ]);

                  if (!!zipStart?.trim() !== !!zipEnd?.trim()) {
                    throw new Error(t("shippingRules.zipBothRequired"));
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
            label={t("shippingRules.zipEnd")}
          >
            <Input maxLength={10} placeholder="99999-999" />
          </Form.Item>
        </div>

        <Form.Item
          name={["region", "street"]}
          label={t("shippingRules.street")}
          extra={t("shippingRules.streetHint")}
        >
          <Input maxLength={ChargeRulesEnum.MAX_STREET_LENGTH} />
        </Form.Item>

        <HrCustom className="my-4" />

        <ChargeRuleScopeFields />
      </Form>
    </Drawer>
  );
};
