import { useEffect, useRef } from "react";

import { UseFormSetValue } from "react-hook-form";

import { toChargeLines } from "../../../shared/business/charge-rules/charge-lines";
import {
  ISaleCharges,
  toStoreChargeAddresses,
  useSaleCharges,
} from "../../../shared/business/charge-rules/useSaleCharges";
import { IStore } from "../../../shared/business/stores/stores.interface";
import SalesEnum from "../../../shared/business/sales/sales.enum";
import type { TFormSchema, TSaleStoreFormSchema } from "./page";

interface ISaleLine {
  productId: string;
  storeId: string;
  price: number;
  quantity: number;
}

const toLines = (saleStores: TSaleStoreFormSchema[]): ISaleLine[] =>
  (saleStores ?? []).flatMap((saleStore: TSaleStoreFormSchema) =>
    (saleStore.products ?? [])
      .filter((product) => product.isValid && product.quantity > 0)
      .map((product) => ({
        productId: product.productId,
        storeId: saleStore.storeId,
        price: product.price,
        quantity: product.quantity,
      })),
  );

interface IAmountNote {
  amount: number | null;
  note: string | null;
}

interface Params {
  saleStores: TSaleStoreFormSchema[];
  // The sale being edited, if any: its saved amounts are kept as they are.
  saleId: string | null;
  deliveryType: string;
  discountAmount: number;
  address: {
    countryCode?: string | null;
    stateCode?: string | null;
    city?: string | null;
    zip?: string | null;
    address1?: string | null;
  } | null;
  shipping: IAmountNote;
  tax: IAmountNote;
  // Every store of the user: a pickup is taxed by where its store is.
  stores: IStore[];
  setValue: UseFormSetValue<TFormSchema>;
}

/** What the rules give one field of the sale, for the cart to act on. */
export interface ISuggestedSaleCharge {
  // The field holds something else than what the rules give now.
  isChanged: boolean;
  // Puts back what the rules give.
  recalculate: () => void;
}

export interface ISuggestedSaleCharges {
  shipping: ISuggestedSaleCharge & {
    // Rules exist, the address is filled, and none of them reaches it.
    isRuleMissing: boolean;
  };
  tax: ISuggestedSaleCharge;
}

/**
 * Fills the shipping and the tax of the sale with what the store's rules
 * give. It is a suggestion: the fields stay open, and what is typed there is
 * kept until the products, the discount or the address change again.
 */
export const useSuggestedSaleCharges = ({
  saleStores,
  saleId,
  deliveryType,
  discountAmount,
  address,
  shipping,
  tax,
  stores,
  setValue,
}: Params): ISuggestedSaleCharges => {
  const isDelivery: boolean = deliveryType === SalesEnum.DeliveryType.DELIVERY;

  const lines: ISaleLine[] = toLines(saleStores);

  const charges: ISaleCharges = useSaleCharges({
    lines: toChargeLines(lines, discountAmount),
    address:
      isDelivery && address
        ? {
            countryCode: address.countryCode || null,
            stateCode: address.stateCode || null,
            city: address.city || null,
            zip: address.zip || null,
            street: address.address1 || null,
          }
        : null,
    storeAddresses: toStoreChargeAddresses(stores),
    isDelivery,
  });

  const shippingNote: string | null = charges.shipping.names.join(", ") || null;

  const taxNote: string | null = charges.tax.names.join(", ") || null;

  // Everything the amounts depend on, besides the rules: while the edited
  // sale is as it was opened, its saved amounts stay.
  const signature: string = lines.length
    ? JSON.stringify([
        lines,
        discountAmount,
        isDelivery,
        isDelivery
          ? [
              address?.countryCode,
              address?.stateCode,
              address?.city,
              address?.zip,
              address?.address1,
            ]
          : null,
      ])
    : "";

  const saved = useRef<{ saleId: string | null; signature: string | null }>({
    saleId,
    signature: null,
  });

  const last = useRef({
    shipping: { amount: 0, note: null as string | null },
    tax: { amount: 0, note: null as string | null },
  });

  const apply = (
    name: "shipping" | "tax",
    amount: number,
    note: string | null,
    current: IAmountNote,
  ) => {
    setValue(`${name}.amount`, amount);

    // A note someone typed is theirs: only an empty one, or the one written
    // here before, is replaced.
    if (!current.note || current.note === last.current[name].note) {
      setValue(`${name}.note`, note);
      last.current[name].note = note;
    }

    last.current[name].amount = amount;
  };

  useEffect(() => {
    if (saved.current.saleId !== saleId) {
      saved.current = { saleId, signature: null };
    }

    if (saleId) {
      if (saved.current.signature === null && signature) {
        saved.current.signature = signature;
      }

      if (!signature || saved.current.signature === signature) {
        return;
      }
    }

    if (charges.shipping.amount !== last.current.shipping.amount) {
      apply("shipping", charges.shipping.amount, shippingNote, shipping);
    }

    if (charges.tax.amount !== last.current.tax.amount) {
      apply("tax", charges.tax.amount, taxNote, tax);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charges.shipping.amount, charges.tax.amount, signature, saleId]);

  return {
    shipping: {
      isChanged:
        isDelivery &&
        charges.hasShippingRules &&
        (shipping.amount ?? 0) !== charges.shipping.amount,
      isRuleMissing:
        isDelivery &&
        charges.hasShippingRules &&
        lines.length > 0 &&
        !!address?.city?.trim() &&
        !!address?.stateCode &&
        !charges.shipping.isDeliverable,
      recalculate: () =>
        apply("shipping", charges.shipping.amount, shippingNote, {
          amount: shipping.amount,
          note: null,
        }),
    },
    tax: {
      isChanged:
        charges.hasTaxRules && (tax.amount ?? 0) !== charges.tax.amount,
      recalculate: () =>
        apply("tax", charges.tax.amount, taxNote, {
          amount: tax.amount,
          note: null,
        }),
    },
  };
};
