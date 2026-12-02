"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronRight,
  FileText,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CodeTag, StatusBadge } from "@/components/admin/ui";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

import {
  deleteTestAction,
  updateTestAction,
  type TestMutationResult,
} from "./actions";

export type CatalogTest = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  reportCount: number;
};

type Mode = "view" | "edit" | "delete";

export function TestCatalogTable({ tests }: { tests: CatalogTest[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("view");

  // Read from the latest server data so the dialog reflects edits immediately.
  const selected = tests.find((test) => test.id === selectedId) ?? null;

  function openTest(id: string) {
    setSelectedId(id);
    setMode("view");
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-3 font-medium">
                Code
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Test
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right font-medium"
                title="Number of test reports issued for this test"
              >
                Reports issued
              </th>
              <th
                scope="col"
                className="hidden px-4 py-3 font-medium md:table-cell"
              >
                Added
              </th>
              <th scope="col" className="w-10 px-4 py-3">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tests.map((test) => (
              <tr
                key={test.id}
                onClick={() => openTest(test.id)}
                className="group cursor-pointer transition-colors hover:bg-muted/40"
              >
                <td className="px-4 py-3 align-top">
                  <CodeTag>{test.code}</CodeTag>
                </td>
                <td className="max-w-xl px-4 py-3 align-top">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openTest(test.id);
                    }}
                    className="text-left font-medium outline-none focus-visible:underline"
                  >
                    {test.name}
                  </button>
                  {test.description ? (
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {test.description}
                    </p>
                  ) : null}
                </td>
                <td className="px-4 py-3 align-top">
                  <StatusBadge active={test.isActive} />
                </td>
                <td className="px-4 py-3 text-right align-top font-medium tabular-nums">
                  <span
                    className={cn(
                      test.reportCount === 0 && "text-muted-foreground",
                    )}
                  >
                    {formatNumber(test.reportCount)}
                  </span>
                </td>
                <td className="hidden px-4 py-3 align-top whitespace-nowrap text-muted-foreground tabular-nums md:table-cell">
                  {formatDate(test.createdAt)}
                </td>
                <td className="px-4 py-3 align-top text-muted-foreground">
                  <ChevronRight
                    className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        {selected ? (
          <DialogContent className="gap-0 p-0 sm:max-w-lg">
            {mode === "view" ? (
              <TestDetails
                test={selected}
                onEdit={() => setMode("edit")}
                onDelete={() => setMode("delete")}
              />
            ) : mode === "edit" ? (
              <EditTestForm
                key={selected.id}
                test={selected}
                onCancel={() => setMode("view")}
                onSaved={() => setMode("view")}
              />
            ) : (
              <DeleteTestConfirm
                test={selected}
                onCancel={() => setMode("view")}
                onDeleted={() => setSelectedId(null)}
              />
            )}
          </DialogContent>
        ) : null}
      </Dialog>
    </>
  );
}

function TestDetails({
  test,
  onEdit,
  onDelete,
}: {
  test: CatalogTest;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <DialogHeader className="border-b p-5 pr-12">
        <div className="flex flex-wrap items-center gap-2">
          <CodeTag>{test.code}</CodeTag>
          <StatusBadge active={test.isActive} />
        </div>
        <DialogTitle className="text-lg font-semibold leading-snug">
          {test.name}
        </DialogTitle>
        <DialogDescription>Test catalog entry</DialogDescription>
      </DialogHeader>

      <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Description
          </p>
          <p
            className={cn(
              "mt-1.5 text-sm whitespace-pre-line",
              !test.description && "text-muted-foreground italic",
            )}
          >
            {test.description || "No description provided."}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-background shadow-xs">
              <FileText className="size-4 text-muted-foreground" aria-hidden />
            </span>
            <div>
              <p className="text-2xl font-semibold leading-none tabular-nums">
                {formatNumber(test.reportCount)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {test.reportCount === 1 ? "report" : "reports"} issued for
                this test
              </p>
            </div>
          </div>
          {test.reportCount > 0 ? (
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/test-report?test=${test.id}`}>
                View reports
                <ChevronRight aria-hidden />
              </Link>
            </Button>
          ) : null}
        </div>

        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Created</dt>
            <dd className="mt-0.5 tabular-nums">
              {formatDateTime(test.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Last updated</dt>
            <dd className="mt-0.5 tabular-nums">
              {formatDateTime(test.updatedAt)}
            </dd>
          </div>
        </dl>
      </div>

      <DialogFooter className="m-0 sm:justify-between">
        <Button variant="destructive" size="lg" onClick={onDelete}>
          <Trash2 aria-hidden />
          Delete
        </Button>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <DialogClose asChild>
            <Button variant="outline" size="lg">
              Close
            </Button>
          </DialogClose>
          <Button size="lg" onClick={onEdit}>
            <Pencil aria-hidden />
            Edit test
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}

function FieldErrors({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <>
      {errors.map((error) => (
        <p key={error} className="text-xs text-destructive">
          {error}
        </p>
      ))}
    </>
  );
}

function FormMessage({ result }: { result: TestMutationResult | null }) {
  if (!result || result.success) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {result.message}
    </p>
  );
}

function EditTestForm({
  test,
  onCancel,
  onSaved,
}: {
  test: CatalogTest;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState({
    name: test.name,
    code: test.code,
    description: test.description ?? "",
    isActive: test.isActive,
  });
  const [result, setResult] = useState<TestMutationResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const fieldErrors = result && !result.success ? result.fieldErrors : undefined;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const response = await updateTestAction(test.id, values);
      setResult(response);
      if (response.success) onSaved();
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader className="border-b p-5 pr-12">
        <DialogTitle className="text-lg font-semibold">Edit test</DialogTitle>
        <DialogDescription>
          Changes apply to future reports. Reports already issued keep the
          original name and code.
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[60vh] space-y-4 overflow-y-auto p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="edit-name">
              Test name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-name"
              value={values.name}
              maxLength={150}
              required
              autoFocus
              aria-invalid={!!fieldErrors?.name}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <FieldErrors errors={fieldErrors?.name} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-code">
              Code <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-code"
              value={values.code}
              maxLength={12}
              required
              className="font-mono"
              aria-invalid={!!fieldErrors?.code}
              onChange={(event) =>
                setValues((prev) => ({ ...prev, code: event.target.value }))
              }
            />
            <FieldErrors errors={fieldErrors?.code} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-description">Description</Label>
          <Textarea
            id="edit-description"
            value={values.description}
            rows={5}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                description: event.target.value,
              }))
            }
          />
          <FieldErrors errors={fieldErrors?.description} />
        </div>

        <label
          htmlFor="edit-active"
          className="flex cursor-pointer items-start gap-3 rounded-lg border p-3"
        >
          <input
            id="edit-active"
            type="checkbox"
            checked={values.isActive}
            onChange={(event) =>
              setValues((prev) => ({ ...prev, isActive: event.target.checked }))
            }
            className="mt-0.5 size-4 accent-primary"
          />
          <span>
            <span className="block text-sm font-medium">Active</span>
            <span className="block text-xs text-muted-foreground">
              Inactive tests can&apos;t be selected when creating new reports.
            </span>
          </span>
        </label>

        <FormMessage result={result} />
      </div>

      <DialogFooter className="m-0">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {isPending ? "Saving…" : "Save changes"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function DeleteTestConfirm({
  test,
  onCancel,
  onDeleted,
}: {
  test: CatalogTest;
  onCancel: () => void;
  onDeleted: () => void;
}) {
  const [result, setResult] = useState<TestMutationResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const hasReports = test.reportCount > 0;

  function handleDelete() {
    startTransition(async () => {
      const response = await deleteTestAction(test.id);
      setResult(response);
      if (response.success) onDeleted();
    });
  }

  return (
    <>
      <DialogHeader className="p-5 pr-12">
        <span className="flex size-10 items-center justify-center rounded-full bg-destructive/10">
          <Trash2 className="size-5 text-destructive" aria-hidden />
        </span>
        <DialogTitle className="mt-2 text-lg font-semibold">
          {hasReports ? "This test can't be deleted" : "Delete this test?"}
        </DialogTitle>
        <DialogDescription>
          {hasReports ? (
            <>
              <span className="font-medium text-foreground">{test.name}</span>{" "}
              has {formatNumber(test.reportCount)}{" "}
              {test.reportCount === 1 ? "report" : "reports"} issued against
              it. Issued reports must stay linked to their test, so it
              can&apos;t be removed. Mark it inactive instead to stop it being
              used for new reports.
            </>
          ) : (
            <>
              <span className="font-medium text-foreground">{test.name}</span>{" "}
              (<span className="font-mono">{test.code}</span>) will be
              permanently removed from the catalog. This can&apos;t be undone.
            </>
          )}
        </DialogDescription>
      </DialogHeader>

      {result && !result.success ? (
        <div className="px-5 pb-5">
          <FormMessage result={result} />
        </div>
      ) : null}

      <DialogFooter className="m-0">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onCancel}
          disabled={isPending}
        >
          {hasReports ? "Back" : "Cancel"}
        </Button>
        {!hasReports ? (
          <Button
            type="button"
            size="lg"
            onClick={handleDelete}
            disabled={isPending}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {isPending ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Trash2 aria-hidden />
            )}
            {isPending ? "Deleting…" : "Delete test"}
          </Button>
        ) : null}
      </DialogFooter>
    </>
  );
}
