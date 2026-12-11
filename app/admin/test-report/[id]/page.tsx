import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck2,
  CalendarClock,
  CalendarRange,
  ExternalLink,
  FlaskConical,
  Hash,
  Pencil,
  type LucideIcon,
} from "lucide-react";

import QRCode from "qrcode";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/admin/copy-button";
import { ReportQrButton } from "@/components/admin/report-qr-button";
import { Badge, CodeTag, Panel, StatusBadge } from "@/components/admin/ui";
import {
  formatDate,
  formatDateTime,
  getDurationInDays,
} from "@/lib/format";
import { getTestReportById } from "@/lib/services/test-report.service";

import { DeleteReportButton } from "./delete-report-button";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const report = await getTestReportById(id);

  return {
    title: report
      ? `${report.reportNo} | Test Reports | VeritasLab`
      : "Report not found | VeritasLab",
  };
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm whitespace-pre-line sm:col-span-2">{children}</dd>
    </div>
  );
}

function TimelineItem({
  icon: Icon,
  label,
  date,
  isLast = false,
}: {
  icon: LucideIcon;
  label: string;
  date: Date;
  isLast?: boolean;
}) {
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      {!isLast ? (
        <span
          aria-hidden
          className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-border"
        />
      ) : null}
      <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full border bg-background">
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </span>
      <div className="pt-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium tabular-nums">{formatDate(date)}</p>
      </div>
    </li>
  );
}

export default async function TestReportDetailPage({ params }: PageProps) {
  const { id } = await params;
  const report = await getTestReportById(id);

  if (!report) {
    notFound();
  }

  const duration = getDurationInDays(report.testStartDate, report.testEndDate);
  const testRenamed =
    report.test.name !== report.testNameSnapshot ||
    report.test.code !== report.testCodeSnapshot;

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://veritaslabpvt.com"
  ).replace(/\/+$/, "");
  const verifyUrl = `${siteUrl}/verify?reportNo=${encodeURIComponent(report.reportNo)}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 600,
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/admin/test-report">
          <ArrowLeft aria-hidden />
          All reports
        </Link>
      </Button>

      <div className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-xs sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">Issued</Badge>
            <CodeTag>{report.testCodeSnapshot}</CodeTag>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Report No.
            </p>
            <h1 className="mt-1 font-mono text-2xl font-semibold tracking-tight break-all">
              {report.reportNo}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {report.testNameSnapshot} · issued for{" "}
            <span className="font-medium text-foreground">
              {report.clientName}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href={`/admin/test-report/${report.id}/edit`}>
                <Pencil aria-hidden />
                Edit
              </Link>
            </Button>
            <DeleteReportButton
              reportId={report.id}
              reportNo={report.reportNo}
              clientName={report.clientName}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton value={report.reportNo} label="Copy report no." />
            <ReportQrButton
              reportNo={report.reportNo}
              verifyUrl={verifyUrl}
              qrDataUrl={qrDataUrl}
            />
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/verify?reportNo=${encodeURIComponent(report.reportNo)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink aria-hidden />
                Verification page
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Client information">
            <dl className="divide-y">
              <DetailRow label="Client name">{report.clientName}</DetailRow>
              <DetailRow label="Address">{report.address}</DetailRow>
            </dl>
          </Panel>

          <Panel title="Test information">
            <dl className="divide-y">
              <DetailRow label="Test">
                <span className="flex flex-wrap items-center gap-2">
                  <CodeTag>{report.testCodeSnapshot}</CodeTag>
                  {report.testNameSnapshot}
                </span>
              </DetailRow>
              <DetailRow label="Regulation">{report.regulation}</DetailRow>
              <DetailRow label="Service description">
                {report.serviceDescription}
              </DetailRow>
              <DetailRow label="Study scope">{report.studyScope}</DetailRow>
            </dl>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Timeline">
            <div className="p-5">
              <ol>
                <TimelineItem
                  icon={CalendarClock}
                  label="Testing started"
                  date={report.testStartDate}
                />
                <TimelineItem
                  icon={CalendarRange}
                  label="Testing completed"
                  date={report.testEndDate}
                />
                <TimelineItem
                  icon={CalendarCheck2}
                  label="Final report issued"
                  date={report.finalReportDate}
                  isLast
                />
              </ol>
              <div className="mt-5 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                Testing period:{" "}
                <span className="font-medium text-foreground">
                  {duration} {duration === 1 ? "day" : "days"}
                </span>
              </div>
            </div>
          </Panel>

          <Panel title="Catalog test">
            <div className="space-y-3 p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <FlaskConical className="size-4 text-muted-foreground" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{report.test.name}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <CodeTag>{report.test.code}</CodeTag>
                    <StatusBadge active={report.test.isActive} />
                  </div>
                </div>
              </div>
              {testRenamed ? (
                <p className="text-xs text-muted-foreground">
                  The catalog entry has changed since this report was issued.
                  The report keeps the original name and code shown above.
                </p>
              ) : null}
            </div>
          </Panel>

          <Panel title="Record">
            <dl className="divide-y text-sm">
              <div className="flex items-start gap-3 px-5 py-3">
                <Hash className="mt-0.5 size-4 text-muted-foreground" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Record ID</dt>
                  <dd className="truncate font-mono text-xs">{report.id}</dd>
                </div>
              </div>
              <div className="px-5 py-3">
                <dt className="text-xs text-muted-foreground">Created</dt>
                <dd className="tabular-nums">{formatDateTime(report.createdAt)}</dd>
              </div>
              <div className="px-5 py-3">
                <dt className="text-xs text-muted-foreground">Last updated</dt>
                <dd className="tabular-nums">{formatDateTime(report.updatedAt)}</dd>
              </div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}
