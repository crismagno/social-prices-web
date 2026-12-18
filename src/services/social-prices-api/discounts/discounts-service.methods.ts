"use client";

import { IDiscount } from "../../../shared/business/discounts/discounts.interface";
import ServiceMethodsBase from "../service-methods.base";
import DiscountsServiceEnum from "./discounts-service.enum";
import CreateDiscountDto from "./dto/createDiscount.dto";
import UpdateDiscountDto from "./dto/updateDiscount.dto";

export default class DiscountsServiceMethods extends ServiceMethodsBase {
  public async findById(discountId: string): Promise<IDiscount | null> {
    const response = await this._fetchAxios.get<IDiscount | null>(
      `${this._socialPricesApiV1}${DiscountsServiceEnum.Methods.FIND_BY_ID.replace(
        ":discountId",
        discountId,
      )}`,
      { headers: this._headers() },
    );

    return response.data;
  }

  /** Every discount of who is signed in, on or off. */
  public async findByUser(): Promise<IDiscount[]> {
    const response = await this._fetchAxios.get<IDiscount[]>(
      `${this._socialPricesApiV1}${DiscountsServiceEnum.Methods.FIND_BY_USER}`,
      { headers: this._headers() },
    );

    return response.data;
  }

  /** The discounts that are on: what a sale gets. */
  public async findActive(): Promise<IDiscount[]> {
    const response = await this._fetchAxios.get<IDiscount[]>(
      `${this._socialPricesApiV1}${DiscountsServiceEnum.Methods.FIND_ACTIVE}`,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async create(
    createDiscountDto: CreateDiscountDto,
  ): Promise<IDiscount> {
    const response = await this._fetchAxios.post<IDiscount>(
      `${this._socialPricesApiV1}${DiscountsServiceEnum.Methods.CREATE}`,
      createDiscountDto,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async update(
    updateDiscountDto: UpdateDiscountDto,
  ): Promise<IDiscount> {
    const response = await this._fetchAxios.put<IDiscount>(
      `${this._socialPricesApiV1}${DiscountsServiceEnum.Methods.UPDATE}`,
      updateDiscountDto,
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
