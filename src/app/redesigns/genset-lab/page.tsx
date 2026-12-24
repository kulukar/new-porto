import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import { gensetLab } from "@/data/redesigns";
import { siteConfig } from "@/data/site";
import { GensetStage } from "@/features/redesign/components/GensetStage";
import { RedesignPage } from "@/features/redesign/components/RedesignPage";
import { pageMetadata } from "@/lib/metadata";

const instrumentSans = Instrument_Sans({ subsets: ["latin"] });

export const metadata: Metadata = pageMetadata({
  title: `${gensetLab.title} — ${siteConfig.brand.name}`,
  description: gensetLab.description,
  path: gensetLab.href,
});

export default function GensetLabPage() {
  return (
    <RedesignPage
      redesign={gensetLab}
      stage={<GensetStage redesign={gensetLab} />}
      className={`${instrumentSans.className} bg-white text-[#141817]`}
    />
  );
}
