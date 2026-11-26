import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "@/app/globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toast";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
});

export const metadata: Metadata = {
  title: "dyplomowa2027 | Testing",
  description: "Platform for multidimensional psychological profling. Take tests, give feedback, get proper statistics",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={cn("h-full", "antialiased", plusJakartaSans.variable, plusJakartaSans.className)}>
      {children}
      <Toaster/> 
    </div>
  );
}