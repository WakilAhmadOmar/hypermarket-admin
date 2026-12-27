import type { Metadata, Viewport } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { AdminProvider } from "@/lib/store/admin-store";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const vazirmatn = Vazirmatn({
  variable: "--font-vazirmatn",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "مدیریت سیستم — افغان هایپرمی",
  description: "Afghan Hyperme — Admin Operations & Finance Console",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#075846",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa-AF"
      dir="rtl"
      suppressHydrationWarning
      className={`${inter.variable} ${vazirmatn.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <QueryProvider>
          <AdminProvider>{children}</AdminProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
