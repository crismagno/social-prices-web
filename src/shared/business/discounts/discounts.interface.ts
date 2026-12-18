import PriceRulesEnum from "../price-rules/price-rules.enum";

/**
 * A discount of products: given without asking whenever the purchase fits
 * it. It is of the whole product, so every item the product is kept as gets
 * it. When more than one fits a product, the biggest is the one given.
 */
export interface IDiscount {
  readonly _id: string;
  userId: string;
  name: string;
  description: string | null;
  type: PriceRulesEnum.Type;
  valueType: PriceRulesEnum.ValueType;
  /** Money for an amount, 0 to 100 for a percentage. */
  value: number;
  productIds: string[];
  /** The stores it is given in; empty when it is given in all of them. */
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
