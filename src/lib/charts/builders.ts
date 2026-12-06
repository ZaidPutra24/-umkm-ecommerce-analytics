import type { EChartsOption } from "echarts";
import { CATEGORICAL_COLORS } from "@/lib/constants";
import { formatCompactCurrency, formatNumber, formatPercent } from "@/lib/format";
import {
  AXIS_STYLE,
  CHART_COLORS,
  CHART_FONT,
  GRID_STYLE,
  LEGEND_STYLE,
  TOOLTIP_STYLE,
} from "@/lib/charts/theme";

export type ValueFormatter = (value: number) => string;

interface TooltipItem {
  seriesName?: string;
  name?: string;
  value?: unknown;
  color?: string;
  marker?: string;
  percent?: number;
  data?: unknown;
  dataIndex?: number;
}

function asItems(params: unknown): TooltipItem[] {
  return (Array.isArray(params) ? params : [params]) as TooltipItem[];
}

function numericValue(value: unknown): number {
  if (typeof value === "number") return value;
  if (Array.isArray(value)) {
    const last = value[value.length - 1];
    return typeof last === "number" ? last : 0;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function axisTooltip(valueFormatter: ValueFormatter) {
  return (params: unknown): string => {
    const items = asItems(params);
    const title = items[0]?.name ?? "";
    const rows = items
      .map((item) => {
        const color = item.color ?? CHART_COLORS.blue;
        return `<div style="display:flex;align-items:center;gap:8px;margin-top:4px">
          <span style="width:8px;height:8px;border-radius:3px;background:${color};display:inline-block"></span>
          <span style="color:#64748B;flex:1">${item.seriesName ?? ""}</span>
          <strong style="color:#0F172A;margin-left:12px">${valueFormatter(numericValue(item.value))}</strong>
        </div>`;
      })
      .join("");
    return `<div style="font-family:${CHART_FONT};min-width:160px"><div style="font-weight:600;color:#0F172A">${title}</div>${rows}</div>`;
  };
}

function itemTooltip(
  valueFormatter: ValueFormatter,
  extra?: (item: TooltipItem) => string,
) {
  return (params: unknown): string => {
    const item = asItems(params)[0];
    if (!item) return "";
    const color = item.color ?? CHART_COLORS.blue;
    const extraHtml = extra ? extra(item) : "";
    return `<div style="font-family:${CHART_FONT};min-width:150px">
      <div style="display:flex;align-items:center;gap:8px;font-weight:600;color:#0F172A">
        <span style="width:8px;height:8px;border-radius:3px;background:${color};display:inline-block"></span>
        ${item.name ?? ""}
      </div>
      <div style="color:#64748B;margin-top:4px">${valueFormatter(numericValue(item.value))}</div>
      ${extraHtml}
    </div>`;
  };
}

export interface BarSeries {
  name: string;
  data: number[];
  color?: string;
  stack?: string;
}

export interface CategoryBarOptions {
  categories: string[];
  series: BarSeries[];
  horizontal?: boolean;
  stacked?: boolean;
  percentStack?: boolean;
  valueFormatter?: ValueFormatter;
  showLegend?: boolean;
  showLabels?: boolean;
  categoryLabelWidth?: number;
  rotateLabels?: number;
}

export function categoryBarOption({
  categories,
  series,
  horizontal = false,
  stacked = false,
  percentStack = false,
  valueFormatter = formatNumber,
  showLegend = series.length > 1,
  showLabels = false,
  categoryLabelWidth,
  rotateLabels = 0,
}: CategoryBarOptions): EChartsOption {
  const totals = categories.map((_, index) =>
    series.reduce((sum, item) => sum + (item.data[index] ?? 0), 0),
  );
  const normalized = percentStack
    ? series.map((item) => ({
        ...item,
        data: item.data.map((value, index) => {
          const total = totals[index] ?? 0;
          return total === 0 ? 0 : (value / total) * 100;
        }),
      }))
    : series;

  const categoryAxis = {
    type: "category" as const,
    data: categories,
    inverse: horizontal,
    ...AXIS_STYLE,
    axisLabel: {
      ...AXIS_STYLE.axisLabel,
      rotate: rotateLabels,
      ...(categoryLabelWidth ? { width: categoryLabelWidth, overflow: "truncate" as const } : {}),
    },
  };
  const valueAxis = {
    type: "value" as const,
    ...AXIS_STYLE,
    max: percentStack ? 100 : undefined,
    axisLabel: {
      ...AXIS_STYLE.axisLabel,
      formatter: percentStack
        ? (value: number) => `${value}%`
        : (value: number) => valueFormatter(value),
    },
  };

  return {
    grid: { ...GRID_STYLE, top: showLegend ? 40 : 18 },
    legend: showLegend ? { ...LEGEND_STYLE, top: 0, right: 0 } : undefined,
    tooltip: {
      trigger: "axis",
      axisPointer: { type: horizontal ? "shadow" : "line", lineStyle: { color: "#CBD5E1" } },
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const items = asItems(params);
        const title = items[0]?.name ?? "";
        const rows = items
          .map((item, index) => {
            const value = numericValue(item.value);
            const rawIndex = items.findIndex((entry) => entry === item);
            const raw = series[index]?.data[rawIndex] ?? value;
            const color = item.color ?? CHART_COLORS.blue;
            const suffix = percentStack
              ? ` <span style="color:#94A3B8">(${valueFormatter(raw)})</span>`
              : "";
            const rendered = percentStack ? formatPercent(value / 100, 1) : valueFormatter(value);
            return `<div style="display:flex;align-items:center;gap:8px;margin-top:4px">
              <span style="width:8px;height:8px;border-radius:3px;background:${color};display:inline-block"></span>
              <span style="color:#64748B;flex:1">${item.seriesName ?? ""}</span>
              <strong style="color:#0F172A;margin-left:12px">${rendered}</strong>${suffix}
            </div>`;
          })
          .join("");
        return `<div style="font-family:${CHART_FONT};min-width:170px"><div style="font-weight:600;color:#0F172A">${title}</div>${rows}</div>`;
      },
    },
    xAxis: horizontal ? valueAxis : categoryAxis,
    yAxis: horizontal ? categoryAxis : valueAxis,
    series: normalized.map((item) => ({
      type: "bar" as const,
      name: item.name,
      data: item.data,
      stack: stacked || percentStack ? "total" : undefined,
      barMaxWidth: 26,
      itemStyle: {
        color: item.color ?? CATEGORICAL_COLORS[0],
        borderRadius: stacked || percentStack ? 0 : horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0],
      },
      label: showLabels
        ? {
            show: true,
            position: horizontal ? ("right" as const) : ("top" as const),
            color: "#475569",
            fontFamily: CHART_FONT,
            fontSize: 10,
            formatter: (params: unknown) => {
              const item = asItems(params)[0];
              const value = numericValue(item?.value);
              return percentStack ? formatPercent(value / 100, 1) : valueFormatter(value);
            },
          }
        : undefined,
      emphasis: { focus: "series" as const },
    })),
  };
}

export interface LineSeries {
  name: string;
  data: number[];
  color?: string;
  area?: boolean;
  dashed?: boolean;
}

export function lineOption({
  categories,
  series,
  valueFormatter = formatNumber,
  showLegend = series.length > 1,
  smooth = true,
  rotateLabels = 0,
}: {
  categories: string[];
  series: LineSeries[];
  valueFormatter?: ValueFormatter;
  showLegend?: boolean;
  smooth?: boolean;
  rotateLabels?: number;
}): EChartsOption {
  return {
    grid: { ...GRID_STYLE, top: showLegend ? 40 : 18 },
    legend: showLegend ? { ...LEGEND_STYLE, top: 0, right: 0 } : undefined,
    tooltip: {
      trigger: "axis",
      ...TOOLTIP_STYLE,
      formatter: axisTooltip(valueFormatter),
    },
    xAxis: {
      type: "category",
      data: categories,
      boundaryGap: false,
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, rotate: rotateLabels },
    },
    yAxis: {
      type: "value",
      ...AXIS_STYLE,
      axisLabel: {
        ...AXIS_STYLE.axisLabel,
        formatter: (value: number) => valueFormatter(value),
      },
    },
    series: series.map((item, index) => ({
      type: "line" as const,
      name: item.name,
      data: item.data,
      smooth,
      showSymbol: false,
      symbol: "circle",
      symbolSize: 6,
      lineStyle: {
        width: 2,
        type: item.dashed ? ("dashed" as const) : ("solid" as const),
      },
      itemStyle: { color: item.color ?? CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length] },
      areaStyle: item.area
        ? {
            opacity: 0.12,
            color: item.color ?? CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length],
          }
        : undefined,
    })),
  };
}

function centeredGraphicText({
  text,
  left,
  top,
  fill,
  font,
}: {
  text: string;
  left: string;
  top: string;
  fill: string;
  font: string;
}) {
  return {
    type: "group" as const,
    left,
    top,
    silent: true,
    // Grup tanpa ukuran: `left` menjadi titik tengah teks, bukan tepi kiri.
    bounding: "raw" as const,
    width: 0,
    height: 0,
    children: [
      {
        type: "text" as const,
        style: {
          text,
          // ECharts graphic memakai properti EC4 `textAlign`; `align` diabaikan.
          textAlign: "center",
          fill,
          font,
        },
      },
    ],
  };
}

export function donutOption({
  data,
  colors,
  centerValue,
  centerLabel,
  valueFormatter = formatNumber,
  legendPosition = "side",
}: {
  data: { name: string; value: number }[];
  colors?: Record<string, string> | string[];
  centerValue?: string;
  centerLabel?: string;
  valueFormatter?: ValueFormatter;
  /**
   * `side` menaruh legenda di kanan (default). `bottom` meratakan legenda di bawah
   * agar label panjang tidak menimpa donut pada kartu sempit, misalnya "Pangsa platform".
   */
  legendPosition?: "side" | "bottom";
}): EChartsOption {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const palette = Array.isArray(colors) ? colors : CATEGORICAL_COLORS;
  const colorFor = (name: string, index: number) =>
    Array.isArray(colors) ? palette[index % palette.length] : (colors?.[name] ?? palette[index % palette.length]);
  const isBottomLegend = legendPosition === "bottom";
  const legend: EChartsOption["legend"] = isBottomLegend
    ? {
        ...LEGEND_STYLE,
        orient: "horizontal",
        left: "center",
        bottom: 0,
        itemGap: 10,
      }
    : {
        ...LEGEND_STYLE,
        orient: "vertical",
        right: 0,
        top: "middle",
        itemGap: 10,
      };
  const centerGraphic = centerValue
    ? [
        centeredGraphicText({
          text: centerValue,
          left: isBottomLegend ? "50%" : "34%",
          top: isBottomLegend ? "34%" : "44%",
          fill: "#0F172A",
          font: `600 18px ${CHART_FONT}`,
        }),
        centeredGraphicText({
          text: centerLabel ?? "total",
          left: isBottomLegend ? "50%" : "34%",
          top: isBottomLegend ? "44%" : "54%",
          fill: "#94A3B8",
          font: `400 10px ${CHART_FONT}`,
        }),
      ]
    : undefined;

  return {
    tooltip: {
      trigger: "item",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const item = asItems(params)[0];
        const value = numericValue(item?.value);
        return `<div style="font-family:${CHART_FONT}">
          <div style="font-weight:600;color:#0F172A">${item?.name ?? ""}</div>
          <div style="color:#64748B;margin-top:3px">${valueFormatter(value)} · ${formatPercent(total > 0 ? value / total : 0, 1)}</div>
        </div>`;
      },
    },
    legend,
    graphic: centerGraphic,
    series: [
      {
        type: "pie",
        radius: isBottomLegend ? ["50%", "66%"] : ["52%", "76%"],
        center: isBottomLegend ? ["50%", "40%"] : ["34%", "50%"],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: "#FFFFFF", borderWidth: 2 },
        label: { show: false },
        labelLine: { show: false },
        data: data.map((item, index) => ({
          ...item,
          itemStyle: { color: colorFor(item.name, index) },
        })),
      },
    ],
  };
}

export function heatmapOption({
  xLabels,
  yLabels,
  data,
  max,
  valueFormatter = formatNumber,
  colors = ["#EFF6FF", "#BFDBFE", "#60A5FA", "#2563EB", "#1E3A8A"],
  visualMapText = ["Rendah", "Tinggi"],
}: {
  xLabels: string[];
  yLabels: string[];
  data: [number, number, number][];
  max: number;
  valueFormatter?: ValueFormatter;
  colors?: string[];
  visualMapText?: [string, string];
}): EChartsOption {
  return {
    grid: { ...GRID_STYLE, top: 8, bottom: 46, right: 12 },
    tooltip: {
      trigger: "item",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const item = asItems(params)[0];
        const raw = item?.value;
        const tuple = Array.isArray(raw) ? raw : [0, 0, 0];
        const x = xLabels[Number(tuple[0])] ?? "";
        const y = yLabels[Number(tuple[1])] ?? "";
        const value = Number(tuple[2] ?? 0);
        return `<div style="font-family:${CHART_FONT}">
          <div style="font-weight:600;color:#0F172A">${y} · ${x}</div>
          <div style="color:#64748B;margin-top:3px">${valueFormatter(value)}</div>
        </div>`;
      },
    },
    xAxis: {
      type: "category",
      data: xLabels,
      ...AXIS_STYLE,
      splitArea: { show: false },
      axisLabel: { ...AXIS_STYLE.axisLabel, interval: xLabels.length > 12 ? 1 : 0 },
    },
    yAxis: {
      type: "category",
      data: yLabels,
      ...AXIS_STYLE,
      splitArea: { show: false },
    },
    visualMap: {
      min: 0,
      max: Math.max(1, max),
      calculable: false,
      orient: "horizontal",
      left: "center",
      bottom: 0,
      itemWidth: 10,
      itemHeight: 90,
      text: visualMapText,
      textStyle: { color: "#64748B", fontFamily: CHART_FONT, fontSize: 10 },
      inRange: { color: colors },
    },
    series: [
      {
        type: "heatmap",
        data,
        encode: { x: 0, y: 1, value: 2 },
        itemStyle: { borderColor: "#FFFFFF", borderWidth: 1, borderRadius: 2 },
        emphasis: { itemStyle: { shadowBlur: 6, shadowColor: "rgba(15,23,42,.2)" } },
      },
    ],
  };
}

export interface BubblePoint {
  name: string;
  x: number;
  y: number;
  size: number;
  extra?: string;
}

export function bubbleScatterOption({
  points,
  xName,
  yName,
  xFormatter = formatNumber,
  yFormatter = formatNumber,
  color = CHART_COLORS.blue,
  sizeScale = 44,
  quadrants,
}: {
  points: BubblePoint[];
  xName: string;
  yName: string;
  xFormatter?: ValueFormatter;
  yFormatter?: ValueFormatter;
  color?: string;
  sizeScale?: number;
  quadrants?: { x: number; y: number };
}): EChartsOption {
  const max = Math.max(1, ...points.map((point) => point.size));
  return {
    grid: { ...GRID_STYLE, top: 30, right: 26, bottom: 24 },
    tooltip: {
      trigger: "item",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const item = asItems(params)[0];
        const point = points[item?.dataIndex ?? 0];
        if (!point) return "";
        return `<div style="font-family:${CHART_FONT};min-width:180px">
          <div style="font-weight:600;color:#0F172A">${point.name}</div>
          <div style="color:#64748B;margin-top:4px">${xName}: <strong style="color:#0F172A">${xFormatter(point.x)}</strong></div>
          <div style="color:#64748B">${yName}: <strong style="color:#0F172A">${yFormatter(point.y)}</strong></div>
          <div style="color:#64748B">Total neto: <strong style="color:#0F172A">${formatCompactCurrency(point.size)}</strong></div>
          ${point.extra ?? ""}
        </div>`;
      },
    },
    xAxis: {
      type: "value",
      name: xName,
      nameLocation: "middle",
      nameGap: 26,
      nameTextStyle: { color: "#64748B", fontFamily: CHART_FONT, fontSize: 11 },
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, formatter: (value: number) => xFormatter(value) },
    },
    yAxis: {
      type: "value",
      name: yName,
      nameLocation: "middle",
      nameGap: 34,
      nameTextStyle: { color: "#64748B", fontFamily: CHART_FONT, fontSize: 11 },
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, formatter: (value: number) => yFormatter(value) },
    },
    series: [
      {
        type: "scatter",
        data: points.map((point) => ({
          name: point.name,
          value: [point.x, point.y, point.size],
        })),
        symbolSize: (value: unknown) => {
          const tuple = Array.isArray(value) ? value : [];
          const size = Number(tuple[2] ?? 0);
          return 12 + Math.sqrt(size / max) * sizeScale;
        },
        itemStyle: { color, opacity: 0.78, borderColor: "#FFFFFF", borderWidth: 1.5 },
        label: {
          show: true,
          position: "top",
          color: "#334155",
          fontFamily: CHART_FONT,
          fontSize: 10,
          formatter: (params: unknown) => {
            const item = asItems(params)[0];
            return item?.name ?? "";
          },
        },
        emphasis: { itemStyle: { opacity: 1 } },
        markLine: quadrants
          ? {
              silent: true,
              symbol: "none",
              lineStyle: { color: "#CBD5E1", type: "dashed", width: 1 },
              label: { show: false },
              data: [{ xAxis: quadrants.x }, { yAxis: quadrants.y }],
            }
          : undefined,
      },
    ],
  };
}

export function boxplotOption({
  categories,
  data,
  color = CHART_COLORS.sky,
  valueFormatter = (value: number) => `${formatNumber(value)} hari`,
}: {
  categories: string[];
  data: [number, number, number, number, number][];
  color?: string;
  valueFormatter?: ValueFormatter;
}): EChartsOption {
  return {
    grid: { ...GRID_STYLE, top: 24 },
    tooltip: {
      trigger: "item",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const item = asItems(params)[0];
        const raw = item?.value;
        const tuple = Array.isArray(raw) ? raw : [0, 0, 0, 0, 0];
        const [min, q1, median, q3, max] = tuple.map((value) => Number(value ?? 0));
        return `<div style="font-family:${CHART_FONT};min-width:160px">
          <div style="font-weight:600;color:#0F172A">${item?.name ?? ""}</div>
          <div style="color:#64748B;margin-top:4px">Minimum: <strong style="color:#0F172A">${valueFormatter(min)}</strong></div>
          <div style="color:#64748B">Q1: <strong style="color:#0F172A">${valueFormatter(q1)}</strong></div>
          <div style="color:#64748B">Median: <strong style="color:#0F172A">${valueFormatter(median)}</strong></div>
          <div style="color:#64748B">Q3: <strong style="color:#0F172A">${valueFormatter(q3)}</strong></div>
          <div style="color:#64748B">Maksimum: <strong style="color:#0F172A">${valueFormatter(max)}</strong></div>
        </div>`;
      },
    },
    xAxis: {
      type: "category",
      data: categories,
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, interval: 0 },
    },
    yAxis: {
      type: "value",
      ...AXIS_STYLE,
      axisLabel: {
        ...AXIS_STYLE.axisLabel,
        formatter: (value: number) => formatNumber(value),
      },
    },
    series: [
      {
        type: "boxplot",
        data: data.map((values, index) => ({
          value: values,
          itemStyle: {
            color: index % 2 === 0 ? `${color}22` : `${color}14`,
            borderColor: color,
            borderWidth: 1.5,
          },
        })),
      },
    ],
  };
}

export function treemapOption({
  data,
  valueFormatter = formatCompactCurrency,
}: {
  data: { name: string; value: number }[];
  valueFormatter?: ValueFormatter;
}): EChartsOption {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return {
    tooltip: {
      trigger: "item",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const item = asItems(params)[0];
        const value = numericValue(item?.value);
        return `<div style="font-family:${CHART_FONT}">
          <div style="font-weight:600;color:#0F172A">${item?.name ?? ""}</div>
          <div style="color:#64748B;margin-top:3px">${valueFormatter(value)} · ${formatPercent(total > 0 ? value / total : 0, 1)}</div>
        </div>`;
      },
    },
    series: [
      {
        type: "treemap",
        roam: false,
        nodeClick: false,
        breadcrumb: { show: false },
        width: "100%",
        height: "100%",
        top: 4,
        left: 0,
        right: 0,
        bottom: 0,
        itemStyle: { borderColor: "#FFFFFF", borderWidth: 3, gapWidth: 3 },
        label: {
          show: true,
          color: "#FFFFFF",
          fontFamily: CHART_FONT,
          fontSize: 12,
          lineHeight: 16,
          formatter: (params: unknown) => {
            const item = asItems(params)[0];
            const value = numericValue(item?.value);
            return `${item?.name ?? ""}\n${valueFormatter(value)}`;
          },
        },
        upperLabel: { show: false },
        data: data.map((item, index) => ({
          ...item,
          itemStyle: { color: CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length] },
        })),
      },
    ],
  };
}

export function groupedScatterOption({
  series,
  xName,
  yName,
  xFormatter = formatNumber,
  yFormatter = formatNumber,
  tooltipExtra,
  large = false,
}: {
  series: { name: string; data: [number, number][]; color: string }[];
  xName: string;
  yName: string;
  xFormatter?: ValueFormatter;
  yFormatter?: ValueFormatter;
  tooltipExtra?: (seriesName: string) => string;
  large?: boolean;
}): EChartsOption {
  return {
    grid: { ...GRID_STYLE, top: 40, right: 22 },
    legend: { ...LEGEND_STYLE, top: 0, right: 0 },
    tooltip: {
      trigger: "item",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const item = asItems(params)[0];
        const raw = item?.value;
        const tuple = Array.isArray(raw) ? raw : [0, 0];
        const x = Number(tuple[0] ?? 0);
        const y = Number(tuple[1] ?? 0);
        return `<div style="font-family:${CHART_FONT};min-width:160px">
          <div style="font-weight:600;color:#0F172A">${item?.seriesName ?? ""}</div>
          <div style="color:#64748B;margin-top:3px">${xName}: <strong style="color:#0F172A">${xFormatter(x)}</strong></div>
          <div style="color:#64748B">${yName}: <strong style="color:#0F172A">${yFormatter(y)}</strong></div>
          ${tooltipExtra ? tooltipExtra(item?.seriesName ?? "") : ""}
        </div>`;
      },
    },
    xAxis: {
      type: "value",
      name: xName,
      nameLocation: "middle",
      nameGap: 24,
      nameTextStyle: { color: "#64748B", fontFamily: CHART_FONT, fontSize: 11 },
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, formatter: (value: number) => xFormatter(value) },
    },
    yAxis: {
      type: "value",
      name: yName,
      nameLocation: "middle",
      nameGap: 32,
      nameTextStyle: { color: "#64748B", fontFamily: CHART_FONT, fontSize: 11 },
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, formatter: (value: number) => yFormatter(value) },
    },
    series: series.map((item) => ({
      type: "scatter" as const,
      name: item.name,
      data: item.data,
      large,
      largeThreshold: 2000,
      symbolSize: large ? 2 : 6,
      itemStyle: { color: item.color, opacity: large ? 0.34 : 0.72 },
      emphasis: { itemStyle: { opacity: 1 } },
    })),
  };
}

export function aggregatedBubbleOption({
  points,
  xName,
  yName,
  xFormatter = formatNumber,
  yFormatter = formatNumber,
  color = CHART_COLORS.violet,
  tooltipLabel = "Transaksi",
  showLabels = false,
}: {
  points: { x: number; y: number; size: number; name?: string }[];
  xName: string;
  yName: string;
  xFormatter?: ValueFormatter;
  yFormatter?: ValueFormatter;
  color?: string;
  tooltipLabel?: string;
  showLabels?: boolean;
}): EChartsOption {
  const max = Math.max(1, ...points.map((point) => point.size));
  return {
    grid: { ...GRID_STYLE, top: 24, right: 24 },
    tooltip: {
      trigger: "item",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const item = asItems(params)[0];
        const raw = item?.value;
        const tuple = Array.isArray(raw) ? raw : [0, 0, 0];
        return `<div style="font-family:${CHART_FONT};min-width:170px">
          <div style="color:#64748B">${xName}: <strong style="color:#0F172A">${xFormatter(Number(tuple[0] ?? 0))}</strong></div>
          <div style="color:#64748B">${yName}: <strong style="color:#0F172A">${yFormatter(Number(tuple[1] ?? 0))}</strong></div>
          <div style="color:#64748B">${tooltipLabel}: <strong style="color:#0F172A">${formatNumber(Number(tuple[2] ?? 0))}</strong></div>
        </div>`;
      },
    },
    xAxis: {
      type: "value",
      name: xName,
      nameLocation: "middle",
      nameGap: 24,
      nameTextStyle: { color: "#64748B", fontFamily: CHART_FONT, fontSize: 11 },
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, formatter: (value: number) => xFormatter(value) },
    },
    yAxis: {
      type: "value",
      name: yName,
      nameLocation: "middle",
      nameGap: 32,
      nameTextStyle: { color: "#64748B", fontFamily: CHART_FONT, fontSize: 11 },
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, formatter: (value: number) => yFormatter(value) },
      min: 0,
    },
    series: [
      {
        type: "scatter",
        data: points.map((point) => ({ name: point.name, value: [point.x, point.y, point.size] })),
        symbolSize: (value: unknown) => {
          const tuple = Array.isArray(value) ? value : [];
          return 8 + Math.sqrt(Number(tuple[2] ?? 0) / max) * 34;
        },
        itemStyle: { color, opacity: 0.65, borderColor: "#FFFFFF", borderWidth: 1 },
        label: showLabels
          ? {
              show: true,
              position: "top",
              color: "#334155",
              fontFamily: CHART_FONT,
              fontSize: 10,
              formatter: (params: unknown) => asItems(params)[0]?.name ?? "",
            }
          : undefined,
        emphasis: { itemStyle: { opacity: 0.95 } },
      },
    ],
  };
}

export function comboBarLineOption({
  categories,
  barName,
  barData,
  lineName,
  lineData,
  barColor = CHART_COLORS.blue,
  lineColor = CHART_COLORS.amber,
  barFormatter = formatNumber,
  lineFormatter = formatCompactCurrency,
  rotateLabels = 0,
  showLegend = true,
}: {
  categories: string[];
  barName: string;
  barData: number[];
  lineName: string;
  lineData: number[];
  barColor?: string;
  lineColor?: string;
  barFormatter?: ValueFormatter;
  lineFormatter?: ValueFormatter;
  rotateLabels?: number;
  showLegend?: boolean;
}): EChartsOption {
  return {
    grid: { ...GRID_STYLE, top: showLegend ? 40 : 20, right: 58, left: 8 },
    legend: showLegend ? { ...LEGEND_STYLE, top: 0, right: 0 } : undefined,
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "rgba(148,163,184,.10)" } },
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const items = asItems(params);
        const title = items[0]?.name ?? "";
        const rows = items
          .map((item) => {
            const isLine = item.seriesName === lineName;
            const color = item.color ?? (isLine ? lineColor : barColor);
            const rendered = isLine ? lineFormatter(numericValue(item.value)) : barFormatter(numericValue(item.value));
            return `<div style="display:flex;align-items:center;gap:8px;margin-top:4px">
              <span style="width:8px;height:8px;border-radius:3px;background:${color};display:inline-block"></span>
              <span style="color:#64748B;flex:1">${item.seriesName ?? ""}</span>
              <strong style="color:#0F172A;margin-left:12px">${rendered}</strong>
            </div>`;
          })
          .join("");
        return `<div style="font-family:${CHART_FONT};min-width:180px"><div style="font-weight:600;color:#0F172A">${title}</div>${rows}</div>`;
      },
    },
    xAxis: {
      type: "category",
      data: categories,
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, rotate: rotateLabels },
    },
    yAxis: [
      {
        type: "value",
        ...AXIS_STYLE,
        axisLabel: {
          ...AXIS_STYLE.axisLabel,
          formatter: (value: number) => barFormatter(value),
        },
      },
      {
        type: "value",
        ...AXIS_STYLE,
        splitLine: { show: false },
        axisLabel: {
          ...AXIS_STYLE.axisLabel,
          formatter: (value: number) => lineFormatter(value),
        },
      },
    ],
    series: [
      {
        type: "bar",
        name: barName,
        data: barData,
        yAxisIndex: 0,
        barMaxWidth: 26,
        itemStyle: { color: barColor, borderRadius: [4, 4, 0, 0] },
        emphasis: { focus: "series" },
      },
      {
        type: "line",
        name: lineName,
        data: lineData,
        yAxisIndex: 1,
        smooth: true,
        showSymbol: false,
        symbol: "circle",
        symbolSize: 6,
        lineStyle: { width: 2, color: lineColor },
        itemStyle: { color: lineColor },
        emphasis: { focus: "series" },
      },
    ],
  };
}

export function areaStackOption({
  categories,
  series,
  valueFormatter = formatNumber,
  percent = false,
  showLegend = true,
  rotateLabels = 0,
}: {
  categories: string[];
  series: { name: string; data: number[]; color?: string }[];
  valueFormatter?: ValueFormatter;
  percent?: boolean;
  showLegend?: boolean;
  rotateLabels?: number;
}): EChartsOption {
  const totals = categories.map((_, index) =>
    series.reduce((sum, item) => sum + (item.data[index] ?? 0), 0),
  );
  return {
    grid: { ...GRID_STYLE, top: showLegend ? 40 : 20 },
    legend: showLegend ? { ...LEGEND_STYLE, top: 0, right: 0 } : undefined,
    tooltip: {
      trigger: "axis",
      ...TOOLTIP_STYLE,
      formatter: (params: unknown) => {
        const items = asItems(params);
        const title = items[0]?.name ?? "";
        const rows = items
          .map((item, index) => {
            const raw = series[index]?.data[items[0]?.dataIndex ?? 0] ?? numericValue(item.value);
            const color = item.color ?? CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length];
            return `<div style="display:flex;align-items:center;gap:8px;margin-top:4px">
              <span style="width:8px;height:8px;border-radius:3px;background:${color};display:inline-block"></span>
              <span style="color:#64748B;flex:1">${item.seriesName ?? ""}</span>
              <strong style="color:#0F172A;margin-left:12px">${valueFormatter(raw)}</strong>
            </div>`;
          })
          .join("");
        return `<div style="font-family:${CHART_FONT};min-width:190px"><div style="font-weight:600;color:#0F172A">${title}</div>${rows}</div>`;
      },
    },
    xAxis: {
      type: "category",
      data: categories,
      boundaryGap: false,
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, rotate: rotateLabels },
    },
    yAxis: {
      type: "value",
      ...AXIS_STYLE,
      max: percent ? 100 : undefined,
      axisLabel: {
        ...AXIS_STYLE.axisLabel,
        formatter: (value: number) => (percent ? `${value}%` : valueFormatter(value)),
      },
    },
    series: series.map((item, index) => ({
      type: "line" as const,
      name: item.name,
      data: percent
        ? item.data.map((value, seriesIndex) => {
            const total = totals[seriesIndex] ?? 0;
            return total === 0 ? 0 : (value / total) * 100;
          })
        : item.data,
      stack: "total",
      smooth: true,
      showSymbol: false,
      areaStyle: { opacity: 0.55 },
      lineStyle: { width: 1.5 },
      itemStyle: { color: item.color ?? CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length] },
      emphasis: { focus: "series" as const },
    })),
  };
}

export { itemTooltip };
