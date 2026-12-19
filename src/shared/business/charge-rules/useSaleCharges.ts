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
  storeAddresses,
  isDelivery,
}: {
  isEnabled?: boolean;
  lines: IChargeLine[];
  /** Where it is delivered; null for a pickup. */
  address: IChargeAddress | null;
  /** Where each store is, by its id: what a pickup is taxed by. */
  storeAddresses?: Record<string, IChargeAddress | null>;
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
  const addressKey: string = JSON.stringify([address, storeAddresses]);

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
        tax: calculateTax({
          rules: taxRules,
          lines,
          channel,
          address: isDelivery ? address : null,
          storeAddresses,
        }),
        hasShippingRules: shippingRules.length > 0,
        hasTaxRules: taxRules.length > 0,
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shippingRules, taxRules, linesKey, addressKey, isDelivery],
  );
};

interface IStoreWithAddresses {
  _id: string;
  addresses?:
    | {
        address1?: string | null;
        city?: string | null;
        zip?: string | null;
        state?: { code: string } | null;
        country?: { code: string } | null;
      }[]
    | null;
}

/** Where each store is, by its id, as the rules read it: its first address. */
export const toStoreChargeAddresses = (
  stores: IStoreWithAddresses[],
): Record<string, IChargeAddress | null> =>
  Object.fromEntries(
    (stores ?? []).map((store: IStoreWithAddresses) => {
      const address = store.addresses?.[0];

      return [
        store._id,
        address
          ? {
              countryCode: address.country?.code ?? null,
              stateCode: address.state?.code ?? null,
              city: address.city ?? null,
              zip: address.zip ?? null,
              street: address.address1 ?? null,
            }
          : null,
      ];
    }),
  );
