"use client";

import {
  IShippingRuleEntity,
  TShippingRuleForm,
} from "../../../shared/business/charge-rules/charge-rule-entities.interface";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../../shared/utils/table/table-state.interface";
import ServiceMethodsBase from "../service-methods.base";
import ShippingRulesServiceEnum from "./shipping-rules-service.enum";

export default class ShippingRulesServiceMethods extends ServiceMethodsBase {
  public async findByUserTableState(
    tableState?: ITableStateRequest<IShippingRuleEntity>,
  ): Promise<ITableStateResponse<IShippingRuleEntity[]>> {
    const response = await this._fetchAxios.post<
      ITableStateResponse<IShippingRuleEntity[]>
    >(
      `${this._socialPricesApiV1}${ShippingRulesServiceEnum.Methods.FIND_BY_USER_TABLE_STATE}`,
      tableState ?? {},
      { headers: this._headers() },
    );

    return response.data;
  }

  /** The rules that are on: what a sale reads. */
  public async findActive(): Promise<IShippingRuleEntity[]> {
    const response = await this._fetchAxios.get<IShippingRuleEntity[]>(
      `${this._socialPricesApiV1}${ShippingRulesServiceEnum.Methods.FIND_ACTIVE}`,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async create(form: TShippingRuleForm): Promise<IShippingRuleEntity> {
    const response = await this._fetchAxios.post<IShippingRuleEntity>(
      `${this._socialPricesApiV1}${ShippingRulesServiceEnum.Methods.CREATE}`,
      form,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async update(
    shippingRuleId: string,
    form: TShippingRuleForm,
  ): Promise<IShippingRuleEntity> {
    const response = await this._fetchAxios.put<IShippingRuleEntity>(
      `${this._socialPricesApiV1}${ShippingRulesServiceEnum.Methods.UPDATE}`,
      { ...form, shippingRuleId },
      { headers: this._headers() },
    );

    return response.data;
  }

  public async remove(shippingRuleId: string): Promise<void> {
    await this._fetchAxios.delete<void>(
      `${this._socialPricesApiV1}${ShippingRulesServiceEnum.Methods.REMOVE.replace(
        ":shippingRuleId",
        shippingRuleId,
      )}`,
      { headers: this._headers() },
    );
  }

  private _headers(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: this.formatAuthorizationWithToken(),
    };
  }
}
