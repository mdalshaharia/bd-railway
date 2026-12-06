import * as React from "react";
import Link from "next/link";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/trains", label: "Trains" },
  { href: "/dashboard/bookings", label: "Bookings" },
  { href: "/dashboard/users", label: "Users & roles" },
];

// Hint: staff shell. Add role-aware link filtering + sign-out later.
export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 border-r border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950 md:block">
        <Link href="/" className="mb-6 block font-semibold">
          BD Railway Staff
        </Link>
        <nav className="space-y-1 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block rounded-md px-3 py-2 hover:bg-zinc-200 dark:hover:bg-zinc-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
