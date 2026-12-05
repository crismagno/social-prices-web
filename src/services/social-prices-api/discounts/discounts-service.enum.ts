namespace DiscountsServiceEnum {
  export enum Methods {
    CREATE = "/discounts",
    UPDATE = "/discounts",
    FIND_BY_ID = "/discounts/:discountId",
    FIND_BY_USER = "/discounts/user",
    FIND_ACTIVE = "/discounts/active",
  }
}

export default DiscountsServiceEnum;
