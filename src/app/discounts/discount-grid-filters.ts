import { IDiscount } from "../../shared/business/discounts/discounts.interface";
import { isPriceRuleExpired } from "../../shared/business/price-rules/price-rules-expiry";

/**
 * The filters of the grid that are of the discounts, by the key of their
 * column. The grid lists products, so these never go to the products query
 * as they are: they pick discounts, and the products of those are asked for.
 */
export const DiscountGridFilter = {
  DISCOUNTS: "discountIds",
  TYPE: "discountType",
  STORES: "discountStores",
  EXPIRY: "discountExpiry",
  ON_SITE: "discountOnSite",
  ACTIVE: "discountActive",
} as const;

/** In the stores filter: the discounts given in every store. */
export const ALL_STORES_FILTER: string = "ALL_STORES";

export const DiscountExpiryFilter = {
  NONE: "NONE",
  VALID: "VALID",
  EXPIRED: "EXPIRED",
} as const;

/** An id no product has: asks the products query for nothing. */
export const NO_PRODUCT_ID: string = "000000000000000000000000";

type TFilters = Record<string, unknown> | null | undefined;

const valuesOf = (filters: TFilters, key: string): unknown[] => {
  const values: unknown = filters?.[key];

  return Array.isArray(values) ? values : [];
};

const expiryOf = (discount: IDiscount, now: Date): string => {
  if (!discount.expiresAt) {
    return DiscountExpiryFilter.NONE;
  }

  return isPriceRuleExpired(discount.expiresAt, now)
    ? DiscountExpiryFilter.EXPIRED
    : DiscountExpiryFilter.VALID;
};

/**
 * The discounts the filters of the grid leave, or null when none of those
 * filters is on. Within a filter any chosen value is enough; a discount has
 * to pass all the filters that are on.
 */
export const filterDiscounts = (
  discounts: IDiscount[],
  filters: TFilters,
  now: Date = new Date(),
): IDiscount[] | null => {
  const ids: unknown[] = valuesOf(filters, DiscountGridFilter.DISCOUNTS);
  const types: unknown[] = valuesOf(filters, DiscountGridFilter.TYPE);
  const stores: unknown[] = valuesOf(filters, DiscountGridFilter.STORES);
  const expiries: unknown[] = valuesOf(filters, DiscountGridFilter.EXPIRY);
  const onSite: unknown[] = valuesOf(filters, DiscountGridFilter.ON_SITE);
  const active: unknown[] = valuesOf(filters, DiscountGridFilter.ACTIVE);

  const isOn: boolean = [ids, types, stores, expiries, onSite, active].some(
    (values: unknown[]) => values.length > 0,
  );

  if (!isOn) {
    return null;
  }

  return discounts.filter((discount: IDiscount) => {
    const storeIds: string[] = discount.storeIds ?? [];

    const isOfStores: boolean = storeIds.length
      ? storeIds.some((storeId: string) => stores.includes(storeId))
      : stores.includes(ALL_STORES_FILTER);

    return (
      (!ids.length || ids.includes(discount._id)) &&
      (!types.length || types.includes(discount.type)) &&
      (!stores.length || isOfStores) &&
      (!expiries.length || expiries.includes(expiryOf(discount, now))) &&
      (!onSite.length || onSite.includes(!!discount.useOnSite)) &&
      (!active.length || active.includes(!!discount.isActive))
    );
  });
};

/** The filters without the ones of the discounts: what the products query reads. */
export const withoutDiscountFilters = (
  filters: TFilters,
): Record<string, unknown> => {
  const keys: string[] = Object.values(DiscountGridFilter);

  return Object.fromEntries(
    Object.entries(filters ?? {}).filter(([key]) => !keys.includes(key)),
  );
};
