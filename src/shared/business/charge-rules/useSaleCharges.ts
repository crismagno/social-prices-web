import { useEffect, useMemo, useState } from "react";

import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import ChargeRulesEnum from "./charge-rules.enum";
import {
  IChargeAddress,
  IChargeLine,
  IShippingResult,
  IShippingRule,
  ITaxResult,
  ITaxRule,
} from "./charge-rules.interface";
import { calculateShipping } from "./shipping-calculator";
import { calculateTax } from "./tax-calculator";

export interface ISaleCharges {
  shipping: IShippingResult;
  tax: ITaxResult;
  /** Whether the store has any rule of each kind: with none, nothing is suggested. */
  hasShippingRules: boolean;
  hasTaxRules: boolean;
}

/**
 * What a sale made by hand pays of shipping and tax by the store's rules. The
 * screens show it as a suggestion the user can change. A failure to load the
 * rules is silent: the sale goes on without them, as before they existed.
 */
export const useSaleCharges = ({
  isEnabled = true,
  lines,
  address,
  isDelivery,
}: {
  isEnabled?: boolean;
  lines: IChargeLine[];
  address: IChargeAddress | null;
  isDelivery: boolean;
}): ISaleCharges => {
  const [shippingRules, setShippingRules] = useState<IShippingRule[]>([]);

  const [taxRules, setTaxRules] = useState<ITaxRule[]>([]);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let isCurrent: boolean = true;

    serviceMethodsInstance.shippingRulesServiceMethods
      .findActive()
      .then((rules: IShippingRule[]) => isCurrent && setShippingRules(rules))
      .catch(() => undefined);

    serviceMethodsInstance.taxRulesServiceMethods
      .findActive()
      .then((rules: ITaxRule[]) => isCurrent && setTaxRules(rules))
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [isEnabled]);

  // The lines and the address are rebuilt on every render of the screens, so
  // they are compared by what they hold.
  const linesKey: string = JSON.stringify(lines);
  const addressKey: string = JSON.stringify(address);

  return useMemo(
    () => {
      const channel: ChargeRulesEnum.Channel = ChargeRulesEnum.Channel.MANUAL;

      return {
        shipping: calculateShipping({
          rules: shippingRules,
          lines,
          address,
          channel,
          isDelivery,
        }),
        tax: calculateTax({ rules: taxRules, lines, channel }),
        hasShippingRules: shippingRules.length > 0,
        hasTaxRules: taxRules.length > 0,
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shippingRules, taxRules, linesKey, addressKey, isDelivery],
  );
};
