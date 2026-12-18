"use client";

import { createContext, useContext } from "react";

import PriceRulesEnum from "../../../shared/business/price-rules/price-rules.enum";
import { IPriceRule } from "../../../shared/business/price-rules/price-rules.interface";
import { calculateSaleDiscounts } from "../../../shared/business/price-rules/sale-discounts-calculator";
import { formatSiteMoney } from "./site-format";
import useSiteT from "./useSiteT";

/**
 * The discounts of products the site gives, for whatever shows a price. With
 * no provider there is none: the editor's previews show the plain price.
 */
export const SiteDiscountsContext = createContext<IPriceRule[]>([]);

/** What the discounts do to a product before it is in the cart. */
export interface ISiteProductOffer {
  /** The price of one unit bought alone, when a discount lowers it. */
  discountedPrice: number | null;
  /** A discount that asks for more than one unit, or for other products. */
  conditional: IPriceRule | null;
}

export const siteProductOfferOf = (
  rules: IPriceRule[],
  productId: string,
  price: number,
): ISiteProductOffer => {
  const ofProduct: IPriceRule[] = rules.filter(
    (rule: IPriceRule) => rule.isActive && rule.productIds.includes(productId),
  );

  if (!ofProduct.length || price <= 0) {
    return { discountedPrice: null, conditional: null };
  }

  // The same sum the cart does, for one unit alone.
  const alone: number = calculateSaleDiscounts({
    discounts: ofProduct,
    promoCodes: [],
    lines: [{ productId, price, quantity: 1 }],
    typedCode: null,
  }).discountAmount;

  return {
    discountedPrice:
      alone > 0 ? Math.max(Math.round((price - alone) * 100) / 100, 0) : null,
    conditional:
      ofProduct.find(
        (rule: IPriceRule) => rule.type !== PriceRulesEnum.Type.SIMPLE,
      ) ?? null,
  };
};

interface Props {
  product: { _id: string; price: number };
}

/**
 * The price of a product on the site: with a discount, the price it had is
 * struck and the one it has now is shown; a discount that depends on the
 * quantity or on other products is said under it.
 */
export const SiteProductPrice = ({ product }: Props) => {
  const t = useSiteT();

  const rules: IPriceRule[] = useContext(SiteDiscountsContext);

  const { discountedPrice, conditional }: ISiteProductOffer =
    siteProductOfferOf(rules, product._id, product.price);

  const valueOf = (rule: IPriceRule): string =>
    rule.valueType === PriceRulesEnum.ValueType.PERCENTAGE
      ? `${rule.value}%`
      : formatSiteMoney(rule.value);

  return (
    <>
      {discountedPrice === null ? (
        formatSiteMoney(product.price)
      ) : (
        <>
          <s style={{ opacity: 0.55, fontWeight: 400, marginRight: 6 }}>
            {formatSiteMoney(product.price)}
          </s>
          {formatSiteMoney(discountedPrice)}
        </>
      )}
      {conditional && (
        <span
          style={{
            display: "block",
            fontSize: "0.75em",
            fontWeight: 600,
            lineHeight: 1.3,
          }}
        >
          {conditional.type === PriceRulesEnum.Type.QUANTITY
            ? t("storeSite.product.discountQuantity", {
                count: conditional.minQuantity ?? PriceRulesEnum.MIN_QUANTITY,
                value: valueOf(conditional),
              })
            : t("storeSite.product.discountCombo", {
                value: valueOf(conditional),
              })}
        </span>
      )}
    </>
  );
};
