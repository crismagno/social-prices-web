import { useEffect, useMemo, useState } from "react";

import { App, Popover, Select } from "antd";
import { isEqual } from "lodash";

import useLanguageData from "../../../data/context/language/useLanguageData";
import { useFindCategoriesByType } from "../../../app/categories/useFindCategoriesByType";
import { useFindProductsByUserTableState } from "../../../app/products/useFindProductsByUserTableState";
import { useFindTagsByType } from "../../../app/tags/useFindTagsByType";
import { SelectProductItemModal } from "../../../app/sales/create/components/SelectProductItemModal/SelectProductItemModal";
import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import CategoriesEnum from "../../../shared/business/categories/categories.enum";
import { IProductItem } from "../../../shared/business/product-items/product-items.interface";
import { IProduct } from "../../../shared/business/products/products.interface";
import TagsEnum from "../../../shared/business/tags/tags.enum";
import { createTableState } from "../../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../../shared/utils/table/table-state.interface";
import { formatToMoneyDecimal } from "../../../shared/utils/strings/string";

import {
  countProductFilters,
  EMPTY_PRODUCT_FILTERS,
  filtersRequestOf,
  IProductFilters,
} from "../ProductFilters/product-filters";
import { ProductFiltersButton } from "../ProductFilters/ProductFiltersButton";
import { ProductFiltersPanel } from "../ProductFilters/ProductFiltersPanel";

export interface IFastSaleItem {
  storeId: string;
  productId: string;
  productItemId: string;
  name: string;
  barcode: string;
  sku: string | null;
  fileUrl: string | null;
  quantity: number;
  price: number;
}

interface Props {
  storeId: string | null;
  onAddItem: (item: IFastSaleItem) => void;
}

const SEARCH_DEBOUNCE_MS: number = 300;

// How long the filters wait for the user to stop typing before they search.
const FILTERS_DEBOUNCE_MS: number = 400;

const FILTERS_PANEL_WIDTH_PX: number = 420;

export const FastSaleProductPicker: React.FC<Props> = ({
  storeId,
  onAddItem,
}) => {
  const { message } = App.useApp();
  const { t } = useLanguageData();

  const [search, setSearch] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [pendingProduct, setPendingProduct] = useState<IProduct | null>(null);
  const [pendingProductItems, setPendingProductItems] = useState<
    IProductItem[]
  >([]);

  const [filters, setFilters] = useState<IProductFilters>(
    EMPTY_PRODUCT_FILTERS,
  );
  const [debouncedFilters, setDebouncedFilters] = useState<IProductFilters>(
    EMPTY_PRODUCT_FILTERS,
  );
  const [isFiltersOpen, setIsFiltersOpen] = useState<boolean>(false);

  const { categories } = useFindCategoriesByType(CategoriesEnum.Type.PRODUCT);

  // The same tags the sale creation page filters products by.
  const { tags } = useFindTagsByType(TagsEnum.Type.SALE);

  useEffect(() => {
    const timeout = setTimeout(
      () =>
        setDebouncedFilters((prevState) =>
          isEqual(prevState, filters) ? prevState : filters,
        ),
      FILTERS_DEBOUNCE_MS,
    );

    return () => clearTimeout(timeout);
  }, [filters]);

  useEffect(() => {
    const timeout = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );

    return () => clearTimeout(timeout);
  }, [search]);

  // Memoized: the fetch hook refetches whenever this object's identity changes.
  const tableState = useMemo<ITableStateRequest<IProduct>>(
    () =>
      createTableState({
        search: debouncedSearch,
        // Only active products can be sold here, whatever the filters say.
        filters: {
          ...filtersRequestOf(debouncedFilters, storeId ? [storeId] : []),
          isActive: [true],
        },
        sort: { field: "createdAt", order: "descend" },
        pagination: { current: undefined, pageSize: 10, skip: 0, total: 0 },
      }),
    [debouncedSearch, debouncedFilters, storeId],
  );

  const { products, isLoading } = useFindProductsByUserTableState(tableState);

  const addItem = (product: IProduct, productItem: IProductItem) => {
    onAddItem({
      storeId: storeId!,
      productId: product._id,
      productItemId: productItem._id,
      name: productItem.name,
      barcode: productItem.barcode ?? "",
      sku: productItem.sku ?? null,
      fileUrl: productItem.filesUrl?.[0] ?? product.filesUrl?.[0] ?? null,
      quantity: 1,
      price: productItem.price ?? product.price,
    });
  };

  const handleSelectProduct = async (productId: string) => {
    const product: IProduct | undefined = products.find(
      (p: IProduct) => p._id === productId,
    );

    if (!product || !storeId) {
      message.error(t("sales.productNotFound"));
      return;
    }

    try {
      const productItems: IProductItem[] =
        await serviceMethodsInstance.productItemsServiceMethods.findByProduct(
          productId,
        );

      const activeItems: IProductItem[] = productItems.filter(
        (item: IProductItem) => item.isActive,
      );

      if (!activeItems.length) {
        message.warning(t("sales.productHasNoActiveProductItems"));
        return;
      }

      if (activeItems.length === 1) {
        addItem(product, activeItems[0]);
        return;
      }

      setPendingProduct(product);
      setPendingProductItems(activeItems);
    } catch (error) {
      message.error(t("sales.errorLoadingProductItems"));
    }
  };

  const filtersCount: number = countProductFilters(filters);

  const closePendingModal = () => {
    setPendingProduct(null);
    setPendingProductItems([]);
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Select
          showSearch
          value={undefined}
          filterOption={false}
          loading={isLoading}
          disabled={!storeId}
          onSearch={setSearch}
          onSelect={(productId) => {
            if (productId) handleSelectProduct(productId as string);
          }}
          placeholder={t("sales.fastSaleSearchProducts")}
          className="min-w-0 flex-1"
          options={products.map((product: IProduct) => ({
            value: product._id,
            label: (
              <div className="flex justify-between">
                <span className="truncate">{product.name}</span>
                <span className="ml-2 text-gray-400">
                  {formatToMoneyDecimal(product.price)}
                </span>
              </div>
            ),
          }))}
        />

        <Popover
          trigger="click"
          placement="bottomRight"
          open={isFiltersOpen}
          onOpenChange={setIsFiltersOpen}
          content={
            <div style={{ width: FILTERS_PANEL_WIDTH_PX, maxWidth: "80vw" }}>
              <ProductFiltersPanel
                compact
                filters={filters}
                categories={categories}
                tags={tags}
                onChange={(changes: Partial<IProductFilters>) =>
                  setFilters((prevState) => ({ ...prevState, ...changes }))
                }
                onClear={() => setFilters(EMPTY_PRODUCT_FILTERS)}
              />
            </div>
          }
        >
          <span>
            <ProductFiltersButton count={filtersCount} isOpen={isFiltersOpen} />
          </span>
        </Popover>
      </div>

      <SelectProductItemModal
        product={pendingProduct}
        productItems={pendingProductItems}
        isOpen={!!pendingProduct}
        onClose={closePendingModal}
        onSelectProductItem={(productItem: IProductItem) => {
          if (pendingProduct) {
            addItem(pendingProduct, productItem);
          }
          closePendingModal();
        }}
      />
    </>
  );
};
