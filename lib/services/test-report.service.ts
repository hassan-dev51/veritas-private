import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/app/generated/prisma/client";

export const REPORTS_PAGE_SIZE = 10;

export const REPORT_SORT_OPTIONS = {
  newest: { label: "Newest first", orderBy: { createdAt: "desc" } },
  oldest: { label: "Oldest first", orderBy: { createdAt: "asc" } },
  "report-date-desc": {
    label: "Report date (latest)",
    orderBy: { finalReportDate: "desc" },
  },
  "report-date-asc": {
    label: "Report date (earliest)",
    orderBy: { finalReportDate: "asc" },
  },
  client: { label: "Client (A–Z)", orderBy: { clientName: "asc" } },
} as const satisfies Record<
  string,
  { label: string; orderBy: Prisma.TestReportOrderByWithRelationInput }
>;

export type ReportSortKey = keyof typeof REPORT_SORT_OPTIONS;

export function isReportSortKey(value: unknown): value is ReportSortKey {
  return typeof value === "string" && value in REPORT_SORT_OPTIONS;
}

export type ReportListParams = {
  query?: string;
  testId?: string;
  sort?: ReportSortKey;
  page?: number;
};

const reportListSelect = {
  id: true,
  reportNo: true,
  clientName: true,
  testNameSnapshot: true,
  testCodeSnapshot: true,
  regulation: true,
  testStartDate: true,
  testEndDate: true,
  finalReportDate: true,
  createdAt: true,
} satisfies Prisma.TestReportSelect;

export type ReportListItem = Prisma.TestReportGetPayload<{
  select: typeof reportListSelect;
}>;

export async function getTestReports({
  query,
  testId,
  sort = "newest",
  page = 1,
}: ReportListParams) {
  const search = query?.trim();

  const where: Prisma.TestReportWhereInput = {
    ...(testId ? { testId } : {}),
    ...(search
      ? {
          OR: [
            { reportNo: { contains: search, mode: "insensitive" } },
            { clientName: { contains: search, mode: "insensitive" } },
            { testNameSnapshot: { contains: search, mode: "insensitive" } },
            { testCodeSnapshot: { contains: search, mode: "insensitive" } },
            { regulation: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const total = await prisma.testReport.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / REPORTS_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, page), pageCount);

  const reports = await prisma.testReport.findMany({
    where,
    select: reportListSelect,
    orderBy: [REPORT_SORT_OPTIONS[sort].orderBy, { id: "asc" }],
    skip: (currentPage - 1) * REPORTS_PAGE_SIZE,
    take: REPORTS_PAGE_SIZE,
  });

  return {
    reports,
    total,
    page: currentPage,
    pageCount,
    pageSize: REPORTS_PAGE_SIZE,
  };
}

// Cached per request so generateMetadata and the page share one query.
export const getTestReportById = cache(async (id: string) => {
  return prisma.testReport.findUnique({
    where: { id },
    include: {
      test: {
        select: { id: true, name: true, code: true, isActive: true },
      },
    },
  });
});

export async function getTestFilterOptions() {
  return prisma.test.findMany({
    select: { id: true, name: true, code: true },
    orderBy: { name: "asc" },
  });
}

export async function getTestCatalog() {
  return prisma.test.findMany({
    select: {
      id: true,
      name: true,
      code: true,
      description: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { reports: true } },
    },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });
}

export async function getDashboardOverview() {
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);

  const [
    totalReports,
    reportsThisMonth,
    totalTests,
    activeTests,
    recentReports,
    topTests,
  ] = await Promise.all([
    prisma.testReport.count(),
    prisma.testReport.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.test.count(),
    prisma.test.count({ where: { isActive: true } }),
    prisma.testReport.findMany({
      select: reportListSelect,
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.test.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        _count: { select: { reports: true } },
      },
      orderBy: { reports: { _count: "desc" } },
      take: 5,
    }),
  ]);

  return {
    totalReports,
    reportsThisMonth,
    totalTests,
    activeTests,
    recentReports,
    topTests: topTests.filter((test) => test._count.reports > 0),
  };
}
