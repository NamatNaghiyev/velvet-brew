import type { Metadata } from "next";
import "@fontsource-variable/bodoni-moda/wght.css";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Velvet Brew | Dadın başladığı yer",
  description:
    "Seçilmiş qəhvə dənələri, zəngin menyu və hər fincanda özünə ayırdığın kiçik bir an.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="az">
      <body>{children}</body>
    </html>
  );
}
