import {
  TTableStateSortOrder,
} from '../../../shared/utils/table/table-state.interface';

export interface IProductFileUploadTemplateRow {
  rowNumber: number;
  image?: string;
  name: string;
  barcode?: string;
  sku?: string;
  description?: string;
  price?: string | number;
  quantity?: string | number;
  stores?: string;
  categories?: string;
  tags?: string;
  isActive?: string;
  details?: string;
  brand?: string;
  releaseDate?: string;
  expirationDate?: string;
  colors?: string;
  // Dimensions
  dimensionSize?: string;
  dimensionHeight?: string | number;
  dimensionWidth?: string | number;
  dimensionLength?: string | number;
  dimensionDepth?: string | number;
  dimensionDiameter?: string | number;
  dimensionThickness?: string | number;
  dimensionVolume?: string | number;
  dimensionWeight?: string | number;
}

export interface IFiltersDownloadProducts {
  search: string;
  tagsIds: string[];
  categoriesIds: string[];
  storeIds: string[];
  isActive: boolean | null;
  /** Part of where the product is kept. */
  location?: string | null;
  /** A year the product is made for. */
  year?: string | null;
  sortField: string;
  sortOrder: TTableStateSortOrder;
}

export interface IUpdateProductsStoreRequest {
  storeId: string;
  productIds: string[];
  /** true adds the store to the products, false takes it away. */
  isAssociated: boolean;
}

export interface IUpdateProductsStoreResponse {
  updatedCount: number;
  /**
   * Products left as they were when the store was being taken away: it is the
   * only store they have, and a product must keep at least one.
   */
  skippedCount: number;
}
