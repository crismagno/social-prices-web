import SalesEnum from "../../../../shared/business/sales/sales.enum";
import { CreateAddressDto } from "../../../../shared/business/shared/address/CreateAddress.dto";
import PersonEnum from "../../../../shared/business/shared/person/person.enum";
import { CreatePhoneNumberDto } from "../../../../shared/business/shared/phone/CreatePhoneNumber.dto";

export class SaleStoreProductDiscountDto {
  distributedAmount: number | null = null;
}

export class SaleAmountNoteDto {
  amount: number = 0;
  note: string | null = null;
}

export class SaleStoreProductDto {
  productId: string = "";
  price: number = 0;
  quantity: number = 0;
  barcode: string = "";
  note: string | null = null;
  discount: SaleStoreProductDiscountDto | null = null;
  isValid: boolean = false;
  isCompleted: boolean = false;
  sku: string | null = null;
  productItemId: string = "";
}

export class SaleTotalsDiscountDto {
  distributed: SaleAmountNoteDto = { amount: 0, note: null };
}

export class SalePaymentDto {
  type: SalesEnum.PaymentType = SalesEnum.PaymentType.CASH;
  status: SalesEnum.PaymentStatus = SalesEnum.PaymentStatus.PENDING;
  amount: number = 0;
  provider: any | null = null;
  note: string | null = null;
}

export class SaleTotalsDto {
  subtotalAmount: number = 0;
  discount: SaleTotalsDiscountDto | null = null;
  tax: SaleAmountNoteDto | null = null;
  shipping: SaleAmountNoteDto | null = null;
  additionalCharges?: SaleAmountNoteDto | null = null;
  totalFinalAmount: number = 0;
}

export class SaleStoreTotalsDiscountDto {
  distributedAmount: number | null = null;
}

export class SaleStoreTotalsDto {
  subtotalAmount: number = 0;
  discount: SaleStoreTotalsDiscountDto | null = null;
  tax: SaleAmountNoteDto | null = null;
  shipping: SaleAmountNoteDto | null = null;
  additionalCharges?: SaleAmountNoteDto | null = null;
  totalFinalAmount: number = 0;
}

export class SaleHeaderBillingDto {
  address: CreateAddressDto | null = null;
}

export class SaleHeaderShippingDto {
  address: CreateAddressDto | null = null;
  trackingNumber: string | null = null;
}

export class SaleHeaderDto {
  billing: SaleHeaderBillingDto | null = null;
  shipping: SaleHeaderShippingDto | null = null;
  deliveryType: SalesEnum.DeliveryType = SalesEnum.DeliveryType.PICKUP;
}

export class SaleBuyerDto {
  userId: string | null = null;
  email: string | null = null;
  name: string = "";
  birthDate: Date | null = null;
  gender: PersonEnum.Gender | null = null;
  phoneNumber: CreatePhoneNumberDto | null = null;
  address: CreateAddressDto | null = null;
  idNumber: string | null = null;
  cpf: string | null = null;
  cnpj: string | null = null;
}

export class SaleStoreDto {
  storeId: string = "";
  customerId: string | null = null;
  products: SaleStoreProductDto[] = [];
  totals: SaleStoreTotalsDto = {} as any;
}

export default class CreateSaleDto {
  createdByUserId: string = "";
  isSendCustomerNotifications: boolean = false;
  createdByEmployeeId: string = "";
  buyer: SaleBuyerDto | null = null;
  type: SalesEnum.Type = SalesEnum.Type.MANUAL;
  totals: SaleTotalsDto = {} as any;
  header: SaleHeaderDto | null = null;
  note: string | null = null;
  status: SalesEnum.Status = SalesEnum.Status.STARTED;
  payments: SalePaymentDto[] = [];
  stores: SaleStoreDto[] = [];
  isCreateQuote: boolean = false;
  paymentStatus: SalesEnum.PaymentStatus = SalesEnum.PaymentStatus.PENDING;
  tagsIds: string[] = [];
  categoriesIds: string[] = [];
  deliveryAt: Date | null = null;
  createdDate: Date | null = null;
  numberManual: string | null = null;
  noteToCustomer: string | null = null;
}
