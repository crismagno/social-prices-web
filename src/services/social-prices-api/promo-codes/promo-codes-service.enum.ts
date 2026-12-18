namespace PromoCodesServiceEnum {
  export enum Methods {
    CREATE = "/promo-codes",
    UPDATE = "/promo-codes",
    FIND_BY_ID = "/promo-codes/:promoCodeId",
    FIND_ACTIVE = "/promo-codes/active",
    FIND_BY_USER_TABLE_STATE = "/promo-codes/userTableState",
  }
}

export default PromoCodesServiceEnum;
