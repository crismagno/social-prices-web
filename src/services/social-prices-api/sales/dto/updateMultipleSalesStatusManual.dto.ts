import SalesEnum from "../../../../shared/business/sales/sales.enum";

export default class UpdateMultipleSalesStatusManualDto {
  saleIds: string[] = [];
  newStatus: SalesEnum.Status = SalesEnum.Status.STARTED;
}
