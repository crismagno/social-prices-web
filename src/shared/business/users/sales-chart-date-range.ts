import moment from "moment";

import ChartsEnum from "../../utils/charts/charts-enum";
import UsersEnum from "./users.enum";

export interface ISalesChartDateRange {
  startDate: Date;
  endDate: Date;
  // How the chart groups the range, so a short one is not a single bar.
  periodType: ChartsEnum.PeriodType;
}

/**
 * The dates of a predefined range of the sales chart, counted from now. No
 * range (the account never chose one) falls back to the system's default.
 */
export const getSalesChartDateRange = (
  dateRange?: UsersEnum.SalesChartDateRange | null,
): ISalesChartDateRange => {
  const endDate: Date = moment().toDate();

  switch (dateRange ?? UsersEnum.DEFAULT_SALES_CHART_DATE_RANGE) {
    case UsersEnum.SalesChartDateRange.LAST_7_DAYS:
      return {
        startDate: moment().subtract(7, "day").startOf("day").toDate(),
        endDate,
        periodType: ChartsEnum.PeriodType.DAY,
      };

    case UsersEnum.SalesChartDateRange.LAST_30_DAYS:
      return {
        startDate: moment().subtract(30, "day").startOf("day").toDate(),
        endDate,
        periodType: ChartsEnum.PeriodType.DAY,
      };

    case UsersEnum.SalesChartDateRange.THIS_MONTH:
      return {
        startDate: moment().startOf("month").toDate(),
        endDate,
        periodType: ChartsEnum.PeriodType.DAY,
      };

    case UsersEnum.SalesChartDateRange.LAST_3_MONTHS:
      return {
        startDate: moment().subtract(3, "month").toDate(),
        endDate,
        periodType: ChartsEnum.PeriodType.MONTH,
      };

    case UsersEnum.SalesChartDateRange.LAST_12_MONTHS:
      return {
        startDate: moment().subtract(12, "month").toDate(),
        endDate,
        periodType: ChartsEnum.PeriodType.MONTH,
      };

    case UsersEnum.SalesChartDateRange.THIS_YEAR:
      return {
        startDate: moment().startOf("year").toDate(),
        endDate,
        periodType: ChartsEnum.PeriodType.MONTH,
      };

    case UsersEnum.SalesChartDateRange.LAST_6_MONTHS:
    default:
      return {
        startDate: moment().subtract(6, "month").toDate(),
        endDate,
        periodType: ChartsEnum.PeriodType.MONTH,
      };
  }
};
