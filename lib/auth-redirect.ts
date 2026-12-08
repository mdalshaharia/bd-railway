export const SIGN_IN_PATH = "/sign-in";
export const DASHBOARD_PATH = "/dashboard";

export type RoleLike = string | null | undefined;

export function isStaffRole(role?: RoleLike): boolean {
  return role === "operator" || role === "admin";
}

export function isAdminRole(role?: RoleLike): boolean {
  return role === "admin";
}

export function resolvePostAuthPath(role?: RoleLike): string {
  return isStaffRole(role) ? DASHBOARD_PATH : "/";
}

export function buildSignInPath(nextPath?: string): string {
  if (!nextPath) return SIGN_IN_PATH;
  return `${SIGN_IN_PATH}?next=${encodeURIComponent(nextPath)}`;
}
