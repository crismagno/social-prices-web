"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import { normalizePromoCode } from "../../../shared/business/price-rules/price-rules-calculator";
import {
  calculateSaleDiscounts,
  ISaleDiscountsResult,
} from "../../../shared/business/price-rules/sale-discounts-calculator";
import { IPriceRule } from "../../../shared/business/price-rules/price-rules.interface";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import {
  IPublicSiteProduct,
  ISiteCartItem,
} from "../../../shared/business/store-sites/store-sites.types";
import { ISiteCartApi } from "../template.types";

export interface ISiteCartLine {
  product: IPublicSiteProduct;
  quantity: number;
  lineTotal: number;
  /** What the discounts and the promo code take off this line. */
  discount: number;
}

export interface ISiteCart extends ISiteCartApi {
  items: ISiteCartItem[];
  /** What can be ordered right now. */
  lines: ISiteCartLine[];
  /** Kept in the cart from before, but no longer sold or out of stock. */
  unavailableIds: string[];
  subtotal: number;
  /** What the discounts of the products take off; 0 when none applies. */
  discount: number;
  /** What the promo code takes off the price the discounts left. */
  promoCodeDiscount: number;
  /** The code the visitor typed and the site accepted; null when none. */
  promoCode: string | null;
  /** Asks the site for the code; says how it went, never throws. */
  applyPromoCode: (code: string) => Promise<TApplyPromoCode>;
  removePromoCode: () => void;
  /** The subtotal after the discounts and the promo code. */
  total: number;
  isOpen: boolean;
  close: () => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

/** How asking for a promo code went. */
export type TApplyPromoCode = "applied" | "invalid" | "tooMany" | "failed";

const storageKey = (slug: string): string => `store-site-cart:${slug}`;

const clampQuantity = (quantity: number): number =>
  Math.max(
    0,
    Math.min(StoreSitesEnum.MAX_ORDER_ITEM_QUANTITY, Math.floor(quantity) || 0),
  );

const readStored = (slug: string): ISiteCartItem[] => {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(storageKey(slug)) ?? "[]",
    );

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(
        (item: any) =>
          typeof item?.productId === "string" && clampQuantity(item?.quantity),
      )
      .map((item: any): ISiteCartItem => ({
        productId: item.productId,
        quantity: clampQuantity(item.quantity),
      }))
      .slice(0, StoreSitesEnum.MAX_ORDER_ITEMS);
  } catch {
    return [];
  }
};

/** The visitor's cart of one site, kept in this browser until the order. */
const useSiteCart = (
  slug: string,
  products: IPublicSiteProduct[],
  isEnabled: boolean = true,
  discountRules: IPriceRule[] = [],
): ISiteCart => {
  const [items, setItems] = useState<ISiteCartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  // The rule of the code the visitor typed: kept for this visit only, and
  // checked again by the server when the order is sent.
  const [typedRule, setTypedRule] = useState<IPriceRule | null>(null);

  const applyPromoCode = useCallback(
    async (code: string): Promise<TApplyPromoCode> => {
      try {
        setTypedRule(
          await serviceMethodsInstance.storeSitesServiceMethods.checkPromoCode(
            slug,
            normalizePromoCode(code),
          ),
        );

        return "applied";
      } catch (error: any) {
        const status: number | undefined = error?.response?.status;

        if (status === 429) {
          return "tooMany";
        }

        return status === 404 || status === 400 ? "invalid" : "failed";
      }
    },
    [slug],
  );

  const removePromoCode = useCallback(() => setTypedRule(null), []);

  useEffect(() => {
    if (isEnabled) {
      setItems(readStored(slug));
    }

    setIsLoaded(true);
  }, [slug, isEnabled]);

  useEffect(() => {
    if (!isLoaded || !isEnabled) {
      return;
    }

    try {
      window.localStorage.setItem(storageKey(slug), JSON.stringify(items));
    } catch {
      // Storage full or blocked: the cart still works for this visit.
    }
  }, [items, isLoaded, isEnabled, slug]);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const next: number = clampQuantity(quantity);

    setItems((current: ISiteCartItem[]) => {
      const others: ISiteCartItem[] = current.filter(
        (item: ISiteCartItem) => item.productId !== productId,
      );

      if (!next) {
        return others;
      }

      const exists: boolean = others.length !== current.length;

      if (!exists && current.length >= StoreSitesEnum.MAX_ORDER_ITEMS) {
        return current;
      }

      return exists
        ? current.map((item: ISiteCartItem) =>
            item.productId === productId ? { productId, quantity: next } : item,
          )
        : [...current, { productId, quantity: next }];
    });
  }, []);

  const quantityOf = useCallback(
    (productId: string): number =>
      items.find((item: ISiteCartItem) => item.productId === productId)
        ?.quantity ?? 0,
    [items],
  );

  const add = useCallback(
    (productId: string) => {
      if (!isEnabled) {
        return;
      }

      setQuantity(productId, quantityOf(productId) + 1);
      setIsOpen(true);
    },
    [isEnabled, quantityOf, setQuantity],
  );

  const { lines, unavailableIds, subtotal, discount, promoCodeDiscount } =
    useMemo(() => {
      const productById: Map<string, IPublicSiteProduct> = new Map(
        products.map((product: IPublicSiteProduct) => [product._id, product]),
      );

      const available: ISiteCartLine[] = [];
      const unavailable: string[] = [];

      items.forEach(({ productId, quantity }: ISiteCartItem) => {
        const product: IPublicSiteProduct | undefined =
          productById.get(productId);

        if (product?.isAvailable) {
          available.push({
            product,
            quantity,
            lineTotal: Math.round(product.price * quantity * 100) / 100,
            discount: 0,
          });
        } else {
          unavailable.push(productId);
        }
      });

      const availableSubtotal: number =
        Math.round(
          available.reduce(
            (total: number, line: ISiteCartLine) => total + line.lineTotal,
            0,
          ) * 100,
        ) / 100;

      // The discounts of the products first, then the code over what is left:
      // the same sum the server does when the order arrives.
      const discounts: ISaleDiscountsResult = calculateSaleDiscounts({
        discounts: discountRules,
        promoCodes: typedRule ? [typedRule] : [],
        lines: available.map((line: ISiteCartLine) => ({
          productId: line.product._id,
          price: line.product.price,
          quantity: line.quantity,
        })),
        typedCode: typedRule?.code,
      });

      return {
        lines: available.map((line: ISiteCartLine, index: number) => ({
          ...line,
          discount: Math.min(
            discounts.lines[index]?.amount ?? 0,
            line.lineTotal,
          ),
        })),
        unavailableIds: unavailable,
        subtotal: availableSubtotal,
        discount: Math.min(discounts.discountAmount, availableSubtotal),
        promoCodeDiscount: Math.min(
          discounts.promoCodeAmount,
          Math.max(availableSubtotal - discounts.discountAmount, 0),
        ),
      };
    }, [items, products, discountRules, typedRule]);

  return {
    items,
    lines,
    unavailableIds,
    subtotal,
    discount,
    promoCodeDiscount,
    total: Math.round((subtotal - discount - promoCodeDiscount) * 100) / 100,
    promoCode: typedRule?.code ?? null,
    applyPromoCode,
    removePromoCode,
    count: items.reduce(
      (total: number, item: ISiteCartItem) => total + item.quantity,
      0,
    ),
    quantityOf,
    add,
    setQuantity,
    remove: useCallback(
      (productId: string) => setQuantity(productId, 0),
      [setQuantity],
    ),
    clear: useCallback(() => {
      setItems([]);
      setTypedRule(null);
    }, []),
    isOpen,
    open: useCallback(() => isEnabled && setIsOpen(true), [isEnabled]),
    close: useCallback(() => setIsOpen(false), []),
  };
};

export default useSiteCart;
