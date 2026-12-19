namespace TaxRulesServiceEnum {
  export enum Methods {
    CREATE = "/tax-rules",
    UPDATE = "/tax-rules",
    REMOVE = "/tax-rules/:taxRuleId",
    FIND_BY_USER_TABLE_STATE = "/tax-rules/userTableState",
    FIND_ACTIVE = "/tax-rules/active",
  }
}

export default TaxRulesServiceEnum;
