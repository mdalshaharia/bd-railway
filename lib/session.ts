import { cookies } from "next/headers";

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

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();

  const response = await fetch(`${apiUrl}/api/auth/get-session`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
  });

  if (!response.ok) return null;

  const data = (await response.json()) as SessionPayload | null;
  return data;
}
