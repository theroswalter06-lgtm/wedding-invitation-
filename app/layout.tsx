import type { Metadata, Viewport } from "next";
import "@fontsource/great-vibes";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/600.css";
import "./globals.css";
import { wedding, fmtDate } from "@/lib/config";

export const metadata: Metadata = {
  title: `${wedding.groom} & ${wedding.bride} | Wedding Invitation`,
  description: `You are cordially invited. ${fmtDate(wedding.dateISO)}.`,
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#1c0208", viewportFit: "cover", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
