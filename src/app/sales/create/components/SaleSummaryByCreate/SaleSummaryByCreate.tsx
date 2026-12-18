import React from "react";

import { find } from "lodash";
import moment from "moment";

import { DeliveryAddressMapButton } from "../../../../../components/common/DeliveryAddressMapButton/DeliveryAddressMapButton";
import {
  ISaleSummaryViewData,
  ISaleSummaryViewStore,
  SaleSummaryView,
} from "../../../../../components/common/SaleSummary/SaleSummaryView";
import { TagTagsCustomAntd } from "../../../../../components/common/TagTagsCustomAntd/TagTagsCustomAntd";
import useLanguageData from "../../../../../data/context/language/useLanguageData";
import { ICustomer } from "../../../../../shared/business/customers/customer.interface";
import SalesEnum from "../../../../../shared/business/sales/sales.enum";
import AddressEnum from "../../../../../shared/business/shared/address/address.enum";
import PersonEnum from "../../../../../shared/business/shared/person/person.enum";
import { IStore } from "../../../../../shared/business/stores/stores.interface";
import { ITag } from "../../../../../shared/business/tags/tags.interface";
import DatesEnum from "../../../../../shared/utils/dates/dates.enum";
import { getImageUrl } from "../../../../../shared/utils/images/images-url";
import ImagesEnum from "../../../../../shared/utils/images/images.enum";
import { createAddressName } from "../../../../../shared/utils/strings/string";
import {
  TFormSchema,
  TSaleStoreFormSchema,
  TSaleStoreProductFormSchema,
} from "../../page";
import { TSalePaymentFormSchema } from "../SalePayments/SalePayments";

interface Props {
  formSchema: TFormSchema;
  selectedCustomer: ICustomer | null;
  stores: IStore[];
  tags: ITag[];
  subtotal: number;
  quantity: number;
  totalFinal: number;
  totalAfterDiscount: number;
  totalPayment: number;
  totalAfterPayment: number;
  /** Only known when editing an existing sale. */
  saleNumber?: number | string | null;
}

export const SaleSummaryByCreate: React.FC<Props> = ({
  formSchema,
  selectedCustomer,
  stores,
  tags,
  subtotal,
  quantity,
  totalFinal,
  totalAfterDiscount,
  totalPayment,
  totalAfterPayment,
  saleNumber,
}) => {
  const { t } = useLanguageData();
  const saleStores: TSaleStoreFormSchema[] = formSchema.saleStores;

  const customerAddress = formSchema.customer.address;

  const gender = formSchema.customer.gender as PersonEnum.Gender;

  const data: ISaleSummaryViewData = {
    number: saleNumber,
    customer: {
      avatar: selectedCustomer?.avatar,
      name: formSchema.customer.name,
      email: formSchema.customer.email,
      phoneNumber: formSchema.customer.phoneNumber,
      birthDate: formSchema.customer.birthDate
        ? moment(formSchema.customer.birthDate).format(DatesEnum.Format.DDMMYYY)
        : "",
      gender: gender ? t(PersonEnum.GenderLabels[gender]) : "",
    },
    shippingAddress: createAddressName(customerAddress, t),
    trackingNumber:
      formSchema.deliveryType === SalesEnum.DeliveryType.DELIVERY
        ? formSchema.trackingNumber
        : null,
    deliveryType: t(
      SalesEnum.DeliveryTypeLabels[
        formSchema.deliveryType as SalesEnum.DeliveryType
      ],
    ),
    deliveryAt: formSchema.deliveryAt
      ? moment(formSchema.deliveryAt).format(DatesEnum.Format.DDMMYYY)
      : "",
    createdDate: formSchema.createdDate
      ? moment(formSchema.createdDate).format(DatesEnum.Format.DDMMYYYYhhmmss)
      : "",
    numberManual: formSchema.numberManual,
    status: formSchema.status as SalesEnum.Status,
    paymentStatus: formSchema.paymentStatus as SalesEnum.PaymentStatus,
    stores: (saleStores ?? []).map(
      (
        saleStore: TSaleStoreFormSchema,
        indexSaleStore: number,
      ): ISaleSummaryViewStore => {
        const store: IStore | undefined = find(stores, {
          _id: saleStore.storeId,
        });

        return {
          key: `store-${store?._id ?? indexSaleStore}`,
          name: store?.name ?? "",
          products: (saleStore.products ?? []).map(
            (
              saleStoreProduct: TSaleStoreProductFormSchema,
              indexSaleStoreProduct: number,
            ) => ({
              key: `${saleStoreProduct.productId}-${indexSaleStoreProduct}`,
              name: saleStoreProduct.name,
              imageUrl: saleStoreProduct.fileUrl
                ? getImageUrl(saleStoreProduct.fileUrl)
                : ImagesEnum.FilesNames.DefaultProductImage,
              barcode: saleStoreProduct.barcode,
              sku: saleStoreProduct.sku,
              quantity: saleStoreProduct.quantity,
              price: saleStoreProduct.price,
              isValid: saleStoreProduct.isValid,
              isCompleted: saleStoreProduct.isCompleted,
            }),
          ),
        };
      },
    ),
    totals: {
      quantity,
      subtotal: subtotal ?? 0,
      discount: formSchema.discount.amount ?? 0,
      totalAfterDiscount,
      shipping: formSchema.shipping.amount ?? 0,
      tax: formSchema.tax.amount ?? 0,
      additionalCharges: formSchema.additionalCharges.amount ?? 0,
      total: totalFinal,
    },
    payments: formSchema.payments.map((payment: TSalePaymentFormSchema) => ({
      type: payment.type as SalesEnum.PaymentType,
      amount: payment.amount,
    })),
    totalPayment,
    totalAfterPayment,
    noteToCustomer: formSchema.noteToCustomer,
  };

  return (
    <SaleSummaryView
      data={data}
      addressAction={
        <DeliveryAddressMapButton
          address={{
            ...customerAddress,
            country: {
              code: customerAddress.countryCode,
              name: customerAddress.countryCode,
            },
            state: {
              code: customerAddress.stateCode,
              name: customerAddress.stateCode,
            },
            types: customerAddress.types as AddressEnum.Type[],
          }}
        />
      }
      showNote
      note={formSchema.note}
      tags={
        <TagTagsCustomAntd tags={tags} tagsIds={formSchema.tagsIds} useTag />
      }
    />
  );
};
