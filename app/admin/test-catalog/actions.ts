"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/admin";
import { createTestSchema } from "@/lib/validations/test.schema";

export type TestCatalogState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: {
    name?: string[];
    code?: string[];
    description?: string[];
  };
};

const initialState: TestCatalogState = {
  status: "idle",
  message: "",
};

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function createTestAction(
  _previousState: TestCatalogState,
  formData: FormData,
): Promise<TestCatalogState> {
  await requireAdmin();

  const parsed = createTestSchema.safeParse({
    name: getFormString(formData, "name"),
    code: getFormString(formData, "code"),
    description: getFormString(formData, "description"),
    isActive: formData.get("isActive") === "true",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.test.create({
      data: parsed.data,
    });

    revalidatePath("/admin/test-catalog");
    revalidatePath("/admin");

    return {
      ...initialState,
      status: "success",
      message: "Test added successfully.",
    };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        status: "error",
        message: "A test with this name or code already exists.",
      };
    }

    console.error("Create test error:", error);

    return {
      status: "error",
      message: "Unable to create test. Please try again.",
    };
  }
}

export type TestMutationResult =
  | { success: true; message: string }
  | {
      success: false;
      message: string;
      fieldErrors?: TestCatalogState["fieldErrors"];
    };

function isRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2025"
  );
}

function revalidateCatalog() {
  revalidatePath("/admin/test-catalog");
  revalidatePath("/admin/test-report");
  revalidatePath("/admin");
}

export async function updateTestAction(
  id: string,
  values: {
    name: string;
    code: string;
    description: string;
    isActive: boolean;
  },
): Promise<TestMutationResult> {
  await requireAdmin();

  if (typeof id !== "string" || !id) {
    return { success: false, message: "Invalid test." };
  }

  const parsed = createTestSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please correct the errors below.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    // Existing reports keep their name/code snapshots, so editing is safe.
    await prisma.test.update({
      where: { id },
      data: parsed.data,
    });

    revalidateCatalog();

    return { success: true, message: "Test updated successfully." };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        success: false,
        message: "Another test already uses this name or code.",
      };
    }

    if (isRecordNotFoundError(error)) {
      return { success: false, message: "This test no longer exists." };
    }

    console.error("Update test error:", error);

    return {
      success: false,
      message: "Unable to update test. Please try again.",
    };
  }
}

export async function deleteTestAction(
  id: string,
): Promise<TestMutationResult> {
  await requireAdmin();

  if (typeof id !== "string" || !id) {
    return { success: false, message: "Invalid test." };
  }

  try {
    const reportCount = await prisma.testReport.count({
      where: { testId: id },
    });

    if (reportCount > 0) {
      return {
        success: false,
        message: `This test has ${reportCount} report${reportCount === 1 ? "" : "s"} issued against it and cannot be deleted. Mark it inactive instead.`,
      };
    }

    await prisma.test.delete({ where: { id } });

    revalidateCatalog();

    return { success: true, message: "Test deleted." };
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      revalidateCatalog();
      return { success: false, message: "This test was already deleted." };
    }

    // Foreign key violation: a report was created in the meantime.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error.code === "P2003" || error.code === "P2014")
    ) {
      return {
        success: false,
        message:
          "This test has reports issued against it and cannot be deleted. Mark it inactive instead.",
      };
    }

    console.error("Delete test error:", error);

    return {
      success: false,
      message: "Unable to delete test. Please try again.",
    };
  }
}
