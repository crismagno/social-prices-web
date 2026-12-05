import { z } from "zod";

import PriceRulesEnum from "./price-rules.enum";

/**
 * What a discount and a promo code both ask in their forms. The messages are
 * translation keys: the forms show them through `t`.
 */
export const priceRuleFormShape = {
  name: z.string().trim().nonempty("priceRules.errors.nameRequired"),
  description: z.string().trim().nullable(),
  type: z.nativeEnum(PriceRulesEnum.Type),
  valueType: z.nativeEnum(PriceRulesEnum.ValueType),
  value: z.number().nullable(),
  productIds: z.array(z.string()),
  // Empty for a rule of every store.
  storeIds: z.array(z.string()),
  minQuantity: z.number().nullable(),
  useOnSite: z.boolean(),
  isActive: z.boolean(),
  // An ISO date; null for a rule that never expires.
  expiresAt: z.string().nullable(),
};

export interface IPriceRuleFormValues {
  type: PriceRulesEnum.Type;
  valueType: PriceRulesEnum.ValueType;
  value: number | null;
  productIds: string[];
  minQuantity: number | null;
}

/** Reports what is wrong with the values of a rule, field by field. */
export const refinePriceRule = (
  data: IPriceRuleFormValues,
  addIssue: (path: string, message: string) => void,
): void => {
  if (
    data.type === PriceRulesEnum.Type.COMBO &&
    data.productIds.length < PriceRulesEnum.MIN_COMBO_PRODUCTS
  ) {
    addIssue("productIds", "priceRules.errors.comboProducts");
  }

  if (!data.value || data.value <= 0) {
    addIssue("value", "priceRules.errors.valueRequired");
  } else if (
    data.valueType === PriceRulesEnum.ValueType.PERCENTAGE &&
    data.value > PriceRulesEnum.MAX_PERCENTAGE
  ) {
    addIssue("value", "priceRules.errors.percentageMax");
  }

  if (
    data.type === PriceRulesEnum.Type.QUANTITY &&
    (!Number.isInteger(data.minQuantity) ||
      (data.minQuantity ?? 0) < PriceRulesEnum.MIN_QUANTITY)
  ) {
    addIssue("minQuantity", "priceRules.errors.minQuantity");
  }
};
