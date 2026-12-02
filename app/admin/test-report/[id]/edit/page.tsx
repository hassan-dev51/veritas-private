import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getActiveTests } from "@/lib/services/test.service";
import { getTestReportById } from "@/lib/services/test-report.service";

import { TestReportForm } from "../../new/test-report-form";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const report = await getTestReportById(id);

  return {
    title: report
      ? `Edit ${report.reportNo} | VeritasLab`
      : "Report not found | VeritasLab",
  };
}

function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export default async function EditTestReportPage({ params }: PageProps) {
  const { id } = await params;
  const [report, activeTests] = await Promise.all([
    getTestReportById(id),
    getActiveTests(),
  ]);

  if (!report) {
    notFound();
  }

  // Keep the report's current test selectable even if it has been deactivated.
  const tests = activeTests.some((test) => test.id === report.testId)
    ? activeTests
    : [
        {
          id: report.test.id,
          name: `${report.test.name} (inactive)`,
          code: report.test.code,
          description: null,
        },
        ...activeTests,
      ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={`/admin/test-report/${report.id}`}>
          <ArrowLeft aria-hidden />
          Back to report
        </Link>
      </Button>

      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          Edit Test Report
        </h1>
        <p className="text-sm text-muted-foreground">
          Update the details of report{" "}
          <span className="font-mono font-medium text-foreground">
            {report.reportNo}
          </span>
          . The report number stays the same.
        </p>
      </div>

      <TestReportForm
        tests={tests}
        report={{
          id: report.id,
          reportNo: report.reportNo,
          values: {
            testId: report.testId,
            clientName: report.clientName,
            address: report.address,
            serviceDescription: report.serviceDescription,
            regulation: report.regulation,
            studyScope: report.studyScope,
            testStartDate: toDateInput(report.testStartDate),
            testEndDate: toDateInput(report.testEndDate),
            finalReportDate: toDateInput(report.finalReportDate),
          },
        }}
      />
    </div>
  );
}
