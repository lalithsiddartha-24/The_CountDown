import { SmoothScroll } from "@/components/shell/SmoothScroll";
import "lenis/dist/lenis.css";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  title: "Placement Prep",
  description: "Track coding, aptitude, CS fundamentals and projects against your placement deadline.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html data-scroll-behavior="smooth" lang="en" className={cn("dark antialiased", GeistSans.variable, GeistMono.variable)}>
      <body className="min-h-screen font-sans">
        <SmoothScroll />
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
