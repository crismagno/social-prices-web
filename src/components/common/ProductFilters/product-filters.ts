import { Dayjs } from "dayjs";

export type TDateRange = [Dayjs | null, Dayjs | null] | null;

// The measures of a product that can be filtered by a range.
export const DIMENSION_FIELDS: string[] = [
  "height",
  "width",
  "length",
  "depth",
  "diameter",
  "thickness",
  "volume",
  "weight",
];

export interface IProductFilters {
  categoriesIds: string[];
  tagsIds: string[];
  isActive: boolean | null;
  brand: string;
  location: string;
  priceMin: number | null;
  priceMax: number | null;
  inStock: boolean | null;
  year: number | null;
  color: string | null;
  size: string;
  dimension: string | null;
  dimensionMin: number | null;
  dimensionMax: number | null;
  releaseDate: TDateRange;
  expirationDate: TDateRange;
  dynamicFieldName: string;
  dynamicFieldValue: string;
}

export const EMPTY_PRODUCT_FILTERS: IProductFilters = {
  categoriesIds: [],
  tagsIds: [],
  isActive: null,
  brand: "",
  location: "",
  priceMin: null,
  priceMax: null,
  inStock: null,
  year: null,
  color: null,
  size: "",
  dimension: null,
  dimensionMin: null,
  dimensionMax: null,
  releaseDate: null,
  expirationDate: null,
  dynamicFieldName: "",
  dynamicFieldValue: "",
};

// A measure only filters once it is chosen and has at least one of its ends.
const hasDimensionRange = (filters: IProductFilters): boolean =>
  filters.dimension !== null &&
  (filters.dimensionMin !== null || filters.dimensionMax !== null);

// The filters as the API takes them, the empty ones left out.
export const filtersRequestOf = (
  filters: IProductFilters,
  storeIds: string[],
): Record<string, unknown> => ({
  storeIds,
  categoriesIds: filters.categoriesIds,
  tagsIds: filters.tagsIds,
  isActive: filters.isActive === null ? [] : [filters.isActive],
  brand: filters.brand.trim() || undefined,
  location: filters.location.trim() ? [filters.location.trim()] : undefined,
  priceMin: filters.priceMin ?? undefined,
  priceMax: filters.priceMax ?? undefined,
  inStock: filters.inStock ?? undefined,
  year: filters.year ?? undefined,
  color: filters.color ?? undefined,
  size: filters.size.trim() || undefined,
  dimension: hasDimensionRange(filters) ? filters.dimension : undefined,
  dimensionMin: filters.dimensionMin ?? undefined,
  dimensionMax: filters.dimensionMax ?? undefined,
  releaseDateFrom: filters.releaseDate?.[0]?.startOf("day").toISOString(),
  releaseDateTo: filters.releaseDate?.[1]?.endOf("day").toISOString(),
  expirationDateFrom: filters.expirationDate?.[0]?.startOf("day").toISOString(),
  expirationDateTo: filters.expirationDate?.[1]?.endOf("day").toISOString(),
  dynamicFieldName: filters.dynamicFieldName.trim() || undefined,
  dynamicFieldValue: filters.dynamicFieldValue.trim() || undefined,
});

// How many of the filters are in use.
export const countProductFilters = (filters: IProductFilters): number =>
  [
    filters.categoriesIds.length ? true : null,
    filters.tagsIds.length ? true : null,
    filters.isActive,
    filters.brand.trim(),
    filters.location.trim(),
    filters.priceMin,
    filters.priceMax,
    filters.inStock,
    filters.year,
    filters.color,
    filters.size.trim(),
    hasDimensionRange(filters) ? filters.dimension : null,
    filters.releaseDate,
    filters.expirationDate,
    filters.dynamicFieldName.trim(),
    filters.dynamicFieldValue.trim(),
  ].filter((value) => value !== null && value !== "").length;
