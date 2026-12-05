import PriceRulesEnum from "../price-rules/price-rules.enum";

/**
 * A promotional code: a rule that gives a discount. With products it is of
 * those products, each with every item it is kept as; with none it is of the
 * whole purchase. It is given only when its code is typed, and comes off
 * the price the discounts of the products left.
 */
export interface IPromoCode {
  readonly _id: string;
  userId: string;
  name: string;
  /** Upper case, unique for the user; null when it needs no typing. */
  code: string | null;
  description: string | null;
  type: PriceRulesEnum.Type;
  valueType: PriceRulesEnum.ValueType;
  /** Money for an amount, 0 to 100 for a percentage. */
  value: number;
  productIds: string[];
  /** The stores it is valid in; empty when it is valid in all of them. */
  storeIds: string[];
  /** Only for a quantity rule: the units of the product that turn it on. */
  minQuantity: number | null;
  /** Whether a visitor of the store's site gets it too. */
  useOnSite: boolean;
  isActive: boolean;
  /** When it stops being given; null when it never does. */
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
