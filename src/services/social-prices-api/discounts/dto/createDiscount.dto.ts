import PriceRulesEnum from "../../../../shared/business/price-rules/price-rules.enum";

export default class CreateDiscountDto {
  name: string = "";
  description: string | null = null;
  type: PriceRulesEnum.Type = PriceRulesEnum.Type.SIMPLE;
  valueType: PriceRulesEnum.ValueType = PriceRulesEnum.ValueType.PERCENTAGE;
  value: number = 0;
  productIds: string[] = [];
  storeIds: string[] = [];
  minQuantity: number | null = null;
  useOnSite: boolean = false;
  isActive: boolean = true;
  /** An ISO date; null for a rule that never expires. */
  expiresAt: string | null = null;
}
