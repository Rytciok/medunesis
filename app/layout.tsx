import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { PostHogIdentify } from "@/components/auth/posthog-identify";
import "./globals.css";

export const metadata: Metadata = {
  title: "Medunešis",
  description: "Bitininkystės įžvalgos, paremtos orų sąlygomis ir tavo avilių duomenimis."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="lt">
      <body>
        <PostHogIdentify />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
