"use client";
import { ReactNode } from "react";

import { Alert, Modal, Tag } from "antd";

import useLanguageData from "../../../../data/context/language/useLanguageData";
import { ISale } from "../../../../shared/business/sales/sale.interface";
import SalesEnum from "../../../../shared/business/sales/sales.enum";
import {
  getTotalAfterPayment,
  getTotalPayment,
} from "../../../../shared/business/sales/sales.utils";
import { formatToMoneyDecimal } from "../../../../shared/utils/strings/string";

interface Props {
  title: string;
  // The sales picked on the table and the tag of the status they are moved to.
  sales: ISale[];
  newStatusTag: ReactNode;
  isSubmitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

interface ISalePendency {
  sale: ISale;
  // What is left to pay (negative when it was paid over the total).
  totalAfterPayment: number;
}

const PAYMENT_STATUSES_NOT_SETTLED: SalesEnum.PaymentStatus[] = [
  SalesEnum.PaymentStatus.PENDING,
  SalesEnum.PaymentStatus.PARTIALLY,
];

// A sale has a pendency while its payments do not close with its total, or
// its payment is still marked as pending.
const getSalePendency = (sale: ISale): ISalePendency | null => {
  const totalAfterPayment: number = getTotalAfterPayment(
    sale,
    getTotalPayment(sale),
  );

  const hasPendency: boolean =
    Math.abs(totalAfterPayment) >= 0.01 ||
    PAYMENT_STATUSES_NOT_SETTLED.includes(sale.paymentStatus);

  return hasPendency ? { sale, totalAfterPayment } : null;
};

/**
 * Confirms moving several sales to one status, listing first the ones that
 * still have something pending so the user decides knowing it.
 */
export const UpdateSalesStatusModal: React.FC<Props> = ({
  title,
  sales,
  newStatusTag,
  isSubmitting,
  onConfirm,
  onCancel,
}) => {
  const { t } = useLanguageData();

  const pendencies: ISalePendency[] = sales
    .map(getSalePendency)
    .filter((pendency): pendency is ISalePendency => !!pendency);

  return (
    <Modal
      open
      title={title}
      okText={t("common.confirm")}
      cancelText={t("common.cancel")}
      confirmLoading={isSubmitting}
      onOk={onConfirm}
      onCancel={onCancel}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>
            <b className="tabular-nums">{sales.length}</b>{" "}
            {t("sales.selectedSales")}
          </span>

          <span aria-hidden="true">→</span>

          {newStatusTag}
        </div>

        {pendencies.length ? (
          <>
            <Alert
              type="warning"
              showIcon
              message={`${pendencies.length} ${t("sales.salesWithPendencies")}`}
              description={t("sales.salesWithPendenciesHint")}
            />

            <ul className="m-0 p-0 list-none flex flex-col gap-2 max-h-72 overflow-y-auto">
              {pendencies.map(({ sale, totalAfterPayment }: ISalePendency) => (
                <li
                  key={sale._id}
                  className="flex items-center gap-3 rounded-lg p-2
                    bg-gray-50 dark:bg-ink-700/40"
                >
                  <div className="flex-1 min-w-0 flex flex-col">
                    <span className="text-sm truncate text-slate-800 dark:text-white">
                      <b>#{sale.number}</b>
                      {sale.buyer?.name ? ` · ${sale.buyer.name}` : ""}
                    </span>

                    <span className="text-xs truncate text-gray-500 dark:text-ink-400">
                      {t("common.total")}:{" "}
                      {formatToMoneyDecimal(sale.totals.totalFinalAmount ?? 0)}
                      {Math.abs(totalAfterPayment) >= 0.01 &&
                        ` · ${t("sales.pendingAmount")}: ${formatToMoneyDecimal(
                          totalAfterPayment,
                        )}`}
                    </span>
                  </div>

                  <Tag
                    color={SalesEnum.PaymentStatusColors[sale.paymentStatus]}
                    className="m-0 shrink-0"
                  >
                    {t(SalesEnum.PaymentStatusLabels[sale.paymentStatus])}
                  </Tag>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Alert
            type="success"
            showIcon
            message={t("sales.noSalesWithPendencies")}
          />
        )}
      </div>
    </Modal>
  );
};
