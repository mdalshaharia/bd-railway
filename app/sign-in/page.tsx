import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const instant = false;

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : undefined;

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
      <SignInForm nextPath={nextPath} />
    </AuthShell>
  );
}
