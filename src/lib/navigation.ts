import {
  Database,
  HeartHandshake,
  LayoutDashboard,
  Map,
  PackageSearch,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  group: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/overview",
    label: "Overview",
    description: "Ringkasan performa transaksi dan kesehatan operasional UMKM.",
    group: "Ikhtisar",
    icon: LayoutDashboard,
  },
  {
    href: "/consumer-behavior",
    label: "Consumer Behavior",
    description: "Demografi, kebiasaan belanja, dan preferensi konsumen.",
    group: "Konsumen",
    icon: Users,
  },
  {
    href: "/product-platform",
    label: "Product & Platform",
    description: "Preferensi produk, platform e-commerce, dan metode pembayaran.",
    group: "Komersial",
    icon: PackageSearch,
  },
  {
    href: "/spending-promotion",
    label: "Spending & Promotion",
    description: "Nilai belanja, beban promosi, dan sensitivitas ongkos kirim.",
    group: "Komersial",
    icon: Wallet,
  },
  {
    href: "/geographic-logistics",
    label: "Geographic & Logistics",
    description: "Sebaran provinsi, arus pengiriman, dan performa ekspedisi.",
    group: "Operasional",
    icon: Map,
  },
  {
    href: "/loyalty-churn",
    label: "Loyalty & Churn",
    description: "Loyalitas, repeat order, kepuasan, dan risiko churn.",
    group: "Operasional",
    icon: HeartHandshake,
  },
  {
    href: "/data-explorer",
    label: "Data Explorer",
    description: "Telusuri transaksi secara detail, urutkan, dan ekspor hasil filter.",
    group: "Data",
    icon: Database,
  },
];

export const NAV_GROUPS = ["Ikhtisar", "Konsumen", "Komersial", "Operasional", "Data"];

export function navItemForPath(pathname: string): NavItem {
  const normalized = pathname.replace(/\/+$/, "") || "/overview";
  return NAV_ITEMS.find((item) => item.href === normalized) ?? NAV_ITEMS[0]!;
}
