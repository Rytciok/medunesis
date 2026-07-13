import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Medunešis",
  description: "Bitininkystės įžvalgos, paremtos orų sąlygomis ir tavo avilių duomenimis."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="lt">
      <body>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
