import type { SessionRole } from "./session";

export const SIGN_IN_PATH = "/sign-in";
export const DASHBOARD_PATH = "/dashboard";

export function isStaffRole(role?: SessionRole | null): boolean {
  return role === "operator" || role === "admin";
}

export function resolvePostAuthPath(role?: SessionRole | null): string {
  return isStaffRole(role) ? DASHBOARD_PATH : "/";
}

export function buildSignInPath(nextPath?: string): string {
  if (!nextPath) return SIGN_IN_PATH;
  return `${SIGN_IN_PATH}?next=${encodeURIComponent(nextPath)}`;
}
