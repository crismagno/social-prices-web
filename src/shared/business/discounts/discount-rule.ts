import { IPriceRule } from "../price-rules/price-rules.interface";
import { IDiscount } from "./discounts.interface";

/** A stored discount as the calculator reads it: with no code to type. */
export const toDiscountRule = (discount: IDiscount): IPriceRule => ({
  _id: String(discount._id),
  name: discount.name,
  code: null,
  type: discount.type,
  valueType: discount.valueType,
  value: discount.value,
  productIds: (discount.productIds ?? []).map(String),
  storeIds: (discount.storeIds ?? []).map(String),
  minQuantity: discount.minQuantity ?? null,
  isActive: discount.isActive,
});
