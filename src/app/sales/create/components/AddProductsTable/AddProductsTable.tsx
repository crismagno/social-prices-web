import { useEffect, useMemo, useState } from "react";

import {
  App,
  Button,
  Dropdown,
  Empty,
  Image,
  Popover,
  Tooltip,
} from "antd";
import { find, includes, isEqual, map } from "lodash";
import { useForm } from "react-hook-form";
import { z } from "zod";

import {
  DownOutlined,
  EyeOutlined,
  PlusOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  countProductFilters,
  EMPTY_PRODUCT_FILTERS,
  filtersRequestOf,
  IProductFilters,
} from "../../../../../components/common/ProductFilters/product-filters";
import { ProductFiltersButton } from "../../../../../components/common/ProductFilters/ProductFiltersButton";
import { ProductFiltersPanel } from "../../../../../components/common/ProductFilters/ProductFiltersPanel";
import { InputNumberCustomAntd } from "../../../../../components/custom/antd/InputNumberCustomAntd/InputNumberCustomAntd";
import TableCustomAntd2 from "../../../../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import useLanguageData from "../../../../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../../../../services/social-prices-api/service-methods";
import CategoriesEnum from "../../../../../shared/business/categories/categories.enum";
import { IProductItem } from "../../../../../shared/business/product-items/product-items.interface";
import { IProduct } from "../../../../../shared/business/products/products.interface";
import { IStore } from "../../../../../shared/business/stores/stores.interface";
import TagsEnum from "../../../../../shared/business/tags/tags.enum";
import { getImageUrl } from "../../../../../shared/utils/images/images-url";
import ImagesEnum from "../../../../../shared/utils/images/images.enum";
import {
  formatterMoney,
  formatToMoneyDecimal,
  parserMoney,
} from "../../../../../shared/utils/strings/string";
import { createTableState } from "../../../../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../../../../shared/utils/table/table-state.interface";
import { useFindCategoriesByType } from "../../../../categories/useFindCategoriesByType";
import { AddProductButton } from "../../../../products/components/AddProductButton/AddProductButton";
import { useFindProductsByUserTableState } from "../../../../products/useFindProductsByUserTableState";
import { useFindTagsByType } from "../../../../tags/useFindTagsByType";
import { ProductQuickViewDrawer } from "../ProductQuickViewDrawer/ProductQuickViewDrawer";
import { SelectProductItemModal } from "../SelectProductItemModal/SelectProductItemModal";

const productFormSchema = z.object({
  productId: z.string(),
  quantity: z.number(),
  price: z.number(),
});

type TProductFormSchema = z.infer<typeof productFormSchema>;

const formSchema = z.object({
  products: z.array(productFormSchema),
});

type TFormSchema = z.infer<typeof formSchema>;

// How long the filters wait for the user to stop typing before they search.
const FILTERS_DEBOUNCE_MS: number = 400;

const FILTERS_PANEL_WIDTH_PX: number = 420;

const captionClassName: string = "text-xs text-slate-500 dark:text-slate-400";

export interface IProductToAddOnSale {
  productId: string;
  barcode: string;
  quantity: number;
  price: number;
  name: string;
  fileUrl: string | null;
  sku: string | null;
  productItemId: string;
}

export interface IStoreProductToAddOnSale {
  storeId: string;
  product: IProductToAddOnSale;
}

interface Props {
  selectedStoreIds: string[];
  stores: IStore[];
  onAddProductToSale: (productToAddOnSale: IStoreProductToAddOnSale) => void;
}

export const AddProductsTable: React.FC<Props> = ({
  selectedStoreIds,
  stores,
  onAddProductToSale,
}) => {
  const { message } = App.useApp();
  const { t } = useLanguageData();
  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<IProduct> | undefined
  >(createTableState({ sort: { field: "createdAt", order: "ascend" } }));

  const [formValues, setFormValues] = useState<TFormSchema>();

  const [filters, setFilters] = useState<IProductFilters>(
    EMPTY_PRODUCT_FILTERS,
  );

  const [appliedFilters, setAppliedFilters] = useState<
    Record<string, unknown>
  >(filtersRequestOf(EMPTY_PRODUCT_FILTERS, selectedStoreIds));

  const [isFiltersOpen, setIsFiltersOpen] = useState<boolean>(false);

  // The filters live outside the table's own state, which the table replaces
  // on every page or sort change.
  const productsTableStateRequest = useMemo<
    ITableStateRequest<IProduct> | undefined
  >(
    () => ({ ...tableStateRequest, filters: appliedFilters }),
    [tableStateRequest, appliedFilters],
  );

  const { control, getValues } = useForm<TFormSchema>({
    values: formValues,
    resolver: zodResolver(formSchema),
  });

  const { isLoading, products, total, fetchFindProductsByUserTableState } =
    useFindProductsByUserTableState(productsTableStateRequest);

  const { categories, isLoading: isLoadingCategories } =
    useFindCategoriesByType(CategoriesEnum.Type.PRODUCT);

  const { tags, isLoading: isLoadingTags } = useFindTagsByType(
    TagsEnum.Type.SALE,
  );

  const [isSelectProductItemModalOpen, setIsSelectProductItemModalOpen] =
    useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [productItems, setProductItems] = useState<IProductItem[]>([]);
  const [pendingStoreId, setPendingStoreId] = useState<string | null>(null);

  const [productToView, setProductToView] = useState<IProduct | null>(null);

  useEffect(() => {
    setFormValues({
      products: map(
        products,
        (product: IProduct): TProductFormSchema => ({
          price: product.price,
          productId: product._id,
          quantity: 1,
        }),
      ),
    });
  }, [products]);

  useEffect(() => {
    const nextFilters: Record<string, unknown> = filtersRequestOf(
      filters,
      selectedStoreIds,
    );

    const timeout = setTimeout(() => {
      if (isEqual(nextFilters, appliedFilters)) {
        return;
      }

      setAppliedFilters(nextFilters);

      // A new filter starts over from the first page.
      setTableStateRequest((prevState) => ({
        ...prevState,
        pagination: { ...prevState?.pagination, current: 1, skip: undefined },
      }));
    }, FILTERS_DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [filters, selectedStoreIds, appliedFilters]);

  const changeFilters = (changes: Partial<IProductFilters>) =>
    setFilters((prevState) => ({ ...prevState, ...changes }));

  const filtersCount: number = countProductFilters(filters);

  const getStore = (storeId: string): IStore | undefined =>
    find(stores, { _id: storeId });

  if (!selectedStoreIds?.length) {
    return <Empty />;
  }

  const handleAddProductToSale = async (productId: string, storeId: string) => {
    let product: IProduct | null = find(products, {
      _id: productId,
    }) as IProduct | null;

    // If product is not found in the current list, fetch it from the API
    if (!product) {
      try {
        product =
          await serviceMethodsInstance.productsServiceMethods.findById(
            productId,
          );
      } catch (error) {
        message.error(t("sales.productNotFound"));
        return;
      }
    }

    if (!product) {
      message.error(t("sales.productNotFound"));
      return;
    }

    const productForm: TProductFormSchema | undefined = find(
      getValues("products"),
      { productId },
    );

    // If product form is not found, use default values
    const quantity = productForm?.quantity ?? 1;
    const price = productForm?.price ?? product.price;

    if (quantity <= 0) {
      message.warning(t("sales.productQuantityInvalid"));
      return;
    }

    try {
      const productItemsResponse: IProductItem[] =
        await serviceMethodsInstance.productItemsServiceMethods.findByProduct(
          productId,
        );

      const activeProductItems: IProductItem[] = productItemsResponse.filter(
        (item) => item.isActive,
      );

      if (activeProductItems.length === 0) {
        message.warning(t("sales.productHasNoActiveProductItems"));
        return;
      }

      if (activeProductItems.length === 1) {
        const productItem = activeProductItems[0];
        onAddProductToSale?.({
          storeId,
          product: {
            price: price ?? productItem.price,
            productId,
            quantity: quantity,
            barcode: productItem.barcode ?? "",
            fileUrl: productItem.filesUrl?.[0] ?? product.filesUrl?.[0] ?? null,
            name: productItem.name,
            sku: productItem.sku ?? null,
            productItemId: productItem._id,
          },
        });
        message.success(t("sales.productAddedToSaleSuccessfully"));
      } else {
        setSelectedProduct(product);
        setProductItems(activeProductItems);
        setPendingStoreId(storeId);
        setIsSelectProductItemModalOpen(true);
      }
    } catch (error) {
      message.error(t("sales.errorLoadingProductItems"));
      console.error(error);
    }
  };

  const handleSelectProductItem = (productItem: IProductItem) => {
    if (!selectedProduct || !pendingStoreId) return;

    const productForm: TProductFormSchema | undefined = find(
      getValues("products"),
      { productId: selectedProduct._id },
    );

    if (!productForm) {
      message.error(t("sales.productNotFound"));
      return;
    }

    onAddProductToSale?.({
      storeId: pendingStoreId,
      product: {
        price: productForm.price ?? productItem.price,
        productId: selectedProduct._id,
        quantity: productForm.quantity,
        barcode: productItem.barcode ?? "",
        fileUrl:
          productItem.filesUrl?.[0] ?? selectedProduct.filesUrl?.[0] ?? null,
        name: productItem.name,
        sku: productItem.sku ?? null,
        productItemId: productItem._id,
      },
    });

    message.success(t("sales.productAddedToSaleSuccessfully"));

    setSelectedProduct(null);
    setProductItems([]);
    setPendingStoreId(null);
  };

  const handleAddProductToSaleByCreate = async (product: IProduct | null) => {
    if (product == null) {
      return;
    }

    await fetchFindProductsByUserTableState();

    let storeId: string = product.storeIds[0];

    if (selectedStoreIds.length) {
      storeId =
        find(product.storeIds, (productStoreId: string) =>
          includes(selectedStoreIds, productStoreId),
        ) ?? selectedStoreIds[0];
    }

    await handleAddProductToSale(product._id, storeId);
  };

  // One fixed-size button whatever the store names are: it adds straight away
  // when a single selected store sells the product, and lists the stores to
  // pick from when there are several.
  const renderAddButton = (product: IProduct) => {
    const productStores: IStore[] = product.storeIds
      .filter((storeId: string) => includes(selectedStoreIds, storeId))
      .map(getStore)
      .filter((store: IStore | undefined): store is IStore => !!store);

    if (!productStores.length) {
      return null;
    }

    if (productStores.length === 1) {
      const store: IStore = productStores[0];

      return (
        <Tooltip title={`${t("sales.addProductByStore")} "${store.name}"`}>
          <Button
            type="primary"
            onClick={() => handleAddProductToSale(product._id, store._id)}
            icon={<PlusOutlined />}
          >
            {t("common.add")}
          </Button>
        </Tooltip>
      );
    }

    return (
      <Dropdown
        trigger={["click"]}
        placement="bottomRight"
        menu={{
          items: productStores.map((store: IStore) => ({
            key: store._id,
            label: store.name,
            icon: <ShopOutlined />,
          })),
          onClick: ({ key }) => handleAddProductToSale(product._id, key),
        }}
      >
        <Button type="primary" icon={<PlusOutlined />}>
          {t("common.add")} <DownOutlined />
        </Button>
      </Dropdown>
    );
  };

  return (
    <div>
      <TableCustomAntd2<IProduct>
        rowKey={"_id"}
        tableStateRequest={tableStateRequest}
        setTableStateRequest={setTableStateRequest}
        dataSource={products}
        showHeader={false}
        columns={[
          {
            title: t("sales.product"),
            dataIndex: "filesUrl",
            key: "filesUrl",
            // One cell per product: the controls drop below the name when the
            // card is narrow, so the table never needs a horizontal scroll.
            render: (filesUrl: string[], product: IProduct, index: number) => {
              const fileUrl: string = filesUrl?.length
                ? getImageUrl(filesUrl[0])
                : ImagesEnum.FilesNames.DefaultProductImage;

              return (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="flex items-center gap-3 flex-1 min-w-48">
                    <Image
                      key={`${fileUrl}-${Date.now()}`}
                      width={44}
                      height={44}
                      src={fileUrl}
                      alt={product.name}
                      className="rounded-md object-cover"
                      rootClassName="shrink-0"
                      fallback={ImagesEnum.FilesNames.DefaultProductImage}
                    />

                    <div className="flex flex-col text-start min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-medium break-words min-w-0">
                          {product.name}
                        </span>

                        <Tooltip title={t("products.productDetails")}>
                          <Button
                            type="text"
                            size="small"
                            className="shrink-0"
                            onClick={() => setProductToView(product)}
                            aria-label={t("products.productDetails")}
                            icon={<EyeOutlined className="text-blue-500" />}
                          />
                        </Tooltip>
                      </div>

                      {product.barcode && (
                        <span className={captionClassName}>
                          {t("products.barcode")}: {product.barcode}
                        </span>
                      )}

                      {product.sku && (
                        <span className={captionClassName}>
                          {t("products.sku")}: {product.sku}
                        </span>
                      )}

                      <span
                        className={
                          product.quantity <= 0
                            ? "text-xs text-red-600 dark:text-red-400"
                            : captionClassName
                        }
                      >
                        {t("sales.stock")}: {product.quantity} ·{" "}
                        {formatToMoneyDecimal(product.price ?? 0)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end justify-end gap-2 ml-auto">
                    <label className="flex flex-col">
                      <span className={captionClassName}>
                        {t("common.quantity")}
                      </span>
                      <InputNumberCustomAntd
                        divClassName="w-20 mt-0"
                        min={1}
                        controller={{
                          control,
                          name: `products.${index}.quantity`,
                        }}
                      />
                    </label>

                    <label className="flex flex-col">
                      <span className={captionClassName}>
                        {t("common.price")}
                      </span>
                      <InputNumberCustomAntd
                        divClassName="w-28 mt-0"
                        formatter={formatterMoney}
                        parser={parserMoney}
                        min={0}
                        controller={{
                          control,
                          name: `products.${index}.price`,
                        }}
                      />
                    </label>

                    {renderAddButton(product)}
                  </div>
                </div>
              );
            },
          },
        ]}
        search={{
          placeholder: t("products.searchProducts"),
          extra: (
            <>
              <Popover
                trigger="click"
                placement="bottomRight"
                open={isFiltersOpen}
                onOpenChange={setIsFiltersOpen}
                content={
                  <div
                    style={{ width: FILTERS_PANEL_WIDTH_PX, maxWidth: "80vw" }}
                  >
                    <ProductFiltersPanel
                      compact
                      showActive
                      filters={filters}
                      categories={categories}
                      tags={tags}
                      onChange={changeFilters}
                      onClear={() => setFilters(EMPTY_PRODUCT_FILTERS)}
                    />
                  </div>
                }
              >
                <span>
                  <ProductFiltersButton
                    count={filtersCount}
                    isOpen={isFiltersOpen}
                  />
                </span>
              </Popover>

              <AddProductButton
                buttonProps={{ text: t("sales.product") }}
                onCreate={handleAddProductToSaleByCreate}
              />
            </>
          ),
        }}
        loading={isLoading || isLoadingCategories || isLoadingTags}
        total={total}
      />

      <SelectProductItemModal
        product={selectedProduct}
        productItems={productItems}
        isOpen={isSelectProductItemModalOpen}
        onClose={() => {
          setIsSelectProductItemModalOpen(false);
          setSelectedProduct(null);
          setProductItems([]);
          setPendingStoreId(null);
        }}
        onSelectProductItem={handleSelectProductItem}
      />

      <ProductQuickViewDrawer
        product={productToView}
        stores={stores}
        categories={categories}
        onClose={() => setProductToView(null)}
      />
    </div>
  );
};
