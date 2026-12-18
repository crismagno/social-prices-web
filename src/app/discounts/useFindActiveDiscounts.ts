import { useEffect, useState } from "react";

import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { toDiscountRule } from "../../shared/business/discounts/discount-rule";
import { IDiscount } from "../../shared/business/discounts/discounts.interface";
import { IPriceRule } from "../../shared/business/price-rules/price-rules.interface";

/**
 * The discounts of products that are on, for the sale screens to apply. A
 * failure is silent: the sale goes on without them, as before they existed.
 */
export const useFindActiveDiscounts = (
  isEnabled: boolean = true,
): { rules: IPriceRule[] } => {
  const [rules, setRules] = useState<IPriceRule[]>([]);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let isCurrent: boolean = true;

    serviceMethodsInstance.discountsServiceMethods
      .findActive()
      .then((discounts: IDiscount[]) => {
        if (isCurrent) {
          setRules(discounts.map(toDiscountRule));
        }
      })
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [isEnabled]);

  return { rules };
};
