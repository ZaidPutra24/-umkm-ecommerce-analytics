import type { FilterState, Transaction } from "@/types";

export const DEFAULT_FILTERS: FilterState = {
  from: "",
  to: "",
  year: "",
  month: "",
  buyerProvinces: [],
  sellerProvinces: [],
  categories: [],
  platforms: [],
  genders: [],
  ageGroups: [],
  payments: [],
  deliveryStatuses: [],
  repeatOrders: [],
  churnRisks: [],
};

function matches(value: string, selected: string[]): boolean {
  return selected.length === 0 || selected.includes(value);
}

export function applyFilters(rows: Transaction[], filters: FilterState): Transaction[] {
  return rows.filter((row) => {
    if (filters.from && row.date < filters.from) return false;
    if (filters.to && row.date > filters.to) return false;
    if (!matches(row.buyerProvince, filters.buyerProvinces)) return false;
    if (!matches(row.sellerProvince, filters.sellerProvinces)) return false;
    if (!matches(row.category, filters.categories)) return false;
    if (!matches(row.platform, filters.platforms)) return false;
    if (!matches(row.gender, filters.genders)) return false;
    if (!matches(row.ageGroup, filters.ageGroups)) return false;
    if (!matches(row.payment, filters.payments)) return false;
    if (!matches(row.deliveryStatus, filters.deliveryStatuses)) return false;
    if (!matches(row.repeatOrder, filters.repeatOrders)) return false;
    if (!matches(row.churnRisk, filters.churnRisks)) return false;
    return true;
  });
}

export function hasActiveFilters(filters: FilterState): boolean {
  if (filters.from || filters.to || filters.year || filters.month) return true;
  return (
    filters.buyerProvinces.length > 0 ||
    filters.sellerProvinces.length > 0 ||
    filters.categories.length > 0 ||
    filters.platforms.length > 0 ||
    filters.genders.length > 0 ||
    filters.ageGroups.length > 0 ||
    filters.payments.length > 0 ||
    filters.deliveryStatuses.length > 0 ||
    filters.repeatOrders.length > 0 ||
    filters.churnRisks.length > 0
  );
}
