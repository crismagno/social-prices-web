import ChargeRulesEnum from "./charge-rules.enum";
import { IShippingRule, ITaxRule } from "./charge-rules.interface";

/** A shipping rule as the API stores it: what the calculator reads and more. */
export interface IShippingRuleEntity extends IShippingRule {
  userId: string;
  description: string | null;
  method: ChargeRulesEnum.ShippingMethod;
  createdAt: string | Date;
}

/** A tax rule as the API stores it. */
export interface ITaxRuleEntity extends ITaxRule {
  userId: string;
  description: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

/** What is sent to create or change a shipping rule. */
export type TShippingRuleForm = Pick<
  IShippingRuleEntity,
  | "name"
  | "description"
  | "valueType"
  | "value"
  | "chargeMode"
  | "freeFromAmount"
  | "productIds"
  | "storeIds"
  | "channels"
  | "region"
  | "startAt"
  | "expireAt"
  | "isActive"
>;

/** What is sent to create or change a tax rule. */
export type TTaxRuleForm = Pick<
  ITaxRuleEntity,
  | "name"
  | "description"
  | "valueType"
  | "value"
  | "chargeMode"
  | "productIds"
  | "storeIds"
  | "channels"
  | "region"
  | "startAt"
  | "expireAt"
  | "exemptFromAmount"
  | "isActive"
>;
