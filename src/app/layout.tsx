import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crystal People Lite",
  description: "Monthly performance check-ins for Crystal Group.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      {/* ColorZilla adds cz-shortcut-listen to the body before React loads. */}
      <body suppressHydrationWarning={process.env.NODE_ENV === "development"}>
        {children}
      </body>
    </html>
  );
}
