import type { Metadata } from "next";

import { VerifyReportForm } from "./verify-report-form";

export const metadata: Metadata = {
  title: "Verify Test Report | VeritasLab",
  description:
    "Verify the authenticity of laboratory test reports issued by VeritasLab using your unique report identification number.",
  robots: {
    index: true,
    follow: true,
  },
};

type PageProps = {
  searchParams: Promise<{ reportNo?: string | string[] }>;
};

export default async function VerifyReportPage({ searchParams }: PageProps) {
  const { reportNo } = await searchParams;
  const initialReportNo = (Array.isArray(reportNo) ? reportNo[0] : reportNo)
    ?.trim()
    .slice(0, 40);

  return (
    <VerifyReportForm
      key={initialReportNo ?? ""}
      initialReportNo={initialReportNo}
    />
  );
}
