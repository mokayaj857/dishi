import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DishiSmart",
  description:
    "Cost and nutrition formulation for Kenyan school meals and food products.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-paper font-sans text-ink">{children}</body>
    </html>
  );
}
