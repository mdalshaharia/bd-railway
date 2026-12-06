import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

// Hint: SCR-004. Pass `nextPath` after wiring searchParams/Suspense.
export default function SignInPage() {
  return (
    <AuthShell
      title="Sign in"
      description="Use your passenger or staff account."
      footer={
        <p className="text-sm text-zinc-500">
          New here?{" "}
          <Link href="/sign-up" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
            Create an account
          </Link>
        </p>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
