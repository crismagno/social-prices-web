import React, { useState } from 'react';

import {
  Avatar,
  Select,
} from 'antd';
import {
  useFindProductsByUserTableState,
} from '../../../app/products/useFindProductsByUserTableState';
import { useProductsByIds } from '../../../app/products/useProductsByIds';
import useLanguageData from '../../../data/context/language/useLanguageData';
import { IProduct } from '../../../shared/business/products/products.interface';
import { getImageUrl } from '../../../shared/utils/images/images-url';
import ImagesEnum from '../../../shared/utils/images/images.enum';
import { createTableState } from '../../../shared/utils/table/table-state';
import {
  ITableStateRequest,
} from '../../../shared/utils/table/table-state.interface';

const containerHeight: number = 260;

interface Props {
  onSelectProducts?: (selectedProducts: IProduct[]) => void;
  selectedProductIds: string[];
  label?: any;
  labelClassName?: string;
  disabled?: boolean;
}

const SelectProducts: React.FC<Props> = ({
  onSelectProducts,
  selectedProductIds,
  label,
  labelClassName = "",
  disabled,
}) => {
  const { t } = useLanguageData();

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<IProduct> | undefined
  >(
    createTableState({
      sort: { field: "createdAt", order: "descend" },
      pagination: { pageSize: 10, skip: 0, current: undefined, total: 0 },
    })
  );

  const { products } = useFindProductsByUserTableState(tableStateRequest);

  // The selected ones are asked apart from the list, so they keep their name
  // (and stay selected) whatever page or search the list is showing.
  const selectedById = useProductsByIds(selectedProductIds ?? []);

  const knownById: Record<string, IProduct> = {
    ...selectedById,
    ...Object.fromEntries(
      products.map((product: IProduct) => [product._id, product])
    ),
  };

  const options: IProduct[] = [
    ...(selectedProductIds ?? [])
      .map((id: string) => selectedById[id])
      .filter(
        (selected: IProduct | undefined) =>
          !!selected &&
          !products.some((product: IProduct) => product._id === selected._id)
      ),
    ...products,
  ];

  const onSearch = (value: string) => {
    setTableStateRequest({
      ...tableStateRequest,
      search: value?.trim(),
      pagination: {
        total: 0,
        current: undefined,
        pageSize: 10,
        skip: 0,
      },
      useConcat: false,
    });
  };

  const onPopupScroll = (e: React.UIEvent<HTMLElement, UIEvent>) => {
    if (
      e.currentTarget.scrollHeight -
        e.currentTarget.scrollTop -
        containerHeight <=
      1
    ) {
      setTableStateRequest({
        ...tableStateRequest,
        filters: {},
        pagination: {
          total: 0,
          current: undefined,
          pageSize: 10,
          skip: products.length,
        },
        useConcat: true,
      });
    }
  };

  return (
    <>
      {label && (
        <label className={`mr-1 font-bold ${labelClassName}`}>{label}</label>
      )}
      <Select
        onPopupScroll={onPopupScroll}
        onSearch={onSearch}
        showSearch
        mode="multiple"
        value={selectedProductIds}
        onChange={(productIds: string[]) => {
          const selectedProducts: IProduct[] = productIds
            .map((id: string) => knownById[id])
            .filter((product: IProduct | undefined) => !!product);
          onSelectProducts?.(selectedProducts);
        }}
        styles={{ popup: { root: { maxHeight: containerHeight } } }}
        allowClear
        listHeight={containerHeight}
        filterOption={false}
        style={{ width: "100%" }}
        disabled={disabled}
        placeholder={t("sales.selectProducts")}
      >
        {options.map((product: IProduct) => (
          <Select.Option key={product._id} value={product._id}>
            <div className="flex items-center">
              <Avatar
                src={
                  product.mainUrl
                    ? getImageUrl(product.mainUrl)
                    : ImagesEnum.FilesNames.DefaultProductImage
                }
                // Shown by antd when the image fails to load.
                icon={<img src={ImagesEnum.FilesNames.DefaultProductImage} alt="" />}
                size={"small"}
                className="mr-2"
              />
              <span>{product.name}</span>
            </div>
          </Select.Option>
        ))}
      </Select>
    </>
  );
};

export default SelectProducts;
