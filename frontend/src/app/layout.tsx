import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Nolan Car Importer | Premium Vehicles in Ethiopia",
    template: "%s | Nolan Car Importer",
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://nolanimporter.com"),
  description:
    "Ethiopia's leading vehicle importer. Browse premium imported cars with full transparency on pricing, specs, and import status.",
  keywords: ["car importer", "Ethiopia", "vehicles", "import", "luxury cars"],
  authors: [{ name: "Nolan Importer" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "Nolan Car Importer",
    title: "Nolan Car Importer | Premium Vehicles in Ethiopia",
    description: "Ethiopia's leading vehicle importer.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { background: "hsl(var(--card))", color: "hsl(var(--foreground))" },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
