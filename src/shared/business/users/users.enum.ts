namespace UsersEnum {
  export enum Provider {
    GOOGLE = "GOOGLE",
    SOCIAL_PRICES = "SOCIAL_PRICES",
    OTHER = "OTHER",
  }

  export const ProviderLabels = {
    [Provider.GOOGLE]: "common.google",
    [Provider.SOCIAL_PRICES]: "common.socialPrices",
    [Provider.OTHER]: "common.other",
  };

  export const ProviderColors = {
    [Provider.GOOGLE]: "orange",
    [Provider.SOCIAL_PRICES]: "blue",
    [Provider.OTHER]: "gray",
  };

  export enum Status {
    PENDING = "PENDING",
    ACTIVE = "ACTIVE",
    STOPPED = "STOPPED",
    INACTIVE = "INACTIVE",
  }

  export const StatusLabels = {
    [Status.PENDING]: "common.pending",
    [Status.ACTIVE]: "common.active",
    [Status.STOPPED]: "common.stopped",
    [Status.INACTIVE]: "common.inactive",
  };

  export const StatusColors = {
    [Status.PENDING]: "warning",
    [Status.ACTIVE]: "success",
    [Status.STOPPED]: "red",
    [Status.INACTIVE]: "gray",
  };

  export enum Type {
    COMPANY = "COMPANY",
    // Someone who buys from stores: sees only the sales made for them.
    CUSTOMER = "CUSTOMER",
  }

  export const TypeLabels = {
    [Type.COMPANY]: "users.typeCompany",
    [Type.CUSTOMER]: "users.typeCustomer",
  };

  // The date range the sales chart opens with.
  export enum SalesChartDateRange {
    LAST_7_DAYS = "LAST_7_DAYS",
    LAST_30_DAYS = "LAST_30_DAYS",
    LAST_3_MONTHS = "LAST_3_MONTHS",
    LAST_6_MONTHS = "LAST_6_MONTHS",
    LAST_12_MONTHS = "LAST_12_MONTHS",
    THIS_MONTH = "THIS_MONTH",
    THIS_YEAR = "THIS_YEAR",
  }

  export const SalesChartDateRangeLabels = {
    [SalesChartDateRange.LAST_7_DAYS]: "settings.last7Days",
    [SalesChartDateRange.LAST_30_DAYS]: "settings.last30Days",
    [SalesChartDateRange.LAST_3_MONTHS]: "settings.last3Months",
    [SalesChartDateRange.LAST_6_MONTHS]: "settings.last6Months",
    [SalesChartDateRange.LAST_12_MONTHS]: "settings.last12Months",
    [SalesChartDateRange.THIS_MONTH]: "settings.thisMonth",
    [SalesChartDateRange.THIS_YEAR]: "settings.thisYear",
  };

  // Used while the account has not chosen one.
  export const DEFAULT_SALES_CHART_DATE_RANGE: SalesChartDateRange =
    SalesChartDateRange.LAST_6_MONTHS;
}

export default UsersEnum;
