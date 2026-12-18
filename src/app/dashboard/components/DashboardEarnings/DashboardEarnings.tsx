"use client";

import React, { ReactNode, useState } from "react";

import { Card, Col, DatePicker, Empty, Row, Segmented } from "antd";
import dayjs, { Dayjs } from "dayjs";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartTooltip } from "../../../../components/common/charts/ChartTooltip";
import { useChartTheme } from "../../../../components/common/charts/useChartTheme";
import Loading from "../../../../components/common/Loading/Loading";
import useAuthData from "../../../../data/context/auth/useAuthData";
import useLanguageData from "../../../../data/context/language/useLanguageData";
import EmployeesEnum from "../../../../shared/business/employees/employees.enum";
import ChartsEnum from "../../../../shared/utils/charts/charts-enum";
import { formatCompactMoney } from "../../../../shared/utils/charts/charts-format";
import { getLocale } from "../../../../shared/utils/locales/locales";
import { formatToMoneyDecimal } from "../../../../shared/utils/strings/string";
import { IEarningsBucket } from "./earnings";
import { useEarnings } from "./useEarnings";

const CHART_HEIGHT: number = 340;

const CHART_MARGIN = { top: 8, right: 8, left: 0, bottom: 0 };

// Sales, income and expense share one stack: what came in grows up from zero
// and what went out grows down.
const STACK_ID: string = "earnings";

// What the date picker of each view chooses: the day whose hours are shown,
// the month whose days are shown, the year whose months are shown, or the
// last year of those shown.
const VIEW_PICKER: Record<
  ChartsEnum.PeriodType,
  { picker: "date" | "month" | "year"; format: string }
> = {
  [ChartsEnum.PeriodType.HOUR]: { picker: "date", format: "DD/MM/YYYY" },
  [ChartsEnum.PeriodType.DAY]: { picker: "month", format: "MM/YYYY" },
  [ChartsEnum.PeriodType.MONTH]: { picker: "year", format: "YYYY" },
  [ChartsEnum.PeriodType.YEAR]: { picker: "year", format: "YYYY" },
};

const VIEW_LABELS: Record<ChartsEnum.PeriodType, string> = {
  [ChartsEnum.PeriodType.HOUR]: "dashboard.earnings.viewDay",
  [ChartsEnum.PeriodType.DAY]: "dashboard.earnings.viewMonth",
  [ChartsEnum.PeriodType.MONTH]: "dashboard.earnings.viewYear",
  [ChartsEnum.PeriodType.YEAR]: "dashboard.earnings.viewYears",
};

const VIEWS: ChartsEnum.PeriodType[] = [
  ChartsEnum.PeriodType.HOUR,
  ChartsEnum.PeriodType.DAY,
  ChartsEnum.PeriodType.MONTH,
  ChartsEnum.PeriodType.YEAR,
];

interface ITotalTile {
  key: string;
  label: string;
  value: number;
  color: string;
  hint?: string;
}

const DashboardEarningsCard: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const { t, language } = useLanguageData();

  const chartTheme = useChartTheme();

  const locale: string = getLocale(language);

  const [periodType, setPeriodType] = useState<ChartsEnum.PeriodType>(
    ChartsEnum.PeriodType.DAY,
  );

  // The date the view is built around; each view reads what it needs of it.
  const [anchor, setAnchor] = useState<Dayjs>(() => dayjs().startOf("day"));

  const { isLoading, earnings } = useEarnings(periodType, anchor.valueOf());

  const { buckets, totals } = earnings;

  const { picker, format } = VIEW_PICKER[periodType];

  const colors = {
    sales: chartTheme.amount,
    income: chartTheme.series[2],
    expense: chartTheme.series[1],
    net: chartTheme.series[3],
  };

  const hasData: boolean =
    totals.sales !== 0 || totals.income !== 0 || totals.expense !== 0;

  const tiles: ITotalTile[] = [
    {
      key: "sales",
      label: t("dashboard.earnings.sales"),
      value: totals.sales,
      color: colors.sales,
    },
    {
      key: "income",
      label: t("dashboard.earnings.income"),
      value: totals.income,
      color: colors.income,
    },
    {
      key: "expense",
      label: t("dashboard.earnings.expense"),
      value: totals.expense,
      color: colors.expense,
    },
    {
      key: "net",
      label: t("dashboard.earnings.net"),
      value: totals.net,
      color: colors.net,
      hint: t("dashboard.earnings.netHint"),
    },
  ];

  const tickStyle = { fontSize: 11, fill: chartTheme.tick };

  const axisLine = { stroke: chartTheme.axis };

  const formatTick = (bucket: number): string => {
    switch (periodType) {
      case ChartsEnum.PeriodType.HOUR:
        return `${bucket}h`;

      case ChartsEnum.PeriodType.MONTH:
        return new Date(anchor.year(), bucket - 1, 1).toLocaleDateString(
          locale,
          { month: "short" },
        );

      default:
        return String(bucket);
    }
  };

  const formatBucket = (bucket: number): string => {
    switch (periodType) {
      case ChartsEnum.PeriodType.HOUR:
        return `${anchor.toDate().toLocaleDateString(locale)} · ${bucket}h`;

      case ChartsEnum.PeriodType.DAY:
        return anchor.date(bucket).toDate().toLocaleDateString(locale, {
          weekday: "short",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });

      case ChartsEnum.PeriodType.MONTH:
        return new Date(anchor.year(), bucket - 1, 1).toLocaleDateString(
          locale,
          { month: "long", year: "numeric" },
        );

      default:
        return String(bucket);
    }
  };

  const renderTooltip = (props: any): ReactNode => {
    if (!props?.active || !props?.payload?.length) {
      return null;
    }

    const item: IEarningsBucket = props.payload[0].payload;

    return (
      <ChartTooltip
        title={formatBucket(item.bucket)}
        rows={[
          {
            label: t("dashboard.earnings.sales"),
            value: formatToMoneyDecimal(item.sales),
            color: colors.sales,
          },
          {
            label: t("dashboard.earnings.income"),
            value: formatToMoneyDecimal(item.income),
            color: colors.income,
          },
          {
            label: t("dashboard.earnings.expense"),
            value: formatToMoneyDecimal(item.expense),
            color: colors.expense,
          },
          {
            label: t("dashboard.earnings.net"),
            value: formatToMoneyDecimal(item.net),
            color: colors.net,
          },
        ]}
      />
    );
  };

  return (
    <Card
      className={`my-2 ${className}`}
      title={t("dashboard.earnings.title")}
      extra={
        <div className="flex flex-wrap items-center justify-end gap-2 py-2">
          <Segmented<ChartsEnum.PeriodType>
            value={periodType}
            onChange={setPeriodType}
            options={VIEWS.map((view: ChartsEnum.PeriodType) => ({
              label: t(VIEW_LABELS[view]),
              value: view,
            }))}
          />

          <DatePicker
            picker={picker}
            allowClear={false}
            format={format}
            value={anchor}
            disabledDate={(date: Dayjs) => date.isAfter(dayjs(), picker)}
            onChange={(value: Dayjs | null) =>
              setAnchor((value ?? dayjs()).startOf("day"))
            }
          />
        </div>
      }
    >
      <Row gutter={[12, 12]}>
        {tiles.map((tile: ITotalTile) => (
          <Col key={tile.key} xs={12} lg={6}>
            <div
              className="h-full rounded-xl border p-4
                border-gray-200 dark:border-ink-800"
            >
              <div
                className="flex items-center gap-1.5 text-sm truncate
                  text-gray-500 dark:text-ink-400"
              >
                <span
                  className="inline-block w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: tile.color }}
                />
                {tile.label}
              </div>

              <div
                className={`mt-1 text-2xl font-semibold leading-tight
                  tabular-nums ${
                    tile.key === "net" && tile.value < 0
                      ? "text-red-600 dark:text-red-400"
                      : "text-slate-800 dark:text-white"
                  }`}
              >
                {isLoading ? "—" : formatToMoneyDecimal(tile.value)}
              </div>

              {tile.hint && (
                <div className="mt-0.5 text-xs text-gray-400">{tile.hint}</div>
              )}
            </div>
          </Col>
        ))}
      </Row>

      <div className="mt-4" style={{ height: CHART_HEIGHT }}>
        {isLoading && <Loading />}

        {!isLoading && !hasData && (
          <div className="flex h-full items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={t("dashboard.earnings.noData")}
            />
          </div>
        )}

        {!isLoading && hasData && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={buckets}
              margin={CHART_MARGIN}
              stackOffset="sign"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={chartTheme.grid}
                vertical={false}
              />

              <XAxis
                dataKey="bucket"
                tick={{ fontSize: 10, fill: chartTheme.tick }}
                tickFormatter={formatTick}
                tickLine={axisLine}
                axisLine={axisLine}
                interval={0}
              />

              <YAxis
                width={70}
                tick={tickStyle}
                tickLine={axisLine}
                axisLine={axisLine}
                tickFormatter={(value: number) =>
                  formatCompactMoney(value, locale)
                }
              />

              <ReferenceLine y={0} stroke={chartTheme.axis} />

              <Tooltip
                content={renderTooltip}
                cursor={{ fill: chartTheme.cursor }}
              />

              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12 }}
                formatter={(value: string) => (
                  <span style={{ color: chartTheme.tick }}>{value}</span>
                )}
              />

              <Bar
                dataKey="sales"
                name={t("dashboard.earnings.sales")}
                stackId={STACK_ID}
                fill={colors.sales}
                maxBarSize={24}
              />

              <Bar
                dataKey="income"
                name={t("dashboard.earnings.income")}
                stackId={STACK_ID}
                fill={colors.income}
                maxBarSize={24}
              />

              <Bar
                dataKey="expenseBar"
                name={t("dashboard.earnings.expense")}
                stackId={STACK_ID}
                fill={colors.expense}
                maxBarSize={24}
              />

              <Line
                type="monotone"
                dataKey="net"
                name={t("dashboard.earnings.net")}
                stroke={colors.net}
                strokeWidth={2}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: colors.net,
                  stroke: chartTheme.surface,
                  strokeWidth: 2,
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="m-0 mt-3 text-xs italic text-gray-400">
        {t("dashboard.earnings.hint")}
      </p>
    </Card>
  );
};

/**
 * Sales, income and expenses of a day, month or year in one chart. Finances are not for
 * the lowest employee level (the API refuses it too), so nothing is asked.
 */
export const DashboardEarnings: React.FC<{ className?: string }> = (props) => {
  const { employee } = useAuthData();

  if (employee?.level === EmployeesEnum.Level.EMPLOYEE) {
    return null;
  }

  return <DashboardEarningsCard {...props} />;
};
