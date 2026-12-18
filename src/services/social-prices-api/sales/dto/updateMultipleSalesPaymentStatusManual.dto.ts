import SalesEnum from "../../../../shared/business/sales/sales.enum";

export default class UpdateMultipleSalesPaymentStatusManualDto {
  saleIds: string[] = [];
  newPaymentStatus: SalesEnum.PaymentStatus = SalesEnum.PaymentStatus.PENDING;
}
