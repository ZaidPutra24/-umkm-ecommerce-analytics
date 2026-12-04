import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "UMKM Analytics — E-Commerce Consumer Intelligence",
    template: "%s | UMKM Analytics",
  },
  description:
    "Dashboard Business Intelligence untuk menganalisis 10.000 transaksi e-commerce UMKM Indonesia: nilai transaksi, kategori, platform, logistik, loyalitas, dan risiko churn.",
  applicationName: "UMKM Analytics",
  keywords: [
    "UMKM",
    "e-commerce",
    "business intelligence",
    "analitik konsumen",
    "dashboard",
    "Indonesia",
  ],
};

export const viewport: Viewport = {
  themeColor: "#12305B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans">
        <TooltipProvider delayDuration={250} skipDelayDuration={100}>
          {children}
        </TooltipProvider>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              border: "1px solid #E2E8F0",
              borderRadius: "10px",
              fontSize: "12px",
              color: "#0F172A",
            },
          }}
        />
      </body>
    </html>
  );
}
