import React, { useMemo, useState } from "react";

import { Skeleton } from "antd";
import moment from "moment";
import Link from "next/link";

import {
  ArrowRightOutlined,
  LeftOutlined,
  RightOutlined,
  SyncOutlined,
} from "@ant-design/icons";

import useLanguageData from "../../../../data/context/language/useLanguageData";
import { ISale } from "../../../../shared/business/sales/sale.interface";
import SalesEnum from "../../../../shared/business/sales/sales.enum";
import Urls from "../../../../shared/common/routes-app/routes-app";
import DatesEnum from "../../../../shared/utils/dates/dates.enum";
import { formatToMoneyDecimal } from "../../../../shared/utils/strings/string";
import { ITableStateRequest } from "../../../../shared/utils/table/table-state.interface";
import { useFindSalesByUserTableState } from "../../useFindSalesByUserTableState";

const PAGE_SIZE: number = 6;

// A sale is in progress while it has not reached a final status.
const IN_PROGRESS_STATUSES: SalesEnum.Status[] = [
  SalesEnum.Status.STARTED,
  SalesEnum.Status.PENDING,
  SalesEnum.Status.PROCESSING,
  SalesEnum.Status.DELIVERY,
];

// Same tinted pills the dashboard tiles use, one tone per status.
const STATUS_PILL_CLASS_NAMES: Partial<Record<SalesEnum.Status, string>> = {
  [SalesEnum.Status.STARTED]:
    "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  [SalesEnum.Status.PENDING]:
    "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  [SalesEnum.Status.PROCESSING]:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  [SalesEnum.Status.DELIVERY]:
    "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};

const DEFAULT_STATUS_PILL_CLASS_NAME: string =
  "bg-gray-100 text-gray-500 dark:bg-ink-700 dark:text-ink-400";

const getInitial = (name?: string | null): string =>
  name?.trim().charAt(0).toUpperCase() || "#";

interface Props {
  className?: string;
  storeId?: string;
  customerId?: string;
  productId?: string;
  productItemId?: string;
  employeeId?: string;
}

export const SalesInProgressList: React.FC<Props> = ({
  className = "",
  storeId,
  customerId,
  productId,
  productItemId,
  employeeId,
}) => {
  const { t } = useLanguageData();

  const [page, setPage] = useState<number>(1);

  const tableState: ITableStateRequest<ISale> = useMemo(
    () => ({
      pagination: { current: page, pageSize: PAGE_SIZE },
      sort: { field: "createdAt", order: "descend" },
      filters: {
        status: IN_PROGRESS_STATUSES,
        isActive: [true],
        stores: storeId ? [storeId] : [],
        customerIds: customerId ? [customerId] : [],
        productIds: productId ? [productId] : [],
        productItemIds: productItemId ? [productItemId] : [],
        employeeIds: employeeId ? [employeeId] : [],
      },
    }),
    [page, storeId, customerId, productId, productItemId, employeeId]
  );

  const { sales, total, isLoading } = useFindSalesByUserTableState(tableState);

  const hasPrevious: boolean = page > 1;

  const hasNext: boolean = page * PAGE_SIZE < total;

  const firstItem: number = total ? (page - 1) * PAGE_SIZE + 1 : 0;

  const lastItem: number = Math.min(page * PAGE_SIZE, total);

  const pageButtonClassName: string = `flex items-center justify-center
    w-8 h-8 rounded-full border transition-colors text-xs
    border-gray-200 dark:border-ink-700 text-gray-500 dark:text-ink-300
    enabled:hover:bg-blue-500 enabled:hover:border-blue-500
    enabled:hover:text-white
    disabled:opacity-40 disabled:cursor-not-allowed`;

  return (
    <div
      className={`flex flex-col h-full rounded-xl border p-4
        border-gray-200 dark:border-ink-800 ${className}`}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex items-center justify-center shrink-0
            w-9 h-9 rounded-lg text-lg
            bg-orange-100 text-orange-600
            dark:bg-orange-500/15 dark:text-orange-300"
        >
          <SyncOutlined />
        </span>

        <span className="flex-1 text-sm truncate text-gray-500 dark:text-ink-400">
          {t("sales.salesInProgress")}
        </span>

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium tabular-nums ${
            total > 0
              ? "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300"
              : DEFAULT_STATUS_PILL_CLASS_NAME
          }`}
        >
          {total}
        </span>
      </div>

      <div className="flex-1 mt-3">
        {isLoading && !sales.length ? (
          <Skeleton active paragraph={{ rows: 6 }} title={false} />
        ) : sales.length ? (
          <ul
            className={`m-0 p-0 list-none flex flex-col gap-2 transition-opacity ${
              isLoading ? "opacity-50" : ""
            }`}
          >
            {sales.map((sale: ISale) => (
              <li key={sale._id}>
                <Link
                  href={Urls.SALE.replace(":saleId", sale._id)}
                  className="group flex items-center gap-3 rounded-lg p-2
                    bg-gray-50 dark:bg-ink-700/40 transition-colors
                    hover:bg-blue-50 dark:hover:bg-ink-700"
                >
                  <span
                    className="flex items-center justify-center shrink-0
                      w-9 h-9 rounded-lg text-sm font-semibold
                      bg-white text-slate-600 border border-gray-200
                      dark:bg-ink-800 dark:text-ink-300 dark:border-ink-700"
                  >
                    {getInitial(sale.buyer?.name)}
                  </span>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <span
                      className="text-sm truncate text-slate-800
                        group-hover:text-blue-500 dark:text-white"
                    >
                      {sale.buyer?.name || `#${sale.number}`}
                    </span>

                    <span className="text-xs truncate tabular-nums text-gray-500 dark:text-ink-400">
                      <span className="font-bold text-slate-800 dark:text-white">
                        #{sale.number}
                      </span>{" "}
                      ·{" "}
                      {moment(sale.createdAt).format(
                        DatesEnum.Format.DDMMYYYYhhmmss
                      )}
                    </span>
                  </div>

                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span
                      className="text-sm font-semibold tabular-nums
                        text-slate-800 dark:text-white"
                    >
                      {formatToMoneyDecimal(sale.totals?.totalFinalAmount ?? 0)}
                    </span>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        STATUS_PILL_CLASS_NAMES[sale.status] ??
                        DEFAULT_STATUS_PILL_CLASS_NAME
                      }`}
                    >
                      {t(SalesEnum.StatusLabels[sale.status])}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <span className="flex items-center h-[52px] text-xs text-gray-400">
            {t("sales.noSalesInProgress")}
          </span>
        )}
      </div>

      <div
        className="mt-3 pt-3 flex items-center justify-between gap-2
          border-t border-gray-100 dark:border-ink-800"
      >
        <Link
          href={Urls.SALES}
          className="flex items-center gap-1 text-xs
            text-gray-400 hover:text-blue-500 transition-colors"
        >
          {t("dashboard.seeSales")}
          <ArrowRightOutlined className="text-[10px]" />
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-xs tabular-nums text-gray-400">
            {firstItem}–{lastItem} / {total}
          </span>

          <button
            type="button"
            className={pageButtonClassName}
            aria-label={t("common.previous")}
            disabled={!hasPrevious || isLoading}
            onClick={() => setPage(page - 1)}
          >
            <LeftOutlined />
          </button>

          <button
            type="button"
            className={pageButtonClassName}
            aria-label={t("common.next")}
            disabled={!hasNext || isLoading}
            onClick={() => setPage(page + 1)}
          >
            <RightOutlined />
          </button>
        </div>
      </div>
    </div>
  );
};
