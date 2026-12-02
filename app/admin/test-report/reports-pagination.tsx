import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

function buildHref(
  params: Record<string, string | undefined>,
  page: number,
): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "page") search.set(key, value);
  }

  if (page > 1) search.set("page", String(page));

  const queryString = search.toString();
  return queryString ? `/admin/test-report?${queryString}` : "/admin/test-report";
}

function getPageWindow(page: number, pageCount: number): (number | "gap")[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  const result: (number | "gap")[] = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) result.push("gap");
    result.push(value);
  });

  return result;
}

const itemClassName =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors";

export function ReportsPagination({
  page,
  pageCount,
  pageSize,
  total,
  params,
}: {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  params: Record<string, string | undefined>;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-medium text-foreground tabular-nums">
          {formatNumber(from)}–{formatNumber(to)}
        </span>{" "}
        of{" "}
        <span className="font-medium text-foreground tabular-nums">
          {formatNumber(total)}
        </span>{" "}
        reports
      </p>

      {pageCount > 1 ? (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          {page > 1 ? (
            <Link
              href={buildHref(params, page - 1)}
              className={cn(itemClassName, "hover:bg-muted")}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" />
            </Link>
          ) : (
            <span
              className={cn(itemClassName, "text-muted-foreground/50")}
              aria-hidden
            >
              <ChevronLeft className="size-4" />
            </span>
          )}

          {getPageWindow(page, pageCount).map((item, index) =>
            item === "gap" ? (
              <span
                key={`gap-${index}`}
                className={cn(itemClassName, "text-muted-foreground")}
              >
                …
              </span>
            ) : (
              <Link
                key={item}
                href={buildHref(params, item)}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  itemClassName,
                  "tabular-nums",
                  item === page
                    ? "border bg-background shadow-xs"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item}
              </Link>
            ),
          )}

          {page < pageCount ? (
            <Link
              href={buildHref(params, page + 1)}
              className={cn(itemClassName, "hover:bg-muted")}
              aria-label="Next page"
            >
              <ChevronRight className="size-4" />
            </Link>
          ) : (
            <span
              className={cn(itemClassName, "text-muted-foreground/50")}
              aria-hidden
            >
              <ChevronRight className="size-4" />
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
