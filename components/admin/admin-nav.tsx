"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FilePlus2,
  FileText,
  FlaskConical,
  LayoutDashboard,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  match: (pathname: string) => boolean;
};

const navigation: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    match: (pathname) => pathname === "/admin",
  },
  {
    label: "Test Reports",
    href: "/admin/test-report",
    icon: FileText,
    match: (pathname) =>
      pathname.startsWith("/admin/test-report") &&
      pathname !== "/admin/test-report/new",
  },
  {
    label: "Create Report",
    href: "/admin/test-report/new",
    icon: FilePlus2,
    match: (pathname) => pathname === "/admin/test-report/new",
  },
  {
    label: "Test Catalog",
    href: "/admin/test-catalog",
    icon: FlaskConical,
    match: (pathname) => pathname.startsWith("/admin/test-catalog"),
  },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin navigation"
      className="flex gap-1 overflow-x-auto p-3 md:flex-col"
    >
      {navigation.map((item) => {
        const isActive = item.match(pathname);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
