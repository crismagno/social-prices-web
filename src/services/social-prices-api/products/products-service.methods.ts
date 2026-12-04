"use client";

import { IProduct } from "../../../shared/business/products/products.interface";
import {
  IFiltersDownloadProducts,
  IUpdateProductsStoreRequest,
  IUpdateProductsStoreResponse,
} from "../../../shared/business/products/products.type";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../../shared/utils/table/table-state.interface";
import ServiceMethodsBase from "../service-methods.base";
import ProductsServiceEnum from "./products-service.enum";

export default class ProductsServiceMethods extends ServiceMethodsBase {
  public async create(formData: FormData): Promise<IProduct> {
    const response = await this._fetchAxios.post<IProduct>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.CREATE}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async update(formData: FormData): Promise<IProduct> {
    const response = await this._fetchAxios.put<IProduct>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.UPDATE}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async findById(productId: string): Promise<IProduct | null> {
    const response = await this._fetchAxios.get<IProduct | null>(
      `${
        this._socialPricesApiV1
      }${ProductsServiceEnum.Methods.FIND_BY_ID.replace(
        ":productId",
        productId,
      )}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async findByIds(productIds: string[]): Promise<IProduct[]> {
    const response = await this._fetchAxios.post<IProduct[]>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.FIND_BY_IDS}`,
      productIds,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async findByUser(): Promise<IProduct[]> {
    const response = await this._fetchAxios.get<IProduct[]>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.FIND_BY_USER}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async updateProductsStore(
    request: IUpdateProductsStoreRequest,
  ): Promise<IUpdateProductsStoreResponse> {
    const response = await this._fetchAxios.put<IUpdateProductsStoreResponse>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.UPDATE_PRODUCTS_STORE}`,
      request,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async findByUserTableState(
    tableState?: ITableStateRequest<IProduct>,
  ): Promise<ITableStateResponse<IProduct[]>> {
    const response = await this._fetchAxios.post<
      ITableStateResponse<IProduct[]>
    >(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.FIND_BY_USER_TABLE_STATE}`,
      tableState,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async countByUser(): Promise<number> {
    const response = await this._fetchAxios.get<number>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.COUNT_BY_USER}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async uploadProducts(formData: FormData): Promise<void> {
    const response = await this._fetchAxios.post<void>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.UPLOAD_PRODUCTS}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async downloadProducts(
    filters: IFiltersDownloadProducts,
  ): Promise<Buffer> {
    const response = await this._fetchAxios.post<Buffer>(
      `${this._socialPricesApiV1}${ProductsServiceEnum.Methods.DOWNLOAD_PRODUCTS}`,
      filters,
      {
        headers: {
          Authorization: this.formatAuthorizationWithToken(),
        },
        responseType: "blob",
      },
    );

    return response.data;
  }
}
