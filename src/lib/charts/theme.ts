export const CHART_FONT = "Inter, system-ui, -apple-system, Segoe UI, sans-serif";

export const CHART_COLORS = {
  navy: "#12305B",
  blue: "#1D4ED8",
  sky: "#0EA5E9",
  teal: "#0D9488",
  violet: "#7C3AED",
  amber: "#D97706",
  orange: "#EA580C",
  rose: "#E11D48",
  emerald: "#059669",
  slate: "#64748B",
  grid: "#EEF2F7",
  axis: "#94A3B8",
  text: "#0F172A",
  muted: "#64748B",
};

export const TOOLTIP_STYLE = {
  backgroundColor: "#FFFFFF",
  borderColor: "#E2E8F0",
  borderWidth: 1,
  padding: [10, 12] as [number, number],
  textStyle: {
    color: "#0F172A",
    fontFamily: CHART_FONT,
    fontSize: 12,
  },
  extraCssText: "box-shadow: 0 10px 30px -12px rgba(15,23,42,.22); border-radius: 10px;",
};

export const AXIS_STYLE = {
  axisLine: { lineStyle: { color: "#E2E8F0" } },
  axisTick: { show: false },
  axisLabel: {
    color: "#64748B",
    fontFamily: CHART_FONT,
    fontSize: 11,
  },
  splitLine: { lineStyle: { color: CHART_COLORS.grid } },
};

export const LEGEND_STYLE = {
  icon: "roundRect" as const,
  itemWidth: 9,
  itemHeight: 9,
  itemGap: 14,
  textStyle: {
    color: "#475569",
    fontFamily: CHART_FONT,
    fontSize: 11,
  },
};

export const GRID_STYLE = {
  left: 8,
  right: 16,
  top: 18,
  bottom: 8,
  containLabel: true,
};
