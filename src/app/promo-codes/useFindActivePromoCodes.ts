import { useEffect, useState } from "react";

import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { toPromoCodeRule } from "../../shared/business/promo-codes/promo-code-rule";
import { IPromoCode } from "../../shared/business/promo-codes/promo-codes.interface";
import { IPriceRule } from "../../shared/business/price-rules/price-rules.interface";

/**
 * The promo codes that are on, for the sale screens to check what is typed. A failure
 * is silent: the sale goes on without them, as before they existed.
 */
export const useFindActivePromoCodes = (
  isEnabled: boolean = true,
): { rules: IPriceRule[] } => {
  const [rules, setRules] = useState<IPriceRule[]>([]);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let isCurrent: boolean = true;

    serviceMethodsInstance.promoCodesServiceMethods
      .findActive()
      .then((promoCodes: IPromoCode[]) => {
        if (isCurrent) {
          setRules(promoCodes.map(toPromoCodeRule));
        }
      })
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [isEnabled]);

  return { rules };
};
