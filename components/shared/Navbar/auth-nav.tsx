"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { isStaffRole } from "@/lib/auth-redirect";

const linkClass =
  "rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:text-[#DA924E]";

export function AuthNav() {
  const router = useRouter();
  const { data, isPending } = useSession();
  const user = data?.user;
  const role = user?.role;

  if (isPending) {
    return <span className="h-9 w-24 animate-pulse rounded-md bg-stone-200" aria-hidden />;
  }

  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/sign-in" className={linkClass}>
          Login
        </Link>
        <Link
          href="/sign-up"
          className="rounded-md px-4 py-2 text-sm font-semibold text-[#DA924E]"
        >
          Register
        </Link>
      </div>
    );
  }

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3">
      {isStaffRole(role) ? (
        <Link href="/dashboard" className={linkClass}>
          Dashboard
        </Link>
      ) : (
        <Link href="/bookings" className={linkClass}>
          My bookings
        </Link>
      )}
      <button type="button" onClick={handleSignOut} className={linkClass}>
        Sign out
      </button>
    </div>
  );
}
