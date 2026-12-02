import Link from "next/link";
import { FlaskConical, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel } from "@/components/admin/ui";
import { formatNumber } from "@/lib/format";
import { getTestCatalog } from "@/lib/services/test-report.service";

import { TestCatalogTable } from "./test-catalog-table";

export const metadata = {
  title: "Test Catalog | VeritasLab",
  description: "All laboratory tests available for reporting.",
};

export default async function TestCatalogPage() {
  const tests = await getTestCatalog();
  const activeCount = tests.filter((test) => test.isActive).length;

  const addTestButton = (
    <Button asChild size="lg">
      <Link href="/admin/test-catalog/new">
        <Plus aria-hidden />
        Add test
      </Link>
    </Button>
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageHeader
        title="Test Catalog"
        description={`${formatNumber(tests.length)} ${tests.length === 1 ? "test" : "tests"} · ${formatNumber(activeCount)} active · select a test to view, edit or delete it`}
        actions={addTestButton}
      />

      <Panel>
        {tests.length === 0 ? (
          <EmptyState
            icon={FlaskConical}
            title="No tests in the catalog"
            description="Add the tests your laboratory performs so you can issue reports against them."
            action={addTestButton}
          />
        ) : (
          <TestCatalogTable
            tests={tests.map(({ _count, ...test }) => ({
              ...test,
              reportCount: _count.reports,
            }))}
          />
        )}
      </Panel>
    </div>
  );
}
