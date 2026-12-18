import { ICustomer } from "../customers/customer.interface";
import { IEmployee } from "../employees/employee.interface";
import { IProductItem } from "../product-items/product-items.interface";
import { IProduct } from "../products/products.interface";
import { IAddress } from "../shared/address/address.interface";
import { ICreatedAtEntity } from "../shared/global/created-at.interface";
import { ISoftDeleteEntity } from "../shared/global/soft-delete.interface";
import { IUpdatedAtEntity } from "../shared/global/updated-at.interface";
import PersonEnum from "../shared/person/person.enum";
import { IPhoneNumber } from "../shared/phone/phone-number.interface";
import { IStore } from "../stores/stores.interface";
import IUser from "../users/user.interface";
import SalesEnum from "./sales.enum";

export interface ISale
  extends ICreatedAtEntity,
    IUpdatedAtEntity,
    ISoftDeleteEntity {
  readonly _id: string;
  createdByUserId: string | null;
  updatedByUserId: string | null;
  createdByEmployeeId: string | null;
  updatedByEmployeeId: string | null;
  createdByEmployee?: IEmployee;
  updatedByEmployee?: IEmployee;
  buyer: ISaleBuyer | null;
  number: number;
  type: SalesEnum.Type;
  totals: ISaleTotals;
  header: ISaleHeader;
  note: string | null;
  status: SalesEnum.Status;
  payments: ISalePayment[];
  stores: ISaleStore[];
  paymentStatus: SalesEnum.PaymentStatus;
  tagsIds: string[];
  categoriesIds: string[];
  deliveryAt: Date | null;
  createdDate: Date;
  numberManual: string | null;
  uploadFilename: string | null;
  filesUrl: string[];
  noteToCustomer: string | null;
  previousCustomerIds: string[];
  isSendCustomerNotifications: boolean;
  user?: IUser;
  completedAt: Date | null;
}

export interface ISaleTotals {
  subtotalAmount: number;
  discount: ISaleTotalsDiscount | null;
  tax: ISaleAmountNote | null;
  shipping: ISaleAmountNote | null;
  // Any extra amount charged on top of the sale (fees, packaging, ...).
  additionalCharges?: ISaleAmountNote | null;
  totalFinalAmount: number;
}

export interface ISaleStore {
  storeId: string;
  store?: IStore;
  number: number;
  products: ISaleStoreProduct[];
  totals: ISaleStoreTotals;
  customerId: string | null;
  customer?: ICustomer;
}

export interface ISaleStoreTotals {
  subtotalAmount: number;
  discount: ISaleStoreTotalsDiscount | null;
  tax: ISaleAmountNote | null;
  shipping: ISaleAmountNote | null;
  // Any extra amount charged on top of the sale (fees, packaging, ...).
  additionalCharges?: ISaleAmountNote | null;
  totalFinalAmount: number;
}

export interface ISaleStoreTotalsDiscount {
  distributedAmount: number | null;
}

export interface ISaleTotalsDiscount {
  distributed: ISaleAmountNote;
}

export interface ISalePayment {
  type: SalesEnum.PaymentType;
  status: SalesEnum.PaymentStatus;
  amount: number;
  provider: any | null;
  note: string | null;
}

export interface ISaleStoreProduct {
  product?: IProduct;
  productId: string;
  price: number;
  quantity: number;
  barcode: string;
  note: string | null;
  discount: ISaleStoreProductDiscount | null;
  isValid: boolean;
  isCompleted: boolean;
  sku: string;
  productItemId: string;
  productItem?: IProductItem;
}

export interface ISaleHeader {
  billing: ISaleHeaderBilling | null;
  shipping: ISaleHeaderShipping | null;
  deliveryType: SalesEnum.DeliveryType;
}

export interface ISaleHeaderBilling {
  address: IAddress | null;
}

export interface ISaleHeaderShipping {
  address: IAddress | null;
  trackingNumber: string | null;
}

export interface ISaleBuyer {
  userId: string | null;
  // A customer may have no email: the sale is still recorded.
  email: string | null;
  name: string;
  birthDate: Date | null;
  gender: PersonEnum.Gender | null;
  phoneNumber: IPhoneNumber | null;
  address: IAddress | null;
  idNumber: string | null;
  cpf: string | null;
  cnpj: string | null;
}

export interface ISaleAmountNote {
  amount: number;
  note: string | null;
}

export interface ISaleStoreProductDiscount {
  distributedAmount: number | null;
}
