namespace ShippingRulesServiceEnum {
  export enum Methods {
    CREATE = "/shipping-rules",
    UPDATE = "/shipping-rules",
    REMOVE = "/shipping-rules/:shippingRuleId",
    FIND_BY_USER_TABLE_STATE = "/shipping-rules/userTableState",
    FIND_ACTIVE = "/shipping-rules/active",
  }
}

export default ShippingRulesServiceEnum;
