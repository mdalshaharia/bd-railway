import * as React from "react";
import Link from "next/link";
import type { SessionRole } from "@/lib/session";
import { SignOutButton } from "./sign-out-button";

const links = [
  { href: "/dashboard", label: "Overview", adminOnly: false },
  { href: "/dashboard/trains", label: "Trains", adminOnly: false },
  { href: "/dashboard/bookings", label: "Bookings", adminOnly: false },
  { href: "/dashboard/users", label: "Users & roles", adminOnly: true },
];

type DashboardShellProps = {
  children: React.ReactNode;
  role?: SessionRole | null;
  userName?: string | null;
};

export function DashboardShell({ children, role, userName }: DashboardShellProps) {
  const visibleLinks = links.filter((link) => !link.adminOnly || role === "admin");

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 flex-col border-r border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950 md:flex">
        <Link href="/" className="mb-6 block font-semibold">
          BD Railway Staff
        </Link>
        <nav className="space-y-1 text-sm">
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block rounded-md px-3 py-2 hover:bg-zinc-200 dark:hover:bg-zinc-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
          {userName ? <p className="truncate font-medium">{userName}</p> : null}
          <p className="text-xs capitalize text-zinc-500">{role ?? "passenger"}</p>
          <div className="mt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
