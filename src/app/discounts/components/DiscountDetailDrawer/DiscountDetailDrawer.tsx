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
import CreateDiscountDto from "../../../../services/social-prices-api/discounts/dto/createDiscount.dto";
import { serviceMethodsInstance } from "../../../../services/social-prices-api/service-methods";
import PriceRulesEnum from "../../../../shared/business/price-rules/price-rules.enum";
import {
  priceRuleFormShape,
  refinePriceRule,
} from "../../../../shared/business/price-rules/price-rules-form";
import { IDiscount } from "../../../../shared/business/discounts/discounts.interface";
import { useFindDiscountById } from "../../useFindDiscountById";

// The messages are translation keys: the form shows them through `t`.
const formSchema = z.object(priceRuleFormShape).superRefine((data, context) => {
  const addIssue = (path: string, message: string) =>
    context.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

  // A discount is of products: with none it would be of nothing.
  if (!data.productIds.length) {
    addIssue("productIds", "discounts.productsRequired");
  }

  refinePriceRule(data, addIssue);
});

type TFormSchema = z.infer<typeof formSchema>;

interface Props {
  isOpen: boolean;
  discountId?: string;
  // The product a new discount starts with: the one it was asked from.
  initialProductId?: string;
  onClose: () => void;
  onOk: (discount: IDiscount) => void;
}

const toFormValues = (
  discount: IDiscount | null,
  initialProductId?: string,
): TFormSchema => ({
  name: discount?.name ?? "",
  description: discount?.description ?? null,
  type: discount?.type ?? PriceRulesEnum.Type.SIMPLE,
  valueType: discount?.valueType ?? PriceRulesEnum.ValueType.PERCENTAGE,
  value: discount?.value ?? null,
  productIds:
    discount?.productIds ?? (initialProductId ? [initialProductId] : []),
  storeIds: discount?.storeIds ?? [],
  minQuantity: discount?.minQuantity ?? null,
  useOnSite: discount?.useOnSite ?? false,
  isActive: discount?.isActive ?? true,
  expiresAt: discount?.expiresAt
    ? new Date(discount.expiresAt).toISOString()
    : null,
});

export const DiscountDetailDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  onOk,
  discountId,
  initialProductId,
}) => {
  const { message } = App.useApp();
  const { t } = useLanguageData();

  const { isLoading, discount } = useFindDiscountById(discountId);

  const isEditMode: boolean = !!discountId && !!discount;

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
    setFormValues(toFormValues(discount, initialProductId));
  }, [discount, isOpen, initialProductId]);

  const type: PriceRulesEnum.Type = watch("type");

  if (discountId && isLoading) {
    return <LoadingFull />;
  }

  if (discountId && !discount) {
    return null;
  }

  const errorOf = (field: string): string | undefined => {
    const key: string | undefined = errors[field as keyof TFormSchema]?.message;

    return key ? t(key) : undefined;
  };

  const onSubmit: SubmitHandler<TFormSchema> = async (data: TFormSchema) => {
    try {
      setIsSubmitting(true);

      const createDiscountDto: CreateDiscountDto = {
        name: data.name,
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

      const saved: IDiscount = isEditMode
        ? await serviceMethodsInstance.discountsServiceMethods.update({
            ...createDiscountDto,
            discountId: discountId!,
          })
        : await serviceMethodsInstance.discountsServiceMethods.create(
            createDiscountDto,
          );

      message.success(
        isEditMode
          ? t("discounts.updatedSuccessfully")
          : t("discounts.createdSuccessfully"),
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
        discountId
          ? `${t("discounts.editDiscount")}: ${discount?.name}`
          : t("discounts.newDiscount")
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
              placeholder={t("discounts.enterName")}
              errorMessage={errorOf("name")}
              maxLength={200}
            />
          </Col>

          <PriceRuleFields
            control={control}
            type={type}
            valueType={watch("valueType")}
            hasProducts={watch("productIds")?.length > 0}
            errorOf={errorOf}
            productsHint={t("priceRules.allVariations")}
          />

          <PriceRuleStoresField control={control} errorOf={errorOf} />

          <PriceRuleExpiryField control={control} errorOf={errorOf} />

          <Col xs={24}>
            <TextareaCustomAntd
              controller={{ control, name: "description" }}
              label={t("common.description")}
              placeholder={t("discounts.enterDescription")}
              rows={2}
            />
          </Col>

          <PriceRuleSwitch
            control={control}
            name="useOnSite"
            label={t("priceRules.useOnSite")}
            hint={t("discounts.useOnSiteHint")}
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
