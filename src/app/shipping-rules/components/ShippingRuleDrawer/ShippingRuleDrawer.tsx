import { useEffect, useState } from "react";

import { App, Button, Drawer, Form, Input, InputNumber, Segmented } from "antd";

import {
  ChargeRuleDatesFields,
  ChargeRuleRegionFields,
  ChargeRuleScopeFields,
  toDatesFormValues,
  toRegionDto,
  toRegionFormValues,
} from "../../../../components/common/ChargeRuleFields/ChargeRuleFields";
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
  region: toRegionFormValues(rule?.region),
  ...toDatesFormValues(rule),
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
  region: toRegionDto(values.region),
  startAt: values.startAt ?? null,
  expireAt: values.expireAt ?? null,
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

        <ChargeRuleRegionFields
          hint={t("shippingRules.regionHint")}
          hasStreet
        />

        <HrCustom className="my-4" />

        <ChargeRuleDatesFields hint={t("shippingRules.datesHint")} />

        <HrCustom className="my-4" />

        <ChargeRuleScopeFields />
      </Form>
    </Drawer>
  );
};
