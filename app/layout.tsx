import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import UIProvider from "@/components/UIProvider";

const arabicFont = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
  title: "HAEDR Store Platform | منصة المتاجر",
  description: "منصة متعددة المستأجرين لإنشاء وإدارة المتاجر الإلكترونية في سوريا",
};

const themeScript = `
  try {
    var t = localStorage.getItem("haedr-theme");
    if (t === "light") document.documentElement.classList.add("light");
  } catch (e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${arabicFont.variable} ${monoFont.variable} font-sans antialiased`}>
        <ThemeProvider>
          
          <UIProvider>
            {children}
          </UIProvider>
</ThemeProvider>
      </body>
    </html>
  );
}
