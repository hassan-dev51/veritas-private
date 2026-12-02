"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Filter, Loader2, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string };

const selectClassName =
  "h-9 w-full appearance-none rounded-lg border border-input bg-background pr-8 pl-8 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-auto";

export function ReportsToolbar({
  testOptions,
  sortOptions,
  defaultSort,
}: {
  testOptions: Option[];
  sortOptions: Option[];
  defaultSort: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQuery = searchParams.get("q") ?? "";
  const currentTest = searchParams.get("test") ?? "";
  const currentSort = searchParams.get("sort") ?? defaultSort;

  const [query, setQuery] = useState(currentQuery);
  const lastPushedQuery = useRef(currentQuery);

  // Keep the input in sync when the URL changes externally (back/forward, reset).
  useEffect(() => {
    if (currentQuery !== lastPushedQuery.current) {
      lastPushedQuery.current = currentQuery;
      setQuery(currentQuery);
    }
  }, [currentQuery]);

  function updateParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }

    // Any filter change resets pagination.
    params.delete("page");

    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  }

  // Debounced search.
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === lastPushedQuery.current) return;

    const timeout = setTimeout(() => {
      lastPushedQuery.current = trimmed;
      updateParams({ q: trimmed || null });
    }, 350);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasFilters = Boolean(
    currentQuery || currentTest || currentSort !== defaultSort,
  );

  return (
    <div className="flex flex-col gap-3 border-b p-4 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by report no., client, test or regulation…"
          aria-label="Search reports"
          className="h-9 w-full rounded-lg border border-input bg-background pr-9 pl-9 text-sm shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {isPending ? (
          <Loader2
            className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
            aria-label="Loading"
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative">
          <Filter
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <select
            aria-label="Filter by test"
            value={currentTest}
            onChange={(event) =>
              updateParams({ test: event.target.value || null })
            }
            className={cn(selectClassName, "sm:max-w-56")}
          >
            <option value="">All tests</option>
            {testOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <ArrowUpDown
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <select
            aria-label="Sort reports"
            value={currentSort}
            onChange={(event) =>
              updateParams({
                sort:
                  event.target.value === defaultSort
                    ? null
                    : event.target.value,
              })
            }
            className={selectClassName}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => {
              lastPushedQuery.current = "";
              setQuery("");
              startTransition(() => {
                router.replace(pathname, { scroll: false });
              });
            }}
          >
            <X aria-hidden />
            Reset
          </Button>
        ) : null}
      </div>
    </div>
  );
}
