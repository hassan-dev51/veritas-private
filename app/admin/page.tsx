import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  FilePlus2,
  FileText,
  FlaskConical,
  Plus,
  TestTubes,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CodeTag,
  EmptyState,
  PageHeader,
  Panel,
  StatCard,
} from "@/components/admin/ui";
import { ReportsTable } from "@/components/admin/reports-table";
import { formatNumber } from "@/lib/format";
import { getDashboardOverview } from "@/lib/services/test-report.service";

export const metadata = {
  title: "Dashboard | VeritasLab Admin",
};

export default async function AdminDashboardPage() {
  const overview = await getDashboardOverview();
  const maxTestReports = overview.topTests[0]?._count.reports ?? 0;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your laboratory's reports and test catalog."
        actions={
          <>
            <Button asChild variant="outline" size="lg">
              <Link href="/admin/test-catalog/new">
                <Plus aria-hidden />
                Add test
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/admin/test-report/new">
                <FilePlus2 aria-hidden />
                New report
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total reports"
          value={formatNumber(overview.totalReports)}
          hint="All reports issued"
          icon={FileText}
        />
        <StatCard
          label="Reports this month"
          value={formatNumber(overview.reportsThisMonth)}
          hint="Created since the 1st (UTC)"
          icon={CalendarPlus}
        />
        <StatCard
          label="Catalog tests"
          value={formatNumber(overview.totalTests)}
          hint="Tests in the catalog"
          icon={FlaskConical}
        />
        <StatCard
          label="Active tests"
          value={formatNumber(overview.activeTests)}
          hint={`${formatNumber(overview.totalTests - overview.activeTests)} inactive`}
          icon={TestTubes}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          title="Recent reports"
          description="The latest reports created"
          className="xl:col-span-2"
          actions={
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/test-report">
                View all
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        >
          {overview.recentReports.length > 0 ? (
            <ReportsTable reports={overview.recentReports} compact />
          ) : (
            <EmptyState
              icon={FileText}
              title="No reports yet"
              description="Create your first test report to see it here."
            />
          )}
        </Panel>

        <Panel title="Most reported tests" description="By number of reports">
          {overview.topTests.length > 0 ? (
            <ul className="space-y-4 p-5">
              {overview.topTests.map((test) => {
                const percentage =
                  maxTestReports > 0
                    ? (test._count.reports / maxTestReports) * 100
                    : 0;

                return (
                  <li key={test.id}>
                    <Link
                      href={`/admin/test-report?test=${test.id}`}
                      className="group block space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex min-w-0 items-center gap-2">
                          <CodeTag>{test.code}</CodeTag>
                          <span className="truncate group-hover:underline">
                            {test.name}
                          </span>
                        </span>
                        <span className="font-medium tabular-nums">
                          {formatNumber(test._count.reports)}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              icon={FlaskConical}
              title="No data yet"
              description="Test usage appears once reports are created."
            />
          )}
        </Panel>
      </div>
    </div>
  );
}
