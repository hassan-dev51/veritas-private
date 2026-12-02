"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/auth/admin";
import {
  testReportSchema,
  type TestReportFormValues,
} from "@/lib/validations/test-report.schema";

export type ReportMutationResult =
  | { success: true; reportId: string; reportNo: string }
  | { success: false; error: string };

function hasPrismaCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

function toUtcDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function revalidateReports(id: string) {
  revalidatePath("/admin/test-report");
  revalidatePath(`/admin/test-report/${id}`);
  revalidatePath("/admin/test-catalog");
  revalidatePath("/admin");
}

export async function updateTestReport(
  id: string,
  values: TestReportFormValues,
): Promise<ReportMutationResult> {
  const admin = await getAdminUser();

  if (!admin) {
    return {
      success: false,
      error: "You are not authorized to edit test reports.",
    };
  }

  if (typeof id !== "string" || !id) {
    return { success: false, error: "Invalid report." };
  }

  const validation = testReportSchema.safeParse(values);

  if (!validation.success) {
    return {
      success: false,
      error: "Invalid form data. Please check your entries.",
    };
  }

  const data = validation.data;

  try {
    const existing = await prisma.testReport.findUnique({
      where: { id },
      select: { testId: true },
    });

    if (!existing) {
      return { success: false, error: "This report no longer exists." };
    }

    const testChanged = existing.testId !== data.testId;

    // Switching to another test requires that test to be active.
    // Keeping the current test is always allowed, even if it was deactivated.
    const test = await prisma.test.findFirst({
      where: {
        id: data.testId,
        ...(testChanged ? { isActive: true } : {}),
      },
      select: { id: true, name: true, code: true },
    });

    if (!test) {
      return {
        success: false,
        error: "Selected test was not found or is inactive.",
      };
    }

    const report = await prisma.testReport.update({
      where: { id },
      data: {
        // The report number is the public verification key and never changes.
        ...(testChanged
          ? {
              testId: test.id,
              testNameSnapshot: test.name,
              testCodeSnapshot: test.code,
            }
          : {}),

        clientName: data.clientName,
        address: data.address,

        serviceDescription: data.serviceDescription,
        regulation: data.regulation,
        studyScope: data.studyScope,

        testStartDate: toUtcDate(data.testStartDate),
        testEndDate: toUtcDate(data.testEndDate),
        finalReportDate: toUtcDate(data.finalReportDate),
      },
      select: { id: true, reportNo: true },
    });

    revalidateReports(report.id);

    return { success: true, reportId: report.id, reportNo: report.reportNo };
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) {
      return { success: false, error: "This report no longer exists." };
    }

    console.error("Update Test Report Error:", error);

    return {
      success: false,
      error: "Failed to update the test report. Please try again.",
    };
  }
}

export async function deleteTestReport(
  id: string,
): Promise<ReportMutationResult> {
  const admin = await getAdminUser();

  if (!admin) {
    return {
      success: false,
      error: "You are not authorized to delete test reports.",
    };
  }

  if (typeof id !== "string" || !id) {
    return { success: false, error: "Invalid report." };
  }

  try {
    await prisma.testReport.delete({ where: { id } });
  } catch (error) {
    if (!hasPrismaCode(error, "P2025")) {
      console.error("Delete Test Report Error:", error);

      return {
        success: false,
        error: "Failed to delete the test report. Please try again.",
      };
    }
    // Already deleted: fall through and send the user back to the list.
  }

  revalidateReports(id);

  // Redirect from the server so the deleted report's page is never re-rendered.
  redirect("/admin/test-report");
}
