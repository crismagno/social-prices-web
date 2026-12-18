"use client";

import { ISale } from "../../../shared/business/sales/sale.interface";
import SalesEnum from "../../../shared/business/sales/sales.enum";
import {
  IFiltersDownloadSales,
  IGetCustomerProductResponse,
  IGetSalesAnalyticsParams,
  IGetSalesAnalyticsResponse,
  IGetSalesBalanceParams,
  IGetSalesBalanceResponse,
  IGetSalesSummaryByUserTableStateResponse,
  ISendSaleSummaryLinkRequest,
} from "../../../shared/business/sales/sales.type";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../../shared/utils/table/table-state.interface";
import ServiceMethodsBase from "../service-methods.base";
import CompleteMultipleSalesManualDto from "./dto/completeMultipleSalesManual.dto";
import CreateSaleDto from "./dto/createSale.dto";
import UpdateMultipleSalesPaymentStatusManualDto from "./dto/updateMultipleSalesPaymentStatusManual.dto";
import UpdateMultipleSalesStatusManualDto from "./dto/updateMultipleSalesStatusManual.dto";
import UpdateSaleDto from "./dto/updateSale.dto";
import UpdateSaleCustomerManualDto from "./dto/updateSaleCustomerManual.dto";
import UpdateSalePaymentStatusManualDto from "./dto/updateSalePaymentStatusManual.dto";
import SalesServiceEnum from "./sales-service.enum";

export default class SalesServiceMethods extends ServiceMethodsBase {
  public async createManual(createSaleDto: CreateSaleDto): Promise<ISale> {
    const response = await this._fetchAxios.post<ISale>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.CREATE_MANUAL}`,
      createSaleDto,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async updateManual(updateSaleDto: UpdateSaleDto): Promise<ISale> {
    const response = await this._fetchAxios.post<ISale>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPDATE_MANUAL}`,
      updateSaleDto,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async findById(saleId: string): Promise<ISale | null> {
    const response = await this._fetchAxios.get<ISale | null>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.FIND_BY_ID.replace(
        ":saleId",
        saleId,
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

  public async findFilledByIdOrFail(saleId: string): Promise<ISale | null> {
    const response = await this._fetchAxios.get<ISale | null>(
      `${
        this._socialPricesApiV1
      }${SalesServiceEnum.Methods.FIND_FILLED_BY_ID_OR_FAIL.replace(
        ":saleId",
        saleId,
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

  public async findByUserTableState(
    tableState?: ITableStateRequest<ISale>,
  ): Promise<ITableStateResponse<ISale[]>> {
    const response = await this._fetchAxios.post<ITableStateResponse<ISale[]>>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.FIND_BY_USER_TABLE_STATE}`,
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

  public async getSalesSummaryByUserTableState(
    tableState?: ITableStateRequest<ISale>,
  ): Promise<IGetSalesSummaryByUserTableStateResponse> {
    const response =
      await this._fetchAxios.post<IGetSalesSummaryByUserTableStateResponse>(
        `${this._socialPricesApiV1}${SalesServiceEnum.Methods.GET_SALES_SUMMARY_BY_USER_TABLE_STATE}`,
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
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.COUNT_BY_USER}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  /** The sales not completed yet. */
  public async countPendingByUser(): Promise<number> {
    const response = await this._fetchAxios.get<number>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.COUNT_PENDING_BY_USER}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  /** The units sold, over every sale that counts. */
  public async countProductsSoldByUser(): Promise<number> {
    const response = await this._fetchAxios.get<number>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.COUNT_PRODUCTS_SOLD_BY_USER}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async deleteManual(saleId: string): Promise<ISale> {
    const response = await this._fetchAxios.delete<ISale>(
      `${
        this._socialPricesApiV1
      }${SalesServiceEnum.Methods.DELETE_MANUAL.replace(":saleId", saleId)}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async activateManual(saleId: string): Promise<ISale> {
    const response = await this._fetchAxios.put<ISale>(
      `${
        this._socialPricesApiV1
      }${SalesServiceEnum.Methods.ACTIVATE_MANUAL.replace(":saleId", saleId)}`,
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

  public async getSalesAnalytics(
    params: IGetSalesAnalyticsParams,
  ): Promise<IGetSalesAnalyticsResponse> {
    const response = await this._fetchAxios.post<IGetSalesAnalyticsResponse>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.GET_SALES_ANALYTICS}`,
      params,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async getSalesBalance(
    params: IGetSalesBalanceParams,
  ): Promise<IGetSalesBalanceResponse> {
    const response = await this._fetchAxios.post<IGetSalesBalanceResponse>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.GET_SALES_BALANCE}`,
      params,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async getProductsByCustomer(
    customerId: string,
  ): Promise<IGetCustomerProductResponse[]> {
    const response = await this._fetchAxios.get<IGetCustomerProductResponse[]>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.GET_PRODUCTS_BY_CUSTOMER.replace(
        ":customerId",
        customerId,
      )}`,
      {
        headers: {
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async uploadSales(formData: FormData): Promise<void> {
    const response = await this._fetchAxios.post<void>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPLOAD_SALES}`,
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

  public async downloadSales(filters: IFiltersDownloadSales): Promise<Buffer> {
    const response = await this._fetchAxios.post<Buffer>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.DOWNLOAD_SALES}`,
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

  public async updateStatusManual(
    saleId: string,
    newStatus: SalesEnum.Status,
  ): Promise<ISale> {
    const response = await this._fetchAxios.put<ISale>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPDATE_STATUS_MANUAL}`,
      {
        newStatus,
        saleId,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async completeMultipleSalesManual(
    completeMultipleSalesManualDto: CompleteMultipleSalesManualDto,
  ): Promise<void> {
    const response = await this._fetchAxios.post<void>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.COMPLETE_MULTIPLE_SALES_MANUAL}`,
      completeMultipleSalesManualDto,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async updateMultipleSalesStatusManual(
    updateMultipleSalesStatusManualDto: UpdateMultipleSalesStatusManualDto,
  ): Promise<void> {
    await this._fetchAxios.put<void>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPDATE_MULTIPLE_SALES_STATUS_MANUAL}`,
      updateMultipleSalesStatusManualDto,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );
  }

  public async updateMultipleSalesPaymentStatusManual(
    updateMultipleSalesPaymentStatusManualDto: UpdateMultipleSalesPaymentStatusManualDto,
  ): Promise<void> {
    await this._fetchAxios.put<void>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPDATE_MULTIPLE_SALES_PAYMENT_STATUS_MANUAL}`,
      updateMultipleSalesPaymentStatusManualDto,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );
  }

  public async updatePaymentStatusManual(
    updateSalePaymentStatusManualDto: UpdateSalePaymentStatusManualDto,
  ): Promise<ISale> {
    const response = await this._fetchAxios.put<ISale>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPDATE_PAYMENT_STATUS_MANUAL}`,
      updateSalePaymentStatusManualDto,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async updateSaleCustomerManual(
    updateSaleCustomerManualDto: UpdateSaleCustomerManualDto,
  ): Promise<ISale> {
    const response = await this._fetchAxios.put<ISale>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPDATE_SALE_CUSTOMER_MANUAL}`,
      updateSaleCustomerManualDto,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async updateSaleFiles(formData: FormData): Promise<ISale> {
    const response = await this._fetchAxios.post<ISale>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.UPDATE_SALE_FILES}`,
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

  public async downloadSaleSummaryPdf(saleId: string): Promise<Buffer> {
    const response = await this._fetchAxios.get<Buffer>(
      `${
        this._socialPricesApiV1
      }${SalesServiceEnum.Methods.DOWNLOAD_SALE_SUMMARY_PDF.replace(
        ":saleId",
        saleId,
      )}`,
      {
        // Public route: the customer opening the summary link has no session.
        headers: this.formatOptionalAuthorization(),
        responseType: "blob",
      },
    );

    return response.data;
  }

  public async sendSaleSummaryLink(
    sendSaleSummaryLinkRequest: ISendSaleSummaryLinkRequest,
  ): Promise<void> {
    const response = await this._fetchAxios.post<void>(
      `${this._socialPricesApiV1}${SalesServiceEnum.Methods.SEND_SALE_SUMMARY_LINK}`,
      sendSaleSummaryLinkRequest,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: this.formatAuthorizationWithToken(),
        },
      },
    );

    return response.data;
  }

  public async getSaleBySaleSummaryLinkToken(token: string): Promise<ISale> {
    const response = await this._fetchAxios.get<ISale>(
      `${
        this._socialPricesApiV1
      }${SalesServiceEnum.Methods.GET_SALE_BY_SALE_SUMMARY_LINK_TOKEN.replace(
        ":token",
        token,
      )}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  }
}
