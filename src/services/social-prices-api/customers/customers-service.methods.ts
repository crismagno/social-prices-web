"use client";

import { ICustomer } from "../../../shared/business/customers/customer.interface";
import {
  IFiltersDownloadCustomers,
  IUpdateCustomersStoreRequest,
  IUpdateCustomersStoreResponse,
} from "../../../shared/business/customers/customers.type";
import { CreateAddressDto } from "../../../shared/business/shared/address/CreateAddress.dto";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../../shared/utils/table/table-state.interface";
import ServiceMethodsBase from "../service-methods.base";
import CustomersServiceEnum from "./customers-service.enum";

export default class CustomersServiceMethods extends ServiceMethodsBase {
  public async create(formData: FormData): Promise<ICustomer> {
    const response = await this._fetchAxios.post<ICustomer>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.CREATE}`,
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

  public async update(formData: FormData): Promise<ICustomer> {
    const response = await this._fetchAxios.put<ICustomer>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.UPDATE}`,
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

  public async findById(customerId: string): Promise<ICustomer | null> {
    const response = await this._fetchAxios.get<ICustomer | null>(
      `${
        this._socialPricesApiV1
      }${CustomersServiceEnum.Methods.FIND_BY_ID.replace(
        ":customerId",
        customerId,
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

  public async findByOwnerUserTableState(
    tableState?: ITableStateRequest<ICustomer>,
  ): Promise<ITableStateResponse<ICustomer[]>> {
    const response = await this._fetchAxios.post<
      ITableStateResponse<ICustomer[]>
    >(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.FIND_BY_OWNER_USER_TABLE_STATE}`,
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

  public async updateCustomersStore(
    request: IUpdateCustomersStoreRequest,
  ): Promise<IUpdateCustomersStoreResponse> {
    const response = await this._fetchAxios.put<IUpdateCustomersStoreResponse>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.UPDATE_CUSTOMERS_STORE}`,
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

  // The customers of one store, with the same search, sort and pages as the list.
  public async findByStoreTableState(
    storeId: string,
    tableState?: ITableStateRequest<ICustomer>,
  ): Promise<ITableStateResponse<ICustomer[]>> {
    const response = await this._fetchAxios.post<
      ITableStateResponse<ICustomer[]>
    >(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.FIND_BY_STORE_TABLE_STATE.replace(
        ":storeId",
        storeId,
      )}`,
      tableState ?? {},
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  // Emails the customer a link to create a customer account.
  public async addAddress(
    customerId: string,
    address: CreateAddressDto,
  ): Promise<ICustomer> {
    const response = await this._fetchAxios.post<ICustomer>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.ADD_ADDRESS.replace(
        ":customerId",
        customerId,
      )}`,
      address,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async invite(customerId: string): Promise<ICustomer> {
    const response = await this._fetchAxios.post<ICustomer>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.INVITE.replace(
        ":customerId",
        customerId,
      )}`,
      {},
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async countByOwnerUser(): Promise<number> {
    const response = await this._fetchAxios.get<number>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.COUNT_BY_OWNER_USER}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async uploadCustomers(formData: FormData): Promise<void> {
    const response = await this._fetchAxios.post<void>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.UPLOAD_CUSTOMERS}`,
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

  public async downloadCustomers(
    filters: IFiltersDownloadCustomers,
  ): Promise<Buffer> {
    const response = await this._fetchAxios.post<Buffer>(
      `${this._socialPricesApiV1}${CustomersServiceEnum.Methods.DOWNLOAD_CUSTOMERS}`,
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
