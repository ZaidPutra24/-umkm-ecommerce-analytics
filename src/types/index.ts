export type AgeGroup = "Gen Z" | "Milenial" | "Gen X";

export interface Transaction {
  id: string;
  timestamp: string;
  /** Calendar date `YYYY-MM-DD`. The dataset has no timezone. */
  date: string;
  year: number;
  /** 1–12 */
  month: number;
  /** `YYYY-MM` */
  monthKey: string;
  /** 0–23 */
  hour: number;
  /** 0 = Sunday … 6 = Saturday */
  dayOfWeek: number;
  category: string;
  platform: string;
  payment: string;
  age: number;
  ageGroup: AgeGroup;
  gender: string;
  gross: number;
  netto: number;
  voucher: number;
  shipping: number;
  shippingSubsidy: number;
  /** Ongkir yang benar-benar ditanggung pembeli (ongkir − subsidi). */
  shippingPaid: number;
  discountRatio: number;
  shippingSensitivity: number;
  sellerProvince: string;
  buyerProvince: string;
  region: string;
  courier: string;
  durationDays: number;
  deliveryStatus: string;
  rating: number;
  repeatOrder: string;
  loyaltyScore: number;
  churnRisk: string;
}

export interface MultiFilterState {
  buyerProvinces: string[];
  sellerProvinces: string[];
  categories: string[];
  platforms: string[];
  genders: string[];
  ageGroups: string[];
  payments: string[];
  deliveryStatuses: string[];
  repeatOrders: string[];
  churnRisks: string[];
}

export interface FilterState extends MultiFilterState {
  from: string;
  to: string;
  year: string;
  month: string;
}

export interface MetaMonthRows {
  [month: string]: number;
}

export interface Meta {
  version: number;
  source: string;
  sourceSha256: string;
  preparedAt: string | null;
  rowCount: number;
  columnCount: number;
  columns: string[];
  dateMin: string;
  dateMax: string;
  monthCount: number;
  months: string[];
  partialMonths: string[];
  monthRows: MetaMonthRows;
  totals: {
    gross: number;
    voucher: number;
    shipping: number;
    subsidy: number;
    netto: number;
  };
  quality: {
    nullValues: number;
    duplicateIds: number;
    nettoFormulaMismatches: number;
    discountRatioMismatches: number;
    nettoAboveGrossRows: number;
    discountRatioAboveOneRows: number;
    cappedDiscountRatioRows: number;
    zeroDiscountRows: number;
    uniqueReviewTexts: number;
    duplicateReviewTextRows: number;
  };
  cardinality: {
    provinces: number;
    categories: number;
    platforms: number;
    paymentMethods: number;
    couriers: number;
    deliveryStatuses: number;
    churnCategories: number;
  };
}

export interface Summary {
  count: number;
  gross: number;
  netto: number;
  voucher: number;
  subsidy: number;
  shipping: number;
  shippingPaid: number;
  aovNetto: number;
  aovGross: number;
  discountBurden: number;
  subsidyCoverage: number;
  avgShipping: number;
  repeatRate: number;
  onTimeRate: number;
  lateRate: number;
  criticalLateRate: number;
  avgRating: number;
  lowRatingRate: number;
  avgLoyalty: number;
  highChurnShare: number;
  avgSensitivity: number;
  femaleShare: number;
  avgAge: number;
  avgDuration: number;
}

export interface GroupRow {
  key: string;
  count: number;
  countShare: number;
  gross: number;
  netto: number;
  nettoShare: number;
  voucher: number;
  subsidy: number;
  shipping: number;
  shippingPaid: number;
  discountBurden: number;
  aovNetto: number;
  avgRating: number;
  repeatRate: number;
  lateRate: number;
  criticalLateRate: number;
  highChurnShare: number;
  avgLoyalty: number;
  avgSensitivity: number;
  avgDuration: number;
  avgShipping: number;
  subsidyCoverage: number;
}

export interface ChartPoint {
  name: string;
  value: number;
}

export interface SeriesPoint {
  name: string;
  data: number[];
}
