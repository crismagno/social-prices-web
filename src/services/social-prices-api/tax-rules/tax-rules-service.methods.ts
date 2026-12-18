"use client";

import {
  ITaxRuleEntity,
  TTaxRuleForm,
} from "../../../shared/business/charge-rules/charge-rule-entities.interface";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../../shared/utils/table/table-state.interface";
import ServiceMethodsBase from "../service-methods.base";
import TaxRulesServiceEnum from "./tax-rules-service.enum";

export default class TaxRulesServiceMethods extends ServiceMethodsBase {
  public async findByUserTableState(
    tableState?: ITableStateRequest<ITaxRuleEntity>,
  ): Promise<ITableStateResponse<ITaxRuleEntity[]>> {
    const response = await this._fetchAxios.post<
      ITableStateResponse<ITaxRuleEntity[]>
    >(
      `${this._socialPricesApiV1}${TaxRulesServiceEnum.Methods.FIND_BY_USER_TABLE_STATE}`,
      tableState ?? {},
      { headers: this._headers() },
    );

    return response.data;
  }

  /** The rules that are on: what a sale reads. */
  public async findActive(): Promise<ITaxRuleEntity[]> {
    const response = await this._fetchAxios.get<ITaxRuleEntity[]>(
      `${this._socialPricesApiV1}${TaxRulesServiceEnum.Methods.FIND_ACTIVE}`,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async create(form: TTaxRuleForm): Promise<ITaxRuleEntity> {
    const response = await this._fetchAxios.post<ITaxRuleEntity>(
      `${this._socialPricesApiV1}${TaxRulesServiceEnum.Methods.CREATE}`,
      form,
      { headers: this._headers() },
    );

    return response.data;
  }

  public async update(
    taxRuleId: string,
    form: TTaxRuleForm,
  ): Promise<ITaxRuleEntity> {
    const response = await this._fetchAxios.put<ITaxRuleEntity>(
      `${this._socialPricesApiV1}${TaxRulesServiceEnum.Methods.UPDATE}`,
      { ...form, taxRuleId },
      { headers: this._headers() },
    );

    return response.data;
  }

  public async remove(taxRuleId: string): Promise<void> {
    await this._fetchAxios.delete<void>(
      `${this._socialPricesApiV1}${TaxRulesServiceEnum.Methods.REMOVE.replace(
        ":taxRuleId",
        taxRuleId,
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
