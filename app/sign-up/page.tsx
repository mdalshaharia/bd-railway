import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";

// Hint: SCR-005. Add server-side field validation rules once AMB-006 is resolved.
export default function SignUpPage() {
  return (
    <AuthShell
      title="Create account"
      description="Register as a passenger to book tickets."
      footer={
        <p className="text-sm text-zinc-500">
          Already registered?{" "}
          <Link href="/sign-in" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">
            Sign in
          </Link>
        </p>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
