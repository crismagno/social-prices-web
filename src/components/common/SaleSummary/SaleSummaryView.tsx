import { ReactNode } from "react";

import { Empty, Image, Tag } from "antd";

import useLanguageData from "../../../data/context/language/useLanguageData";
import SalesEnum from "../../../shared/business/sales/sales.enum";
import ImagesEnum from "../../../shared/utils/images/images.enum";
import { formatToMoneyDecimal } from "../../../shared/utils/strings/string";
import { ImageOrDefault } from "../ImageOrDefault/ImageOrDefault";
import { TrackingNumberLine } from "../TrackingNumberLine/TrackingNumberLine";

export interface ISaleSummaryViewProduct {
  key: string;
  name: string;
  imageUrl: string;
  barcode?: string | null;
  sku?: string | null;
  quantity: number;
  price: number;
  isValid?: boolean;
  isCompleted?: boolean;
}

export interface ISaleSummaryViewStore {
  key: string;
  name: string;
  products: ISaleSummaryViewProduct[];
}

export interface ISaleSummaryViewPayment {
  type: SalesEnum.PaymentType;
  amount: number;
}

export interface ISaleSummaryViewData {
  /** Absent while the sale has not been saved yet. */
  number?: number | string | null;
  customer: {
    avatar?: string | null;
    name: string;
    email?: string | null;
    phoneNumber?: string | null;
    birthDate?: string;
    gender?: string;
  };
  shippingAddress: string;
  trackingNumber?: string | null;
  deliveryType: string;
  deliveryAt: string;
  createdDate: string;
  numberManual?: string | null;
  status: SalesEnum.Status;
  paymentStatus: SalesEnum.PaymentStatus;
  stores: ISaleSummaryViewStore[];
  totals: {
    quantity: number;
    subtotal: number;
    discount: number;
    totalAfterDiscount: number;
    shipping: number;
    tax: number;
    additionalCharges: number;
    total: number;
  };
  payments: ISaleSummaryViewPayment[];
  totalPayment: number;
  totalAfterPayment: number;
  noteToCustomer?: string | null;
}

interface Props {
  data: ISaleSummaryViewData;
  /** Rendered above the summary (e.g. the send / download actions). */
  actions?: ReactNode;
  /** Rendered next to the shipping address (e.g. the map button). */
  addressAction?: ReactNode;
  /** Store-only content. Left undefined, the block is not rendered. */
  note?: string | null;
  showNote?: boolean;
  tags?: ReactNode;
  categories?: ReactNode;
}

const mutedClassName = "text-slate-500 dark:text-slate-400";

const sectionTitleClassName = `text-xs font-semibold uppercase tracking-wide ${mutedClassName}`;

const panelClassName =
  "rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5";

const SectionTitle: React.FC<{ children: ReactNode }> = ({ children }) => (
  <h4 className={`${sectionTitleClassName} mt-6 mb-2`}>{children}</h4>
);

const InfoItem: React.FC<{
  label: string;
  children: ReactNode;
  className?: string;
}> = ({ label, children, className = "" }) => (
  <div className={`flex flex-col min-w-0 ${className}`}>
    <span className={`text-xs ${mutedClassName}`}>{label}</span>
    <span className="text-sm break-words">{children || "—"}</span>
  </div>
);

const AmountRow: React.FC<{
  label: ReactNode;
  value: ReactNode;
  strong?: boolean;
}> = ({ label, value, strong = false }) => (
  <div
    className={`flex items-center justify-between gap-4 py-1 ${
      strong ? "text-base font-semibold" : "text-sm"
    }`}
  >
    <span className={strong ? "" : mutedClassName}>{label}</span>
    <span className="tabular-nums whitespace-nowrap">{value}</span>
  </div>
);

const getProductRowClassName = (product: ISaleSummaryViewProduct): string => {
  if (product.isValid === false) {
    return "bg-red-50 dark:bg-red-500/15";
  }

  if (product.isCompleted) {
    return "bg-green-50 dark:bg-green-500/15";
  }

  return "";
};

export const SaleSummaryView: React.FC<Props> = ({
  data,
  actions,
  addressAction,
  note,
  showNote = false,
  tags,
  categories,
}) => {
  const { t } = useLanguageData();

  // Some labels are stored with a trailing colon; the layout does not use one.
  const label = (key: string): string => t(key).replace(/:\s*$/, "");

  const { customer, totals } = data;

  const contact: string = [customer.email, customer.phoneNumber]
    .filter(Boolean)
    .join(" · ");

  const personal: string = [customer.birthDate, customer.gender]
    .filter(Boolean)
    .join(" · ");

  const renderStores = () => {
    if (!data.stores.length) {
      return <Empty />;
    }

    return data.stores.map((store: ISaleSummaryViewStore) => (
      <div
        key={store.key}
        className="rounded-lg border border-slate-200 dark:border-white/10 overflow-hidden mb-3"
      >
        <div className="px-3 py-2 font-semibold bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/10">
          {store.name}
        </div>

        <div
          className={`grid grid-cols-12 gap-2 px-3 py-1.5 text-xs ${mutedClassName} border-b border-slate-200 dark:border-white/10`}
        >
          <span className="col-span-6">{label("sales.product")}</span>
          <span className="col-span-2 text-right">{label("common.qty")}</span>
          <span className="col-span-2 text-right">{label("common.price")}</span>
          <span className="col-span-2 text-right">{label("common.total")}</span>
        </div>

        {store.products.map((product: ISaleSummaryViewProduct) => (
          <div
            key={product.key}
            className={`grid grid-cols-12 gap-2 items-center px-3 py-2 text-sm border-b last:border-b-0 border-slate-100 dark:border-white/5 ${getProductRowClassName(
              product,
            )}`}
          >
            <div className="col-span-6 flex items-center gap-2 min-w-0">
              <Image
                width={36}
                height={36}
                src={product.imageUrl}
                alt={product.name}
                className="rounded-md object-cover"
                rootClassName="shrink-0"
                fallback={ImagesEnum.FilesNames.DefaultProductImage}
              />

              <div className="flex flex-col min-w-0 text-start">
                <span className="font-medium break-words">{product.name}</span>

                {product.barcode && (
                  <span className={`text-xs ${mutedClassName}`}>
                    {t("products.barcode")}: {product.barcode}
                  </span>
                )}

                {product.sku && (
                  <span className={`text-xs ${mutedClassName}`}>
                    {t("products.sku")}: {product.sku}
                  </span>
                )}
              </div>
            </div>

            <span className="col-span-2 text-right tabular-nums">
              {product.quantity}
            </span>

            <span className="col-span-2 text-right tabular-nums">
              {formatToMoneyDecimal(product.price)}
            </span>

            <span className="col-span-2 text-right tabular-nums font-medium">
              {formatToMoneyDecimal(product.quantity * product.price)}
            </span>
          </div>
        ))}
      </div>
    ));
  };

  return (
    <div className="w-full">
      {actions}

      <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
        <div className="flex items-center gap-3 min-w-0">
          <ImageOrDefault
            width={56}
            src={customer.avatar}
            className="rounded-full"
          />

          <div className="flex flex-col min-w-0">
            <span className="text-base font-semibold break-words">
              {customer.name}
            </span>

            {contact && (
              <span className={`text-sm break-all ${mutedClassName}`}>
                {contact}
              </span>
            )}

            {personal && (
              <span className={`text-xs ${mutedClassName}`}>{personal}</span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          {data.number ? (
            <div className="flex items-baseline gap-2">
              <span className={`text-xs ${mutedClassName}`}>
                {label("sales.saleNumber")}
              </span>
              <span className="text-xl font-bold tabular-nums leading-tight">
                #{data.number}
              </span>
            </div>
          ) : null}

          <div className="flex items-center gap-2">
            <span className={`text-xs ${mutedClassName}`}>
              {label("sales.saleStatus")}
            </span>
            <Tag color={SalesEnum.StatusColors[data.status]} className="m-0">
              {t(SalesEnum.StatusLabels[data.status])}
            </Tag>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs ${mutedClassName}`}>
              {label("sales.paymentStatus")}
            </span>
            <Tag
              color={SalesEnum.PaymentStatusColors[data.paymentStatus]}
              className="m-0"
            >
              {t(SalesEnum.PaymentStatusLabels[data.paymentStatus])}
            </Tag>
          </div>
        </div>
      </div>

      <div className={`${panelClassName} grid grid-cols-2 gap-3 p-3 mt-4`}>
        <InfoItem label={label("sales.deliveryType")}>
          {data.deliveryType}
        </InfoItem>

        <InfoItem label={label("sales.deliveryAt")}>{data.deliveryAt}</InfoItem>

        <InfoItem label={label("sales.createdDate")}>
          {data.createdDate}
        </InfoItem>

        <InfoItem label={label("sales.saleNumberManual")}>
          {data.numberManual}
        </InfoItem>

        <InfoItem
          label={label("address.shippingAddress")}
          className="col-span-2"
        >
          {(data.shippingAddress || addressAction) && (
            <>
              <span className="mr-1">{data.shippingAddress}</span>
              {addressAction}
            </>
          )}
        </InfoItem>

        <TrackingNumberLine
          value={data.trackingNumber}
          className="col-span-2 text-sm"
        />
      </div>

      <SectionTitle>{label("sales.storeProducts")}</SectionTitle>

      {renderStores()}

      <div className="flex justify-end">
        <div className="w-full sm:w-80">
          <AmountRow label={label("common.quantity")} value={totals.quantity} />
          <AmountRow
            label={label("common.subtotal")}
            value={formatToMoneyDecimal(totals.subtotal)}
          />
          <AmountRow
            label={label("common.discount")}
            value={formatToMoneyDecimal(totals.discount)}
          />
          <AmountRow
            label={label("sales.subtotalAfterDiscount")}
            value={formatToMoneyDecimal(totals.totalAfterDiscount)}
          />
          <AmountRow
            label={label("common.shipping")}
            value={formatToMoneyDecimal(totals.shipping)}
          />
          <AmountRow
            label={label("common.tax")}
            value={formatToMoneyDecimal(totals.tax)}
          />
          {totals.additionalCharges > 0 && (
            <AmountRow
              label={label("sales.additionalCharges")}
              value={formatToMoneyDecimal(totals.additionalCharges)}
            />
          )}

          <div className="border-t border-slate-200 dark:border-white/10 mt-1 pt-1">
            <AmountRow
              strong
              label={label("common.total")}
              value={formatToMoneyDecimal(totals.total)}
            />
          </div>
        </div>
      </div>

      <SectionTitle>{label("sales.payment")}</SectionTitle>

      <div className={`${panelClassName} px-3 py-2`}>
        {data.payments.map(
          (payment: ISaleSummaryViewPayment, index: number) => (
            <AmountRow
              key={`${payment.type}-${index}`}
              label={
                <Tag
                  color={SalesEnum.PaymentTypeColors[payment.type]}
                  className="m-0"
                >
                  {t(SalesEnum.PaymentTypeLabels[payment.type])}
                </Tag>
              }
              value={formatToMoneyDecimal(payment.amount)}
            />
          ),
        )}

        <div
          className={
            data.payments.length
              ? "border-t border-slate-200 dark:border-white/10 mt-1 pt-1"
              : ""
          }
        >
          <AmountRow
            label={label("sales.totalPayment")}
            value={formatToMoneyDecimal(data.totalPayment)}
          />
          <AmountRow
            strong
            label={label("sales.totalAfterPayment")}
            value={formatToMoneyDecimal(data.totalAfterPayment)}
          />
        </div>
      </div>

      {showNote && (
        <>
          <SectionTitle>{label("common.note")}</SectionTitle>
          <p className="text-sm whitespace-pre-wrap break-words m-0">
            {note || "—"}
          </p>
        </>
      )}

      <SectionTitle>{label("sales.noteToCustomer")}</SectionTitle>
      <p className="text-sm whitespace-pre-wrap break-words m-0">
        {data.noteToCustomer || "—"}
      </p>

      {tags && (
        <>
          <SectionTitle>{label("sales.tags")}</SectionTitle>
          <div>{tags}</div>
        </>
      )}

      {categories && (
        <>
          <SectionTitle>{label("sales.categories")}</SectionTitle>
          <div>{categories}</div>
        </>
      )}
    </div>
  );
};
