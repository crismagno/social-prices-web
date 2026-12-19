import {
  IChargeAddress,
  IShippingRule,
  ITaxRule,
} from "../charge-rules/charge-rules.interface";
import { IPriceRule } from "../price-rules/price-rules.interface";
import { IProductYearRange } from "../products/products.interface";
import { IStoreSite } from "./store-site.interface";

/** What a visitor may know about a product: nothing about cost or stock. */
export interface IPublicSiteProduct {
  _id: string;
  name: string;
  description: string | null;
  price: number;
  mainUrl: string | null;
  filesUrl: string[];
  /** The longer text about it, shown when a visitor opens the product. */
  details?: string | null;
  brand?: string | null;
  colors?: string[];
  /** Only the measures that were filled; null when none was. */
  dimensions?: TPublicSiteProductDimensions | null;
  /** The years the product is for, when it is for some. */
  yearRange?: IProductYearRange | null;
  isAvailable: boolean;
  /**
   * The items the product is kept as, with what a visitor can filter by: a
   * product is found by what any of them is.
   */
  variants?: IPublicSiteProductVariant[];
}

/** One item of a product, as far as the filter of the site needs it. */
export interface IPublicSiteProductVariant {
  name: string;
  price: number;
  brand: string | null;
  colors: string[];
  dimensions: TPublicSiteProductDimensions | null;
  isAvailable: boolean;
}

/** Lengths in meters, volume in liters, weight in kilos: as the product form asks. */
export type TPublicSiteProductDimensions = Partial<{
  size: string;
  height: number;
  width: number;
  length: number;
  depth: number;
  diameter: number;
  thickness: number;
  volume: number;
  weight: number;
}>;

export interface IPublicSiteStore {
  name: string;
  logo: string | null;
  description: string | null;
  about: string | null;
}

export type TPublicSite = Omit<IStoreSite, "userId">;

export interface IPublicStoreSite {
  site: TPublicSite;
  store: IPublicSiteStore;
  products: IPublicSiteProduct[];
  /**
   * The discounts of products the cart applies. A promo code is never here:
   * it comes only when its code is typed. The order applies both again on the
   * server, so what is shown here is only what the visitor will be charged.
   */
  discounts?: IPriceRule[];
  /** The shipping rules the cart applies; empty when the site charges none. */
  shippingRules?: IShippingRule[];
  /** The tax rules the cart applies; empty when the site charges none. */
  taxRules?: ITaxRule[];
  /** Where the store is, for the tax of an order that is picked up. */
  storeAddress?: IChargeAddress | null;
}

export interface ISiteOrderAddress {
  address1: string;
  address2: string | null;
  district: string;
  city: string;
  stateCode: string;
  stateName: string;
  zip: string;
}

export interface ISiteOrderBuyer {
  name: string;
  /** Email, phone and address: null when the site does not ask or it was skipped. */
  email: string | null;
  phoneNumber: string | null;
  address: ISiteOrderAddress | null;
}

export interface ISiteCartItem {
  productId: string;
  quantity: number;
}

export interface ICreateSiteOrder {
  buyer: ISiteOrderBuyer;
  items: ISiteCartItem[];
  note: string | null;
  /** The promo code applied in the cart, if any. */
  promoCode?: string | null;
}

export interface ISiteOrderCreated {
  number: number;
}
