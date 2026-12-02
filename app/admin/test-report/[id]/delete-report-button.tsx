"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { deleteTestReport } from "../actions";

export function DeleteReportButton({
  reportId,
  reportNo,
  clientName,
}: {
  reportId: string;
  reportNo: string;
  clientName: string;
}) {
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const confirmed = confirmation.trim() === reportNo;

  function handleDelete() {
    if (!confirmed) return;

    setError(null);
    startTransition(async () => {
      // On success the server action redirects to the reports list.
      const result = await deleteTestReport(reportId);

      if (!result.success) {
        setError(result.error);
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isPending) return;
        setOpen(next);
        if (!next) {
          setConfirmation("");
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <Trash2 aria-hidden />
          Delete
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleDelete();
          }}
        >
          <DialogHeader className="p-5 pr-12">
            <span className="flex size-10 items-center justify-center rounded-full bg-destructive/10">
              <Trash2 className="size-5 text-destructive" aria-hidden />
            </span>
            <DialogTitle className="mt-2 text-lg font-semibold">
              Delete this report?
            </DialogTitle>
            <DialogDescription>
              The report for{" "}
              <span className="font-medium text-foreground">{clientName}</span>{" "}
              will be permanently deleted. It will no longer pass verification
              on the public verify page. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 px-5 pb-5">
            <Label htmlFor="confirm-report-no" className="text-sm font-normal">
              Type{" "}
              <span className="font-mono font-semibold select-all">
                {reportNo}
              </span>{" "}
              to confirm
            </Label>
            <Input
              id="confirm-report-no"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="font-mono"
              disabled={isPending}
            />

            {error ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                {error}
              </p>
            ) : null}
          </div>

          <DialogFooter className="m-0">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={!confirmed || isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isPending ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Trash2 aria-hidden />
              )}
              {isPending ? "Deleting…" : "Delete report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
