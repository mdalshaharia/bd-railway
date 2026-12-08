import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { buildSignInPath, isAdminRole, isStaffRole } from "./auth-redirect";

const apiUrl = process.env.API_URL ?? "http://localhost:4000";

export type SessionRole = "passenger" | "operator" | "admin";

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  role?: SessionRole | null;
};

export type SessionPayload = {
  user: SessionUser;
  session: {
    id: string;
    userId: string;
  };
};

export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();

  const response = await fetch(`${apiUrl}/api/auth/get-session`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
  });

  if (!response.ok) return null;

  return (await response.json()) as SessionPayload | null;
});

export async function requireSession(nextPath?: string): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect(buildSignInPath(nextPath));
  return session;
}

export async function requireStaff(nextPath?: string): Promise<SessionPayload> {
  const session = await requireSession(nextPath);
  if (!isStaffRole(session.user.role)) redirect("/");
  return session;
}

export async function requireAdmin(nextPath?: string): Promise<SessionPayload> {
  const session = await requireSession(nextPath);
  if (!isAdminRole(session.user.role)) redirect("/dashboard");
  return session;
}
