import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { CodeTag } from "@/components/admin/ui";
import { formatDate, getDurationInDays } from "@/lib/format";
import type { ReportListItem } from "@/lib/services/test-report.service";

export function ReportsTable({
  reports,
  compact = false,
}: {
  reports: ReportListItem[];
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/40 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <th scope="col" className="px-4 py-3 font-medium">
              Report No.
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Client
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Test
            </th>
            {!compact ? (
              <th scope="col" className="hidden px-4 py-3 font-medium xl:table-cell">
                Testing period
              </th>
            ) : null}
            <th scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
              Report date
            </th>
            <th scope="col" className="w-10 px-4 py-3">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {reports.map((report) => {
            const href = `/admin/test-report/${report.id}`;
            const duration = getDurationInDays(
              report.testStartDate,
              report.testEndDate,
            );

            return (
              <tr
                key={report.id}
                className="group relative transition-colors hover:bg-muted/40"
              >
                <td className="px-4 py-3 align-top">
                  <Link
                    href={href}
                    className="font-mono text-xs font-semibold whitespace-nowrap text-foreground after:absolute after:inset-0 focus-visible:outline-none group-focus-within:underline"
                  >
                    {report.reportNo}
                  </Link>
                </td>
                <td className="max-w-64 px-4 py-3 align-top">
                  <p className="truncate font-medium">{report.clientName}</p>
                  {!compact ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {report.regulation}
                    </p>
                  ) : null}
                </td>
                <td className="max-w-64 px-4 py-3 align-top">
                  <div className="flex items-center gap-2">
                    <CodeTag>{report.testCodeSnapshot}</CodeTag>
                    <span className="truncate text-muted-foreground">
                      {report.testNameSnapshot}
                    </span>
                  </div>
                </td>
                {!compact ? (
                  <td className="hidden px-4 py-3 align-top whitespace-nowrap xl:table-cell">
                    <p className="tabular-nums">
                      {formatDate(report.testStartDate)} –{" "}
                      {formatDate(report.testEndDate)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {duration} {duration === 1 ? "day" : "days"}
                    </p>
                  </td>
                ) : null}
                <td className="px-4 py-3 align-top whitespace-nowrap tabular-nums">
                  {formatDate(report.finalReportDate)}
                </td>
                <td className="px-4 py-3 align-top text-muted-foreground">
                  <ChevronRight
                    className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
