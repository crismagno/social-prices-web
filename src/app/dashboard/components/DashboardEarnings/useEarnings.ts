import { useEffect, useState } from "react";

import dayjs from "dayjs";

import handleClientError from "../../../../components/common/HandleClientError/HandleClientError";
import { serviceMethodsInstance } from "../../../../services/social-prices-api/service-methods";
import SalesEnum from "../../../../shared/business/sales/sales.enum";
import ChartsEnum from "../../../../shared/utils/charts/charts-enum";
import {
  EARNINGS_GRANULARITY,
  getEarningsRange,
  IEarnings,
  mergeEarnings,
} from "./earnings";

const EMPTY_EARNINGS: IEarnings = mergeEarnings(
  ChartsEnum.PeriodType.DAY,
  [],
  null,
  null,
);

/**
 * The sales and the income and expenses around a date, grouped by the view:
 * the hours of its day, the days of its month, the months of its year, or the
 * last years. `anchor` is that date, as a timestamp.
 */
export const useEarnings = (
  periodType: ChartsEnum.PeriodType,
  anchor: number,
): { isLoading: boolean; earnings: IEarnings } => {
  const [earnings, setEarnings] = useState<IEarnings>(EMPTY_EARNINGS);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isCurrent: boolean = true;

    const { startDate, endDate, buckets } = getEarningsRange(
      periodType,
      dayjs(anchor),
    );

    const rangeDate = { startDate, endDate };

    setIsLoading(true);

    Promise.all([
      serviceMethodsInstance.salesServiceMethods.getSalesAnalytics({
        periodType,
        rangeDate,
        status: SalesEnum.StatusToFilterCharts,
      }),
      serviceMethodsInstance.transactionsServiceMethods.summary({
        filters: { rangeDate },
        granularity: EARNINGS_GRANULARITY[periodType],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    ])
      .then(
        ([salesAnalytics, summary]) =>
          isCurrent &&
          setEarnings(
            mergeEarnings(periodType, buckets, salesAnalytics, summary),
          ),
      )
      .catch((error: any) => isCurrent && handleClientError(error))
      .finally(() => isCurrent && setIsLoading(false));

    return () => {
      isCurrent = false;
    };
  }, [periodType, anchor]);

  return { isLoading, earnings };
};
