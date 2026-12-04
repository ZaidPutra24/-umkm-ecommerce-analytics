import {
  AGE_GROUPS,
  CHURN_ORDER,
  DAY_LABELS,
  DELIVERY_STATUSES,
  GENDER_ORDER,
  mondayFirstDay,
} from "@/lib/constants";
import type {
  ChartPoint,
  GroupRow,
  Summary,
  Transaction,
} from "@/types";

export function ratio(part: number, total: number): number {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total === 0) return 0;
  return part / total;
}

export function summarize(rows: Transaction[]): Summary {
  const count = rows.length;
  let gross = 0;
  let netto = 0;
  let voucher = 0;
  let subsidy = 0;
  let shipping = 0;
  let repeat = 0;
  let onTime = 0;
  let late = 0;
  let criticalLate = 0;
  let ratingSum = 0;
  let lowRating = 0;
  let loyaltySum = 0;
  let highChurn = 0;
  let sensitivitySum = 0;
  let female = 0;
  let ageSum = 0;
  let durationSum = 0;

  for (const row of rows) {
    gross += row.gross;
    netto += row.netto;
    voucher += row.voucher;
    subsidy += row.shippingSubsidy;
    shipping += row.shipping;
    if (row.repeatOrder === "Ya") repeat += 1;
    if (row.deliveryStatus === "Tepat Waktu") onTime += 1;
    else late += 1;
    if (row.deliveryStatus === "Terlambat Kritis >3 Hari") criticalLate += 1;
    ratingSum += row.rating;
    if (row.rating <= 2) lowRating += 1;
    loyaltySum += row.loyaltyScore;
    if (row.churnRisk === "Tinggi" || row.churnRisk === "Kritis") highChurn += 1;
    sensitivitySum += row.shippingSensitivity;
    if (row.gender === "Perempuan") female += 1;
    ageSum += row.age;
    durationSum += row.durationDays;
  }

  return {
    count,
    gross,
    netto,
    voucher,
    subsidy,
    shipping,
    shippingPaid: shipping - subsidy,
    aovNetto: count > 0 ? netto / count : 0,
    aovGross: count > 0 ? gross / count : 0,
    discountBurden: ratio(voucher + subsidy, gross),
    subsidyCoverage: ratio(subsidy, shipping),
    avgShipping: count > 0 ? shipping / count : 0,
    repeatRate: ratio(repeat, count),
    onTimeRate: ratio(onTime, count),
    lateRate: ratio(late, count),
    criticalLateRate: ratio(criticalLate, count),
    avgRating: count > 0 ? ratingSum / count : 0,
    lowRatingRate: ratio(lowRating, count),
    avgLoyalty: count > 0 ? loyaltySum / count : 0,
    highChurnShare: ratio(highChurn, count),
    avgSensitivity: count > 0 ? sensitivitySum / count : 0,
    femaleShare: ratio(female, count),
    avgAge: count > 0 ? ageSum / count : 0,
    avgDuration: count > 0 ? durationSum / count : 0,
  };
}

interface Accumulator {
  key: string;
  count: number;
  gross: number;
  netto: number;
  voucher: number;
  subsidy: number;
  shipping: number;
  ratingSum: number;
  repeat: number;
  late: number;
  criticalLate: number;
  highChurn: number;
  loyaltySum: number;
  sensitivitySum: number;
  durationSum: number;
}

export function groupStats(
  rows: Transaction[],
  keyFn: (row: Transaction) => string,
): GroupRow[] {
  const map = new Map<string, Accumulator>();
  for (const row of rows) {
    const key = keyFn(row);
    let acc = map.get(key);
    if (!acc) {
      acc = {
        key,
        count: 0,
        gross: 0,
        netto: 0,
        voucher: 0,
        subsidy: 0,
        shipping: 0,
        ratingSum: 0,
        repeat: 0,
        late: 0,
        criticalLate: 0,
        highChurn: 0,
        loyaltySum: 0,
        sensitivitySum: 0,
        durationSum: 0,
      };
      map.set(key, acc);
    }
    acc.count += 1;
    acc.gross += row.gross;
    acc.netto += row.netto;
    acc.voucher += row.voucher;
    acc.subsidy += row.shippingSubsidy;
    acc.shipping += row.shipping;
    acc.ratingSum += row.rating;
    if (row.repeatOrder === "Ya") acc.repeat += 1;
    if (row.deliveryStatus !== "Tepat Waktu") acc.late += 1;
    if (row.deliveryStatus === "Terlambat Kritis >3 Hari") acc.criticalLate += 1;
    if (row.churnRisk === "Tinggi" || row.churnRisk === "Kritis") acc.highChurn += 1;
    acc.loyaltySum += row.loyaltyScore;
    acc.sensitivitySum += row.shippingSensitivity;
    acc.durationSum += row.durationDays;
  }

  const totalCount = rows.length;
  let totalNetto = 0;
  for (const acc of map.values()) totalNetto += acc.netto;

  return [...map.values()]
    .map((acc) => ({
      key: acc.key,
      count: acc.count,
      countShare: ratio(acc.count, totalCount),
      gross: acc.gross,
      netto: acc.netto,
      nettoShare: ratio(acc.netto, totalNetto),
      voucher: acc.voucher,
      subsidy: acc.subsidy,
      shipping: acc.shipping,
      shippingPaid: acc.shipping - acc.subsidy,
      discountBurden: ratio(acc.voucher + acc.subsidy, acc.gross),
      aovNetto: ratio(acc.netto, acc.count),
      avgRating: ratio(acc.ratingSum, acc.count),
      repeatRate: ratio(acc.repeat, acc.count),
      lateRate: ratio(acc.late, acc.count),
      criticalLateRate: ratio(acc.criticalLate, acc.count),
      highChurnShare: ratio(acc.highChurn, acc.count),
      avgLoyalty: ratio(acc.loyaltySum, acc.count),
      avgSensitivity: ratio(acc.sensitivitySum, acc.count),
      avgDuration: ratio(acc.durationSum, acc.count),
      avgShipping: ratio(acc.shipping, acc.count),
      subsidyCoverage: ratio(acc.subsidy, acc.shipping),
    }))
    .sort((a, b) => b.netto - a.netto);
}

export function countBy(
  rows: Transaction[],
  keyFn: (row: Transaction) => string,
): ChartPoint[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function sumBy(
  rows: Transaction[],
  keyFn: (row: Transaction) => string,
  valueFn: (row: Transaction) => number,
): ChartPoint[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const key = keyFn(row);
    map.set(key, (map.get(key) ?? 0) + valueFn(row));
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function monthlyAggregate(
  rows: Transaction[],
  valueFn: (row: Transaction) => number = () => 1,
): ChartPoint[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row.monthKey, (map.get(row.monthKey) ?? 0) + valueFn(row));
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => ({ name, value }));
}

export function monthlyMultiSeries(
  rows: Transaction[],
  keyFn: (row: Transaction) => string,
  valueFn: (row: Transaction) => number = () => 1,
): { months: string[]; series: { name: string; data: number[] }[] } {
  const months = [...new Set(rows.map((row) => row.monthKey))].sort();
  const monthIndex = new Map(months.map((month, index) => [month, index]));
  const seriesMap = new Map<string, number[]>();

  for (const row of rows) {
    const key = keyFn(row);
    let values = seriesMap.get(key);
    if (!values) {
      values = new Array<number>(months.length).fill(0);
      seriesMap.set(key, values);
    }
    const index = monthIndex.get(row.monthKey);
    if (index !== undefined) values[index] = (values[index] ?? 0) + valueFn(row);
  }

  return {
    months,
    series: [...seriesMap.entries()].map(([name, data]) => ({ name, data })),
  };
}

export function hourCounts(rows: Transaction[]): number[] {
  const counts = new Array<number>(24).fill(0);
  for (const row of rows) counts[row.hour] = (counts[row.hour] ?? 0) + 1;
  return counts;
}

export function dayHourMatrix(rows: Transaction[]): {
  xLabels: string[];
  yLabels: string[];
  data: [number, number, number][];
  max: number;
} {
  const matrix = new Map<string, number>();
  for (const row of rows) {
    const key = `${row.hour}-${mondayFirstDay(row.dayOfWeek)}`;
    matrix.set(key, (matrix.get(key) ?? 0) + 1);
  }
  const data: [number, number, number][] = [];
  let max = 0;
  for (let day = 0; day < 7; day += 1) {
    for (let hour = 0; hour < 24; hour += 1) {
      const value = matrix.get(`${hour}-${day}`) ?? 0;
      if (value > max) max = value;
      data.push([hour, day, value]);
    }
  }
  return {
    xLabels: Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`),
    yLabels: DAY_LABELS,
    data,
    max,
  };
}

export function ageGroupStats(rows: Transaction[]): GroupRow[] {
  const stats = groupStats(rows, (row) => row.ageGroup);
  return AGE_GROUPS.map((group) => {
    const found = stats.find((item) => item.key === group.key);
    return (
      found ?? {
        key: group.key,
        count: 0,
        countShare: 0,
        gross: 0,
        netto: 0,
        nettoShare: 0,
        voucher: 0,
        subsidy: 0,
        shipping: 0,
        shippingPaid: 0,
        discountBurden: 0,
        aovNetto: 0,
        avgRating: 0,
        repeatRate: 0,
        lateRate: 0,
        criticalLateRate: 0,
        highChurnShare: 0,
        avgLoyalty: 0,
        avgSensitivity: 0,
        avgDuration: 0,
        avgShipping: 0,
        subsidyCoverage: 0,
      }
    );
  });
}

export const ORDERED_GROUPS = {
  churn: (stats: GroupRow[]) =>
    CHURN_ORDER.map(
      (key) => stats.find((item) => item.key === key) ?? null,
    ).filter((item): item is GroupRow => item !== null),
  gender: (stats: GroupRow[]) =>
    GENDER_ORDER.map(
      (key) => stats.find((item) => item.key === key) ?? null,
    ).filter((item): item is GroupRow => item !== null),
  delivery: (stats: GroupRow[]) =>
    DELIVERY_STATUSES.map(
      (key) => stats.find((item) => item.key === key) ?? null,
    ).filter((item): item is GroupRow => item !== null),
};

export function topN<T>(items: T[], limit: number): T[] {
  return items.slice(0, limit);
}

export function quantile(sortedValues: number[], q: number): number {
  if (sortedValues.length === 0) return 0;
  if (sortedValues.length === 1) return sortedValues[0] ?? 0;
  const position = (sortedValues.length - 1) * q;
  const base = Math.floor(position);
  const rest = position - base;
  const lower = sortedValues[base] ?? 0;
  const upper = sortedValues[base + 1] ?? lower;
  return lower + (upper - lower) * rest;
}

export function boxplotStats(values: number[]): [number, number, number, number, number] {
  if (values.length === 0) return [0, 0, 0, 0, 0];
  const sorted = [...values].sort((a, b) => a - b);
  return [
    sorted[0] ?? 0,
    quantile(sorted, 0.25),
    quantile(sorted, 0.5),
    quantile(sorted, 0.75),
    sorted[sorted.length - 1] ?? 0,
  ];
}

export interface BoxplotGroup {
  categories: string[];
  data: [number, number, number, number, number][];
}

/**
 * Group a numeric field and compute boxplot quartiles per group.
 * Used for delivery duration and loyalty distributions; quartiles are
 * calculated from the filtered rows, never hardcoded.
 */
export function boxplotBy(
  rows: Transaction[],
  keyFn: (row: Transaction) => string,
  order: string[] | undefined,
  valueFn: (row: Transaction) => number,
): BoxplotGroup {
  const groups = new Map<string, number[]>();
  for (const row of rows) {
    const key = keyFn(row);
    const values = groups.get(key) ?? [];
    values.push(valueFn(row));
    groups.set(key, values);
  }
  const categories = order
    ? order.filter((key) => groups.has(key))
    : [...groups.keys()].sort((a, b) => a.localeCompare(b, "id"));
  return {
    categories,
    data: categories.map((key) => boxplotStats(groups.get(key) ?? [])),
  };
}

export interface ProvinceValue {
  count: number;
  netto: number;
  gross: number;
}

export function provinceTotals(
  rows: Transaction[],
  role: "buyer" | "seller",
): Map<string, ProvinceValue> {
  const map = new Map<string, ProvinceValue>();
  for (const row of rows) {
    const key = role === "buyer" ? row.buyerProvince : row.sellerProvince;
    const current = map.get(key) ?? { count: 0, netto: 0, gross: 0 };
    current.count += 1;
    current.netto += row.netto;
    current.gross += row.gross;
    map.set(key, current);
  }
  return map;
}

export interface RouteFlow {
  from: string;
  to: string;
  count: number;
  netto: number;
}

export function routeFlows(rows: Transaction[], limit = 60): RouteFlow[] {
  const map = new Map<string, RouteFlow>();
  for (const row of rows) {
    const key = `${row.sellerProvince}\u0000${row.buyerProvince}`;
    const current = map.get(key) ?? {
      from: row.sellerProvince,
      to: row.buyerProvince,
      count: 0,
      netto: 0,
    };
    current.count += 1;
    current.netto += row.netto;
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

export interface PlatformPoint {
  name: string;
  count: number;
  aov: number;
  netto: number;
  repeatRate: number;
}

export function platformScatter(rows: Transaction[]): PlatformPoint[] {
  return groupStats(rows, (row) => row.platform).map((item) => ({
    name: item.key,
    count: item.count,
    aov: item.aovNetto,
    netto: item.netto,
    repeatRate: item.repeatRate,
  }));
}

export function ratingByDeliveryStatus(
  rows: Transaction[],
): { statuses: string[]; series: { name: string; data: number[] }[] } {
  const statuses = [...DELIVERY_STATUSES];
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = `${row.deliveryStatus}\u0000${row.rating}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const series = [1, 2, 3, 4, 5].map((rating) => ({
    name: `${rating} bintang`,
    data: statuses.map((status) => counts.get(`${status}\u0000${rating}`) ?? 0),
  }));
  return { statuses, series };
}

export interface DurationRatingPoint {
  duration: number;
  rating: number;
  count: number;
  share: number;
}

export function durationRatingPoints(rows: Transaction[]): DurationRatingPoint[] {
  const map = new Map<string, number>();
  const durations = new Set<number>();
  for (const row of rows) {
    durations.add(row.durationDays);
    const key = `${row.durationDays}\u0000${row.rating}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  const total = rows.length;
  const points: DurationRatingPoint[] = [];
  for (const duration of [...durations].sort((a, b) => a - b)) {
    for (let rating = 1; rating <= 5; rating += 1) {
      const count = map.get(`${duration}\u0000${rating}`) ?? 0;
      if (count === 0) continue;
      points.push({ duration, rating, count, share: ratio(count, total) });
    }
  }
  return points;
}

export function loyaltyRatingPoints(rows: Transaction[]): {
  loyalty: number;
  rating: number;
  count: number;
}[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const loyalty = Math.round(row.loyaltyScore * 100) / 100;
    const key = `${loyalty}\u0000${row.rating}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([key, count]) => {
      const [loyaltyText, ratingText] = key.split("\u0000");
      return {
        loyalty: Number(loyaltyText),
        rating: Number(ratingText),
        count,
      };
    })
    .sort((a, b) => a.loyalty - b.loyalty || a.rating - b.rating);
}

export function sensitivityHistogram(rows: Transaction[]): ChartPoint[] {
  const bins = new Array<number>(10).fill(0);
  for (const row of rows) {
    const index = Math.min(9, Math.max(0, Math.floor(row.shippingSensitivity * 10)));
    bins[index] = (bins[index] ?? 0) + 1;
  }
  return bins.map((value, index) => ({
    name: `${index * 10}–${index * 10 + 10}%`,
    value,
  }));
}

export function ratingDistribution(rows: Transaction[]): ChartPoint[] {
  const counts = [0, 0, 0, 0, 0];
  for (const row of rows) {
    const index = Math.min(5, Math.max(1, Math.round(row.rating))) - 1;
    counts[index] = (counts[index] ?? 0) + 1;
  }
  return counts.map((value, index) => ({ name: String(index + 1), value }));
}

export interface ScatterPoint {
  x: number;
  y: number;
  size: number;
  name?: string;
  meta?: string;
}

export function shippingVsNetto(rows: Transaction[]): {
  repeat: ScatterPoint[];
  notRepeat: ScatterPoint[];
} {
  const repeat: ScatterPoint[] = [];
  const notRepeat: ScatterPoint[] = [];
  for (const row of rows) {
    const point: ScatterPoint = {
      x: row.shippingPaid,
      y: row.netto,
      size: row.shippingSensitivity,
      name: row.id,
      meta: row.shippingSensitivity.toFixed(2),
    };
    if (row.repeatOrder === "Ya") repeat.push(point);
    else notRepeat.push(point);
  }
  return { repeat, notRepeat };
}

export interface CategoryGenerationRow {
  generation: string;
  values: number[];
}

export function categoryByGeneration(
  rows: Transaction[],
  categoryOrder: string[],
): CategoryGenerationRow[] {
  const generations = AGE_GROUPS.map((group) => group.key);
  const map = new Map<string, number>();
  for (const row of rows) {
    const key = `${row.ageGroup}\u0000${row.category}`;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return generations.map((generation) => ({
    generation,
    values: categoryOrder.map((category) => map.get(`${generation}\u0000${category}`) ?? 0),
  }));
}

export function uniqueValues(
  rows: Transaction[],
  keyFn: (row: Transaction) => string,
): string[] {
  return [...new Set(rows.map(keyFn))].sort((a, b) => a.localeCompare(b, "id"));
}

export interface ValueBandRow {
  key: string;
  label: string;
  count: number;
  share: number;
  netto: number;
  avgNetto: number;
}

const VALUE_BANDS: { key: string; label: string; min: number; max: number }[] = [
  { key: "under100", label: "< Rp100 rb", min: 0, max: 99_999 },
  { key: "100to249", label: "Rp100–249 rb", min: 100_000, max: 249_999 },
  { key: "250to499", label: "Rp250–499 rb", min: 250_000, max: 499_999 },
  { key: "500to999", label: "Rp500–999 rb", min: 500_000, max: 999_999 },
  { key: "1mplus", label: "≥ Rp1 jt", min: 1_000_000, max: Number.POSITIVE_INFINITY },
];

export function valueBandStats(rows: Transaction[]): ValueBandRow[] {
  return VALUE_BANDS.map((band) => {
    let count = 0;
    let netto = 0;
    for (const row of rows) {
      if (row.netto >= band.min && row.netto <= band.max) {
        count += 1;
        netto += row.netto;
      }
    }
    return {
      key: band.key,
      label: band.label,
      count,
      share: ratio(count, rows.length),
      netto,
      avgNetto: ratio(netto, count),
    };
  });
}

export interface DiscountRatioRow {
  key: string;
  label: string;
  count: number;
  share: number;
  netto: number;
  avgNetto: number;
}

const DISCOUNT_BINS: { key: string; label: string; test: (value: number) => boolean }[] = [
  { key: "0", label: "0%", test: (value) => value === 0 },
  { key: "0-5", label: "0–5%", test: (value) => value > 0 && value <= 0.05 },
  { key: "5-10", label: "5–10%", test: (value) => value > 0.05 && value <= 0.1 },
  { key: "10-20", label: "10–20%", test: (value) => value > 0.1 && value <= 0.2 },
  { key: "20-30", label: "20–30%", test: (value) => value > 0.2 && value <= 0.3 },
  { key: "30-50", label: "30–50%", test: (value) => value > 0.3 && value <= 0.5 },
  { key: "50-100", label: "50–100%", test: (value) => value > 0.5 && value <= 1 },
  { key: "above100", label: "> 100%", test: (value) => value > 1 },
];

export function discountRatioStats(rows: Transaction[]): DiscountRatioRow[] {
  return DISCOUNT_BINS.map((bin) => {
    let count = 0;
    let netto = 0;
    for (const row of rows) {
      if (bin.test(row.discountRatio)) {
        count += 1;
        netto += row.netto;
      }
    }
    return {
      key: bin.key,
      label: bin.label,
      count,
      share: ratio(count, rows.length),
      netto,
      avgNetto: ratio(netto, count),
    };
  });
}

export interface HistogramBin {
  label: string;
  repeat: number;
  notRepeat: number;
  total: number;
}

export function loyaltyHistogram(rows: Transaction[]): HistogramBin[] {
  const bins = Array.from({ length: 10 }, () => ({ repeat: 0, notRepeat: 0 }));
  for (const row of rows) {
    const index = Math.min(9, Math.max(0, Math.floor(row.loyaltyScore * 10)));
    const bin = bins[index];
    if (!bin) continue;
    if (row.repeatOrder === "Ya") bin.repeat += 1;
    else bin.notRepeat += 1;
  }
  return bins.map((bin, index) => ({
    label: `${(index / 10).toFixed(1)}–${((index + 1) / 10).toFixed(1)}`,
    repeat: bin.repeat,
    notRepeat: bin.notRepeat,
    total: bin.repeat + bin.notRepeat,
  }));
}

export interface Matrix {
  xLabels: string[];
  yLabels: string[];
  data: [number, number, number][];
  max: number;
}

export function matrixOf(
  rows: Transaction[],
  xKeyFn: (row: Transaction) => string,
  yKeyFn: (row: Transaction) => string,
  xLabels: string[],
  yLabels: string[],
  valueFn: (row: Transaction) => number = () => 1,
): Matrix {
  const xIndex = new Map(xLabels.map((label, index) => [label, index]));
  const yIndex = new Map(yLabels.map((label, index) => [label, index]));
  const cells = new Map<string, number>();
  for (const row of rows) {
    const x = xIndex.get(xKeyFn(row));
    const y = yIndex.get(yKeyFn(row));
    if (x === undefined || y === undefined) continue;
    const key = `${x}:${y}`;
    cells.set(key, (cells.get(key) ?? 0) + valueFn(row));
  }
  const data: [number, number, number][] = [];
  let max = 0;
  for (let y = 0; y < yLabels.length; y += 1) {
    for (let x = 0; x < xLabels.length; x += 1) {
      const value = cells.get(`${x}:${y}`) ?? 0;
      if (value > max) max = value;
      data.push([x, y, value]);
    }
  }
  return { xLabels, yLabels, data, max };
}

export function ratingPlatformMatrix(
  rows: Transaction[],
  platforms: string[],
): { platforms: string[]; series: { name: string; data: number[] }[] } {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = `${row.platform}\u0000${row.rating}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return {
    platforms,
    series: [1, 2, 3, 4, 5].map((rating) => ({
      name: `${rating} bintang`,
      data: platforms.map((platform) => counts.get(`${platform}\u0000${rating}`) ?? 0),
    })),
  };
}

export interface DurationBin {
  label: string;
  count: number;
  share: number;
}

export function durationHistogram(rows: Transaction[]): DurationBin[] {
  const map = new Map<number, number>();
  for (const row of rows) {
    const day = Math.round(row.durationDays);
    map.set(day, (map.get(day) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a - b)
    .map(([day, count]) => ({
      label: `${day} hari`,
      count,
      share: ratio(count, rows.length),
    }));
}

