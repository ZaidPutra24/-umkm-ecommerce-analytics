import type { AgeGroup } from "@/types";

export const APP_NAME = "UMKM Analytics";
export const APP_SUBTITLE = "E-Commerce Consumer Intelligence";

export const DATASET_LABEL =
  "indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv";

/** GeoJSON province names use two spellings that differ from the dataset. */
export const GEO_TO_DATA_PROVINCE: Record<string, string> = {
  "Daerah Istimewa Yogyakarta": "DI Yogyakarta",
  "Kepulauan Bangka Belitung": "Kep. Bangka Belitung",
};

export const DATA_TO_GEO_PROVINCE: Record<string, string> = {
  "DI Yogyakarta": "Daerah Istimewa Yogyakarta",
  "Kep. Bangka Belitung": "Kepulauan Bangka Belitung",
};

export const AGE_GROUPS: { key: AgeGroup; label: string; range: string; min: number; max: number }[] = [
  { key: "Gen Z", label: "Gen Z", range: "17–27 tahun", min: 17, max: 27 },
  { key: "Milenial", label: "Milenial", range: "28–43 tahun", min: 28, max: 43 },
  { key: "Gen X", label: "Gen X", range: "44–60 tahun", min: 44, max: 60 },
];

export function ageGroupOf(age: number): AgeGroup {
  if (age <= 27) return "Gen Z";
  if (age <= 43) return "Milenial";
  return "Gen X";
}

export const DELIVERY_STATUSES = [
  "Tepat Waktu",
  "Terlambat 1-2 Hari",
  "Terlambat Kritis >3 Hari",
] as const;

export const CHURN_ORDER = ["Rendah", "Sedang", "Tinggi", "Kritis"] as const;

export const GENDER_ORDER = ["Perempuan", "Laki-laki"] as const;

export const DAY_LABELS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
export const DAY_LABELS_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

/** Convert JS `getUTCDay()` (0 = Sunday) to Monday-first index (0 = Monday). */
export function mondayFirstDay(dayOfWeek: number): number {
  return (dayOfWeek + 6) % 7;
}

export const PAYMENT_SHORT_LABELS: Record<string, string> = {
  "ShopeePay / GoPay / OVO / DANA": "E-Wallet",
  "QRIS Bank / E-Wallet": "QRIS",
  "Paylater / Cicilan Digital": "Paylater",
  "Virtual Account Bank": "Virtual Account",
  "Cash on Delivery / COD": "COD",
};

export const MONTH_LABELS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const CATEGORICAL_COLORS = [
  "#1D4ED8",
  "#0EA5E9",
  "#0D9488",
  "#7C3AED",
  "#D97706",
  "#E11D48",
  "#64748B",
  "#0F766E",
  "#2563EB",
  "#B45309",
];

export const GENDER_COLORS: Record<string, string> = {
  Perempuan: "#7C3AED",
  "Laki-laki": "#2563EB",
};

export const DELIVERY_COLORS: Record<string, string> = {
  "Tepat Waktu": "#059669",
  "Terlambat 1-2 Hari": "#D97706",
  "Terlambat Kritis >3 Hari": "#E11D48",
};

export const CHURN_COLORS: Record<string, string> = {
  Rendah: "#059669",
  Sedang: "#D97706",
  Tinggi: "#EA580C",
  Kritis: "#E11D48",
};

export const RATING_COLORS: Record<string, string> = {
  "1": "#E11D48",
  "2": "#F97316",
  "3": "#D97706",
  "4": "#65A30D",
  "5": "#059669",
};

export const SEQUENTIAL_BLUES = ["#DBEAFE", "#93C5FD", "#60A5FA", "#3B82F6", "#1D4ED8", "#1E3A8A"];

export const NAV_GROUP_ORDER = ["Ikhtisar", "Konsumen", "Komersial", "Operasional"] as const;
