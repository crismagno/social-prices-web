import { useEffect, useMemo, useRef } from "react";

import { UseFormSetValue } from "react-hook-form";

import { normalizePromoCode } from "../../../shared/business/price-rules/price-rules-calculator";
import { IPriceRuleLine } from "../../../shared/business/price-rules/price-rules.interface";
import {
  calculateSaleDiscounts,
  ISaleDiscountsResult,
} from "../../../shared/business/price-rules/sale-discounts-calculator";
import { useFindActiveDiscounts } from "../../discounts/useFindActiveDiscounts";
import { useFindActivePromoCodes } from "../../promo-codes/useFindActivePromoCodes";
import type { TFormSchema, TSaleStoreFormSchema } from "./page";

const toLines = (saleStores: TSaleStoreFormSchema[]): IPriceRuleLine[] =>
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

const signatureOf = (lines: IPriceRuleLine[]): string =>
  lines
    .map((line: IPriceRuleLine) =>
      [line.storeId, line.productId, line.price, line.quantity].join(":"),
    )
    .join("|");

interface Params {
  saleStores: TSaleStoreFormSchema[];
  // The sale being edited, if any: its saved discount is kept as it is.
  saleId: string | null;
  discountNote: string | null;
  // The promo code typed in the sale, if any.
  typedCode: string | null;
  setValue: UseFormSetValue<TFormSchema>;
}

/** What to tell who typed a promo code: nothing while the field is empty. */
export type TPromoCodeStatus = "none" | "applied" | "unknown";

/** What the rules give the sale, for the cart to say where it comes from. */
export interface ISuggestedSaleDiscount {
  promoCodeStatus: TPromoCodeStatus;
  // What the discounts of the products take off.
  discountAmount: number;
  // What the promo code takes off the price they left.
  promoCodeAmount: number;
}

/**
 * Fills the discount of the sale with what its products get: their own
 * discounts first, then the promo code that was typed, over the price those
 * left. It is a suggestion: the field stays open, and what is typed there is
 * kept until the products or the code change again.
 */
export const useSuggestedSaleDiscount = ({
  saleStores,
  saleId,
  discountNote,
  typedCode,
  setValue,
}: Params): ISuggestedSaleDiscount => {
  const { rules: discountRules } = useFindActiveDiscounts();
  const { rules: promoCodeRules } = useFindActivePromoCodes();

  const code: string = normalizePromoCode(typedCode);

  // Everything a discount depends on: the products and the code.
  const signature: string = [signatureOf(toLines(saleStores)), code]
    .filter(Boolean)
    .join("#");

  const result: ISaleDiscountsResult = useMemo(
    () =>
      calculateSaleDiscounts({
        discounts: discountRules,
        promoCodes: promoCodeRules,
        lines: toLines(saleStores),
        typedCode: code,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [discountRules, promoCodeRules, signature],
  );

  // The products the edited sale was saved with: while they are the ones in
  // the form, the discount is the saved one.
  const saved = useRef<{ saleId: string | null; signature: string | null }>({
    saleId,
    signature: null,
  });

  const lastAmount = useRef<number>(0);
  const lastNote = useRef<string | null>(null);

  useEffect(() => {
    if (saved.current.saleId !== saleId) {
      saved.current = { saleId, signature: null };
      lastAmount.current = 0;
      lastNote.current = null;
    }

    if (saleId) {
      if (saved.current.signature === null && signature) {
        saved.current.signature = signature;
      }

      if (!signature || saved.current.signature === signature) {
        return;
      }
    }

    if (result.totalAmount === lastAmount.current) {
      return;
    }

    const note: string | null = result.names.join(", ") || null;

    setValue("discount.amount", result.totalAmount);

    // A note someone typed is theirs: only an empty one, or the one written
    // here before, is replaced.
    if (!discountNote || discountNote === lastNote.current) {
      setValue("discount.note", note);
      lastNote.current = note;
    }

    lastAmount.current = result.totalAmount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, signature, saleId]);

  const getPromoCodeStatus = (): TPromoCodeStatus => {
    if (!code) {
      return "none";
    }

    return result.isCodeKnown ? "applied" : "unknown";
  };

  return {
    promoCodeStatus: getPromoCodeStatus(),
    discountAmount: result.discountAmount,
    promoCodeAmount: result.promoCodeAmount,
  };
};
