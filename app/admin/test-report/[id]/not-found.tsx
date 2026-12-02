import Link from "next/link";
import { FileX2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState, Panel } from "@/components/admin/ui";

export default function ReportNotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Panel>
        <EmptyState
          icon={FileX2}
          title="Report not found"
          description="This report doesn't exist or may have been removed."
          action={
            <Button asChild variant="outline" size="lg">
              <Link href="/admin/test-report">Back to all reports</Link>
            </Button>
          }
        />
      </Panel>
    </div>
  );
}
