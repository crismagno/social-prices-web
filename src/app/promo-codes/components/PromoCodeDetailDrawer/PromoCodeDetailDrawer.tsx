import { useEffect, useState } from "react";

import { App, Button, Col, Drawer, Row } from "antd";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";

import handleClientError from "../../../../components/common/HandleClientError/HandleClientError";
import HrCustom from "../../../../components/common/HrCustom/HrCustom";
import LoadingFull from "../../../../components/common/LoadingFull/LoadingFull";
import {
  PriceRuleExpiryField,
  PriceRuleFields,
  PriceRuleStoresField,
  PriceRuleSwitch,
} from "../../../../components/common/PriceRuleFields/PriceRuleFields";
import { InputCustomAntd } from "../../../../components/custom/antd/InputCustomAntd/InputCustomAntd";
import { TextareaCustomAntd } from "../../../../components/custom/antd/TextareaCustomAntd/TextareaCustomAntd";
import useLanguageData from "../../../../data/context/language/useLanguageData";
import CreatePromoCodeDto from "../../../../services/social-prices-api/promo-codes/dto/createPromoCode.dto";
import { serviceMethodsInstance } from "../../../../services/social-prices-api/service-methods";
import { normalizePromoCode } from "../../../../shared/business/price-rules/price-rules-calculator";
import PriceRulesEnum from "../../../../shared/business/price-rules/price-rules.enum";
import {
  priceRuleFormShape,
  refinePriceRule,
} from "../../../../shared/business/price-rules/price-rules-form";
import PromoCodesEnum from "../../../../shared/business/promo-codes/promo-codes.enum";
import { IPromoCode } from "../../../../shared/business/promo-codes/promo-codes.interface";
import { useFindPromoCodeById } from "../../useFindPromoCodeById";

// The messages are translation keys: the form shows them through `t`.
const formSchema = z
  .object({
    ...priceRuleFormShape,
    code: z.string().trim().nullable(),
  })
  .superRefine((data, context) => {
    const addIssue = (path: string, message: string) =>
      context.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    // No products is fine here: the code is then valid for the whole purchase.
    refinePriceRule(data, addIssue);

    const code: string = normalizePromoCode(data.code);

    if (!code) {
      addIssue("code", "promoCodes.errors.codeRequired");
    } else if (!PromoCodesEnum.CODE_PATTERN.test(code)) {
      addIssue("code", "promoCodes.errors.codeInvalid");
    }
  });

type TFormSchema = z.infer<typeof formSchema>;

interface Props {
  isOpen: boolean;
  promoCodeId?: string;
  onClose: () => void;
  onOk: (promoCode: IPromoCode) => void;
}

const toFormValues = (promoCode: IPromoCode | null): TFormSchema => ({
  name: promoCode?.name ?? "",
  code: promoCode?.code ?? null,
  description: promoCode?.description ?? null,
  type: promoCode?.type ?? PriceRulesEnum.Type.SIMPLE,
  valueType: promoCode?.valueType ?? PriceRulesEnum.ValueType.PERCENTAGE,
  value: promoCode?.value ?? null,
  productIds: promoCode?.productIds ?? [],
  storeIds: promoCode?.storeIds ?? [],
  minQuantity: promoCode?.minQuantity ?? null,
  useOnSite: promoCode?.useOnSite ?? false,
  isActive: promoCode?.isActive ?? true,
  expiresAt: promoCode?.expiresAt
    ? new Date(promoCode.expiresAt).toISOString()
    : null,
});

export const PromoCodeDetailDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  onOk,
  promoCodeId,
}) => {
  const { message } = App.useApp();
  const { t } = useLanguageData();

  const { isLoading, promoCode } = useFindPromoCodeById(promoCodeId);

  const isEditMode: boolean = !!promoCodeId && !!promoCode;

  const [formValues, setFormValues] = useState<TFormSchema>(toFormValues(null));

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    handleSubmit,
    formState: { errors },
    control,
    watch,
  } = useForm<TFormSchema>({
    values: formValues,
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    setFormValues(toFormValues(promoCode));
  }, [promoCode, isOpen]);

  const type: PriceRulesEnum.Type = watch("type");

  if (promoCodeId && isLoading) {
    return <LoadingFull />;
  }

  if (promoCodeId && !promoCode) {
    return null;
  }

  const errorOf = (field: string): string | undefined => {
    const key: string | undefined = errors[field as keyof TFormSchema]?.message;

    return key ? t(key) : undefined;
  };

  const onSubmit: SubmitHandler<TFormSchema> = async (data: TFormSchema) => {
    try {
      setIsSubmitting(true);

      const createPromoCodeDto: CreatePromoCodeDto = {
        name: data.name,
        code: normalizePromoCode(data.code),
        description: data.description || null,
        type: data.type,
        valueType: data.valueType,
        value: data.value ?? 0,
        productIds: data.productIds,
        storeIds: data.storeIds,
        minQuantity:
          data.type === PriceRulesEnum.Type.QUANTITY ? data.minQuantity : null,
        useOnSite: data.useOnSite,
        isActive: data.isActive,
        expiresAt: data.expiresAt,
      };

      const saved: IPromoCode = isEditMode
        ? await serviceMethodsInstance.promoCodesServiceMethods.update({
            ...createPromoCodeDto,
            promoCodeId: promoCodeId!,
          })
        : await serviceMethodsInstance.promoCodesServiceMethods.create(
            createPromoCodeDto,
          );

      message.success(
        isEditMode
          ? t("promoCodes.updatedSuccessfully")
          : t("promoCodes.createdSuccessfully"),
      );

      setFormValues(toFormValues(null));

      onOk(saved);
    } catch (error) {
      handleClientError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormValues(toFormValues(null));

    onClose();
  };

  return (
    <Drawer
      title={
        promoCodeId
          ? `${t("promoCodes.editPromoCode")}: ${promoCode?.name}`
          : t("promoCodes.newPromoCode")
      }
      onClose={handleClose}
      open={isOpen}
      size="large"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <Row gutter={[16, 16]}>
          <Col xs={24}>
            <InputCustomAntd
              controller={{ control, name: "name" }}
              label={t("common.name")}
              placeholder={t("promoCodes.enterName")}
              errorMessage={errorOf("name")}
              maxLength={200}
            />
          </Col>

          <Col xs={24}>
            <InputCustomAntd
              controller={{ control, name: "code" }}
              label={t("promoCodes.code")}
              placeholder={t("promoCodes.enterCode")}
              errorMessage={errorOf("code")}
              maxLength={30}
              style={{ textTransform: "uppercase" }}
            />

            <div className="mt-1 text-xs text-slate-500">
              {t("promoCodes.codeHint")} {t("promoCodes.onTopHint")}
            </div>
          </Col>

          <PriceRuleFields
            control={control}
            type={type}
            valueType={watch("valueType")}
            hasProducts={watch("productIds")?.length > 0}
            errorOf={errorOf}
            productsHint={
              type === PriceRulesEnum.Type.COMBO
                ? t("priceRules.allVariations")
                : `${t("promoCodes.allProductsHint")} ${t("priceRules.allVariations")}`
            }
          />

          <PriceRuleStoresField control={control} errorOf={errorOf} />

          <PriceRuleExpiryField control={control} errorOf={errorOf} />

          <Col xs={24}>
            <TextareaCustomAntd
              controller={{ control, name: "description" }}
              label={t("common.description")}
              placeholder={t("promoCodes.enterDescription")}
              rows={2}
            />
          </Col>

          <PriceRuleSwitch
            control={control}
            name="useOnSite"
            label={t("priceRules.useOnSite")}
            hint={t("promoCodes.useOnSiteHint")}
          />

          <PriceRuleSwitch
            control={control}
            name="isActive"
            label={t("priceRules.isActive")}
            hint={t("priceRules.isActiveHint")}
          />
        </Row>

        <HrCustom className="my-7" />

        <div className="flex justify-center my-5">
          <Button
            type="default"
            className="mr-2"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {t("common.cancel")}
          </Button>

          <Button
            type="primary"
            onClick={handleSubmit(onSubmit)}
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            {isEditMode ? t("common.save") : t("common.create")}
          </Button>
        </div>
      </form>
    </Drawer>
  );
};
