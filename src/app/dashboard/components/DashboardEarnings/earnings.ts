import { Dayjs } from "dayjs";

import { IGetSalesAnalyticsResponse } from "../../../../shared/business/sales/sales.type";
import {
  ITransactionSummary,
  TTransactionGranularity,
} from "../../../../shared/business/transactions/transactions.types";
import ChartsEnum from "../../../../shared/utils/charts/charts-enum";
import { IChartDataPeriodTypeItem } from "../../../../shared/utils/charts/charts-types";

export interface IEarningsBucket {
  /** The hour, the day of the month, the month (1 to 12) or the year. */
  bucket: number;
  sales: number;
  income: number;
  expense: number;
  /** The expense below zero, so its bar grows downwards. */
  expenseBar: number;
  /** Sales plus income, minus expense. */
  net: number;
}

export interface IEarnings {
  buckets: IEarningsBucket[];
  totals: { sales: number; income: number; expense: number; net: number };
}

export interface IEarningsRange {
  startDate: Date;
  endDate: Date;
  /** Every bucket of the range, in order, even those with nothing in them. */
  buckets: number[];
}

/** How many years the view by year goes back, the chosen one included. */
export const EARNINGS_YEARS_SHOWN: number = 6;

export const EARNINGS_GRANULARITY: Record<
  ChartsEnum.PeriodType,
  TTransactionGranularity
> = {
  [ChartsEnum.PeriodType.HOUR]: "hour",
  [ChartsEnum.PeriodType.DAY]: "day",
  [ChartsEnum.PeriodType.MONTH]: "month",
  [ChartsEnum.PeriodType.YEAR]: "year",
};

// Where the bucket sits in the period the summary names:
// "YYYY-MM-DDTHH", "YYYY-MM-DD", "YYYY-MM" or "YYYY".
const PERIOD_SLICE: Record<ChartsEnum.PeriodType, [number, number]> = {
  [ChartsEnum.PeriodType.HOUR]: [11, 13],
  [ChartsEnum.PeriodType.DAY]: [8, 10],
  [ChartsEnum.PeriodType.MONTH]: [5, 7],
  [ChartsEnum.PeriodType.YEAR]: [0, 4],
};

const round2 = (value: number): number => Math.round(value * 100) / 100;

const sequence = (first: number, last: number): number[] =>
  Array.from({ length: last - first + 1 }, (_, index: number) => first + index);

/**
 * What a view covers around the chosen date: the hours of its day, the days
 * of its month, the months of its year, or the last years up to its year.
 */
export const getEarningsRange = (
  periodType: ChartsEnum.PeriodType,
  anchor: Dayjs,
): IEarningsRange => {
  switch (periodType) {
    case ChartsEnum.PeriodType.HOUR:
      return {
        startDate: anchor.startOf("day").toDate(),
        endDate: anchor.endOf("day").toDate(),
        buckets: sequence(0, 23),
      };

    case ChartsEnum.PeriodType.MONTH:
      return {
        startDate: anchor.startOf("year").toDate(),
        endDate: anchor.endOf("year").toDate(),
        buckets: sequence(1, 12),
      };

    case ChartsEnum.PeriodType.YEAR:
      return {
        startDate: anchor
          .subtract(EARNINGS_YEARS_SHOWN - 1, "year")
          .startOf("year")
          .toDate(),
        endDate: anchor.endOf("year").toDate(),
        buckets: sequence(
          anchor.year() - EARNINGS_YEARS_SHOWN + 1,
          anchor.year(),
        ),
      };

    case ChartsEnum.PeriodType.DAY:
    default:
      return {
        startDate: anchor.startOf("month").toDate(),
        endDate: anchor.endOf("month").toDate(),
        buckets: sequence(1, anchor.daysInMonth()),
      };
  }
};

/**
 * One row per bucket, with the sales and the income and expenses of it side
 * by side. Sales are not transactions, so nothing counts twice.
 */
export const mergeEarnings = (
  periodType: ChartsEnum.PeriodType,
  bucketNumbers: number[],
  salesAnalytics: IGetSalesAnalyticsResponse | null,
  summary: ITransactionSummary | null,
): IEarnings => {
  const salesByBucket: Map<number, number> = new Map(
    (salesAnalytics?.chartDataPeriodType ?? []).map(
      (item: IChartDataPeriodTypeItem) => [Number(item.name), item.total ?? 0],
    ),
  );

  const [sliceStart, sliceEnd] = PERIOD_SLICE[periodType];

  const transactionsByBucket: Map<number, { income: number; expense: number }> =
    new Map(
      (summary?.byPeriod ?? []).map((item) => [
        Number(item.period.slice(sliceStart, sliceEnd)),
        { income: item.income, expense: item.expense },
      ]),
    );

  const totals = { sales: 0, income: 0, expense: 0, net: 0 };

  const buckets: IEarningsBucket[] = bucketNumbers.map((bucket: number) => {
    const sales: number = round2(salesByBucket.get(bucket) ?? 0);

    const income: number = round2(
      transactionsByBucket.get(bucket)?.income ?? 0,
    );

    const expense: number = round2(
      transactionsByBucket.get(bucket)?.expense ?? 0,
    );

    totals.sales = round2(totals.sales + sales);
    totals.income = round2(totals.income + income);
    totals.expense = round2(totals.expense + expense);

    return {
      bucket,
      sales,
      income,
      expense,
      expenseBar: -expense,
      net: round2(sales + income - expense),
    };
  });

  totals.net = round2(totals.sales + totals.income - totals.expense);

  return { buckets, totals };
};
