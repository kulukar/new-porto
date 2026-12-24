import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { groundFaultMonitor } from "@/data/redesigns";
import { siteConfig } from "@/data/site";
import { LocomotiveStage } from "@/features/redesign/components/LocomotiveStage";
import { RedesignPage } from "@/features/redesign/components/RedesignPage";
import { pageMetadata } from "@/lib/metadata";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = pageMetadata({
  title: `${groundFaultMonitor.title} — ${siteConfig.brand.name}`,
  description: groundFaultMonitor.description,
  path: groundFaultMonitor.href,
});

export default function GroundFaultMonitorPage() {
  return (
    <RedesignPage
      redesign={groundFaultMonitor}
      stage={<LocomotiveStage redesign={groundFaultMonitor} />}
      className={`${inter.className} bg-[#e8e7ea] text-[#151517]`}
    />
  );
}
