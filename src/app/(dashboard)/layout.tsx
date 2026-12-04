import { AppShell } from "@/components/layout/app-shell";
import { DataProvider } from "@/lib/data/data-provider";
import { FilterProvider } from "@/lib/filters/filter-context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DataProvider>
      <FilterProvider>
        <AppShell>{children}</AppShell>
      </FilterProvider>
    </DataProvider>
  );
}
