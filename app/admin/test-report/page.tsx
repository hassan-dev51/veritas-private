import { Suspense } from "react";
import Link from "next/link";
import { FilePlus2, FileSearch, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel } from "@/components/admin/ui";
import { ReportsTable } from "@/components/admin/reports-table";
import { formatNumber } from "@/lib/format";
import {
  getTestFilterOptions,
  getTestReports,
  isReportSortKey,
  REPORT_SORT_OPTIONS,
} from "@/lib/services/test-report.service";

import { ReportsPagination } from "./reports-pagination";
import { ReportsToolbar } from "./reports-toolbar";

export const metadata = {
  title: "Test Reports | VeritasLab",
  description: "Browse and search all issued laboratory test reports.",
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function TestReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  const query = firstValue(params.q)?.slice(0, 100);
  const testId = firstValue(params.test);
  const sortParam = firstValue(params.sort);
  const sort = isReportSortKey(sortParam) ? sortParam : "newest";
  const pageParam = Number.parseInt(firstValue(params.page) ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const [result, tests] = await Promise.all([
    getTestReports({ query, testId, sort, page }),
    getTestFilterOptions(),
  ]);

  const hasFilters = Boolean(query || testId);

  const newReportButton = (
    <Button asChild size="lg">
      <Link href="/admin/test-report/new">
        <FilePlus2 aria-hidden />
        New report
      </Link>
    </Button>
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageHeader
        title="Test Reports"
        description={
          <>
            {formatNumber(result.total)}{" "}
            {hasFilters ? "matching" : "issued"}{" "}
            {result.total === 1 ? "report" : "reports"}
          </>
        }
        actions={newReportButton}
      />

      <Panel>
        <Suspense fallback={<div className="h-[69px] border-b" />}>
          <ReportsToolbar
            defaultSort="newest"
            testOptions={tests.map((test) => ({
              value: test.id,
              label: `${test.code} — ${test.name}`,
            }))}
            sortOptions={Object.entries(REPORT_SORT_OPTIONS).map(
              ([value, option]) => ({ value, label: option.label }),
            )}
          />
        </Suspense>

        {result.reports.length > 0 ? (
          <>
            <ReportsTable reports={result.reports} />
            <ReportsPagination
              page={result.page}
              pageCount={result.pageCount}
              pageSize={result.pageSize}
              total={result.total}
              params={{ q: query, test: testId, sort: sort === "newest" ? undefined : sort }}
            />
          </>
        ) : hasFilters ? (
          <EmptyState
            icon={FileSearch}
            title="No matching reports"
            description="No reports match your current search or filters. Try a different term or reset the filters."
            action={
              <Button asChild variant="outline" size="lg">
                <Link href="/admin/test-report">Clear filters</Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={FileText}
            title="No reports yet"
            description="Test reports you create will appear here, ready to search and review."
            action={newReportButton}
          />
        )}
      </Panel>
    </div>
  );
}
