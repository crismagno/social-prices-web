"use client";

import { IPromoCode } from "../../../shared/business/promo-codes/promo-codes.interface";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../../shared/utils/table/table-state.interface";
import ServiceMethodsBase from "../service-methods.base";
import PromoCodesServiceEnum from "./promo-codes-service.enum";
import CreatePromoCodeDto from "./dto/createPromoCode.dto";
import UpdatePromoCodeDto from "./dto/updatePromoCode.dto";

export default class PromoCodesServiceMethods extends ServiceMethodsBase {
  public async findById(promoCodeId: string): Promise<IPromoCode | null> {
    const response = await this._fetchAxios.get<IPromoCode | null>(
      `${this._socialPricesApiV1}${PromoCodesServiceEnum.Methods.FIND_BY_ID.replace(
        ":promoCodeId",
        promoCodeId,
      )}`,
      { headers: this._headers() },
    );

    return response.data;
  }

  /** The rules that are on: what a sale may get. */
  public async findActive(): Promise<IPromoCode[]> {
    const response = await this._fetchAxios.get<IPromoCode[]>(
      `${this._socialPricesApiV1}${PromoCodesServiceEnum.Methods.FIND_ACTIVE}`,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async findByUserTableState(
    tableState?: ITableStateRequest<IPromoCode>,
  ): Promise<ITableStateResponse<IPromoCode[]>> {
    const response = await this._fetchAxios.post<
      ITableStateResponse<IPromoCode[]>
    >(
      `${this._socialPricesApiV1}${PromoCodesServiceEnum.Methods.FIND_BY_USER_TABLE_STATE}`,
      tableState,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async create(
    createPromoCodeDto: CreatePromoCodeDto,
  ): Promise<IPromoCode> {
    const response = await this._fetchAxios.post<IPromoCode>(
      `${this._socialPricesApiV1}${PromoCodesServiceEnum.Methods.CREATE}`,
      createPromoCodeDto,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async update(
    updatePromoCodeDto: UpdatePromoCodeDto,
  ): Promise<IPromoCode> {
    const response = await this._fetchAxios.put<IPromoCode>(
      `${this._socialPricesApiV1}${PromoCodesServiceEnum.Methods.UPDATE}`,
      updatePromoCodeDto,
      { headers: this._headers() },
    );

    return response.data;
  }

  private _headers(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: this.formatAuthorizationWithToken(),
    };
  }
}
