import type { Metadata } from "next";
import "./globals.css";
import { SiteProvider } from "@/context/SiteContext";
import { HeaderHUD } from "@/components/HeaderHUD";
import { CrosshairGrid } from "@/components/CrosshairGrid";
import { WebGLCanvas } from "@/components/WebGLCanvas";
import { LenisScroller } from "@/components/LenisScroller";
import { Preloader } from "@/components/Preloader";

export const metadata: Metadata = {
  title: "THAPAKORN©2026",
  description: "Software & Infrastructure Engineer, Chulalongkorn University",
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>
        <SiteProvider>
          <Preloader />
          <HeaderHUD />
          <CrosshairGrid />
          <LenisScroller>{children}</LenisScroller>
          <WebGLCanvas />
        </SiteProvider>
      </body>
    </html>
  );
}
