import { Empty } from "antd";
import { find } from "lodash";
import moment from "moment";

import useLanguageData from "../../../data/context/language/useLanguageData";
import { ICategory } from "../../../shared/business/categories/categories.interface";
import { ICustomer } from "../../../shared/business/customers/customer.interface";
import {
  ISale,
  ISaleBuyer,
  ISalePayment,
  ISaleStore,
  ISaleStoreProduct,
} from "../../../shared/business/sales/sale.interface";
import SalesEnum from "../../../shared/business/sales/sales.enum";
import {
  getQuantity,
  getTotalAfterDiscount,
  getTotalAfterPayment,
  getTotalPayment,
} from "../../../shared/business/sales/sales.utils";
import PersonEnum from "../../../shared/business/shared/person/person.enum";
import { IStore } from "../../../shared/business/stores/stores.interface";
import { ITag } from "../../../shared/business/tags/tags.interface";
import DatesEnum from "../../../shared/utils/dates/dates.enum";
import { getImageUrl } from "../../../shared/utils/images/images-url";
import ImagesEnum from "../../../shared/utils/images/images.enum";
import { createAddressName } from "../../../shared/utils/strings/string";
import { DeliveryAddressMapButton } from "../DeliveryAddressMapButton/DeliveryAddressMapButton";
import {
  ISaleSummaryViewData,
  ISaleSummaryViewStore,
  SaleSummaryView,
} from "./SaleSummaryView";
import { SendSaleSummary } from "../SendSaleSummary/SendSaleSummary";
import { TagCategoriesCustomAntd } from "../TagCategoriesCustomAntd/TagCategoriesCustomAntd";
import { TagTagsCustomAntd } from "../TagTagsCustomAntd/TagTagsCustomAntd";

interface Props {
  sale: ISale | null;
  stores: IStore[];
  tags: ITag[];
  categories?: ICategory[];
  /**
   * The customer looking at their own purchase: leaves out what belongs to the
   * store (internal note, tags, categories, sending the summary).
   */
  isCustomerView?: boolean;
}

export const SaleSummary: React.FC<Props> = ({
  sale,
  stores,
  tags,
  categories = [],
  isCustomerView = false,
}) => {
  const { t } = useLanguageData();

  const saleStores: ISaleStore[] = sale?.stores ?? [];

  const customer: ICustomer | undefined = sale?.stores?.[0].customer;

  const buyer: ISaleBuyer | null = sale?.buyer ?? null;

  // The customer portal does not fill the store's customer: fall back to the
  // buyer, which carries the same name and gender.
  if (!sale || !buyer || (!customer && !isCustomerView)) {
    return <Empty />;
  }

  const gender: PersonEnum.Gender | null | undefined =
    customer?.gender ?? buyer.gender;

  const quantityTotal = getQuantity(sale);

  const totalAfterDiscount: number = getTotalAfterDiscount(sale);

  const totalPayment: number = getTotalPayment(sale);

  const totalAfterPayment: number = getTotalAfterPayment(sale, totalPayment);

  const data: ISaleSummaryViewData = {
    number: sale.number,
    customer: {
      avatar: customer?.avatar,
      name: customer?.name ?? buyer.name,
      email: buyer.email,
      phoneNumber: buyer.phoneNumber?.number,
      birthDate: buyer.birthDate
        ? moment(buyer.birthDate).format(DatesEnum.Format.MMDDYYYY)
        : "",
      gender: gender ? t(PersonEnum.GenderLabels[gender]) : "",
    },
    shippingAddress: createAddressName(buyer.address, t),
    trackingNumber: sale.header?.shipping?.trackingNumber,
    deliveryType: t(SalesEnum.DeliveryTypeLabels[sale.header.deliveryType]),
    deliveryAt: sale.deliveryAt
      ? moment(sale.deliveryAt).format(DatesEnum.Format.DDMMYYY)
      : "",
    createdDate: sale.createdDate
      ? moment(sale.createdDate).format(DatesEnum.Format.DDMMYYYYhhmmss)
      : "",
    numberManual: sale.numberManual,
    status: sale.status,
    paymentStatus: sale.paymentStatus,
    stores: saleStores.map(
      (
        saleStore: ISaleStore,
        indexSaleStore: number,
      ): ISaleSummaryViewStore => {
        const store: IStore | undefined = saleStore?.store?._id
          ? saleStore?.store
          : find(stores, {
              _id: saleStore.storeId,
            });

        return {
          key: `store-${store?._id ?? indexSaleStore}`,
          name: store?.name ?? "",
          products: (saleStore.products ?? []).map(
            (
              saleStoreProduct: ISaleStoreProduct,
              indexSaleStoreProduct: number,
            ) => {
              const productItem = saleStoreProduct.productItem;
              const product = saleStoreProduct.product;

              const mainUrl = productItem?.mainUrl || product?.mainUrl;

              return {
                key: `${saleStoreProduct.productItemId}-${indexSaleStoreProduct}`,
                name: productItem?.name || product?.name || "",
                imageUrl: mainUrl
                  ? getImageUrl(mainUrl)
                  : ImagesEnum.FilesNames.DefaultProductImage,
                barcode: saleStoreProduct.barcode,
                sku: saleStoreProduct.sku,
                quantity: saleStoreProduct.quantity,
                price: saleStoreProduct.price,
                isValid: saleStoreProduct.isValid,
                isCompleted: saleStoreProduct.isCompleted,
              };
            },
          ),
        };
      },
    ),
    totals: {
      quantity: quantityTotal,
      subtotal: sale.totals.subtotalAmount ?? 0,
      discount: sale.totals.discount?.distributed.amount ?? 0,
      totalAfterDiscount,
      shipping: sale.totals.shipping?.amount ?? 0,
      tax: sale.totals.tax?.amount ?? 0,
      additionalCharges: sale.totals.additionalCharges?.amount ?? 0,
      total: sale.totals.totalFinalAmount,
    },
    payments: sale.payments.map((payment: ISalePayment) => ({
      type: payment.type,
      amount: payment.amount,
    })),
    totalPayment,
    totalAfterPayment,
    noteToCustomer: sale.noteToCustomer,
  };

  return (
    <SaleSummaryView
      data={data}
      actions={!isCustomerView && <SendSaleSummary sale={sale} />}
      addressAction={<DeliveryAddressMapButton address={buyer.address} />}
      showNote={!isCustomerView}
      note={sale.note}
      tags={
        !isCustomerView && (
          <TagTagsCustomAntd tags={tags} tagsIds={sale.tagsIds} useTag />
        )
      }
      categories={
        !isCustomerView && (
          <TagCategoriesCustomAntd
            categories={categories}
            categoriesIds={sale.categoriesIds}
            useTag
          />
        )
      }
    />
  );
};
