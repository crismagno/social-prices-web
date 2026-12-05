/** What a rule that gives a discount may be: shared by discounts and promo codes. */
namespace PriceRulesEnum {
  export enum Type {
    /** Always on the product. */
    SIMPLE = "SIMPLE",
    /** When the cart has at least a number of units of the product. */
    QUANTITY = "QUANTITY",
    /** When every product of the rule is in the cart. */
    COMBO = "COMBO",
  }

  export const TypeLabels = {
    [Type.SIMPLE]: "priceRules.types.simple",
    [Type.QUANTITY]: "priceRules.types.quantity",
    [Type.COMBO]: "priceRules.types.combo",
  };

  /** What each type does, said under the field that picks it. */
  export const TypeHints = {
    [Type.SIMPLE]: "priceRules.typeHints.simple",
    [Type.QUANTITY]: "priceRules.typeHints.quantity",
    [Type.COMBO]: "priceRules.typeHints.combo",
  };

  export enum ValueType {
    AMOUNT = "AMOUNT",
    PERCENTAGE = "PERCENTAGE",
  }

  export const ValueTypeLabels = {
    [ValueType.AMOUNT]: "priceRules.valueTypes.amount",
    [ValueType.PERCENTAGE]: "priceRules.valueTypes.percentage",
  };

  export const MAX_PERCENTAGE: number = 100;

  /** Below two units a quantity rule is a simple one. */
  export const MIN_QUANTITY: number = 2;

  export const MIN_COMBO_PRODUCTS: number = 2;
}

export default PriceRulesEnum;
