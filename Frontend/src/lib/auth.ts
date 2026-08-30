export type Role = "user" | "seller";

export const TOKEN_KEY = "scratch_token";
export const ROLE_KEY = "scratch_role";

export function saveSession(token: string, role: Role) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getRole(): Role | null {
  const role = localStorage.getItem(ROLE_KEY);
  return role === "seller" ? "seller" : role === "user" ? "user" : null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export interface CurrentUser {
  userID: string;
  emailID: string;
  role: Role;
}

function decodeToken(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(normalized)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getCurrentUser(): CurrentUser | null {
  const token = getToken();
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload) return null;
  const userID = typeof payload.userID === "string" ? payload.userID : "";
  const emailID = typeof payload.emailID === "string" ? payload.emailID : "";
  return { userID, emailID, role: getRole() ?? "user" };
}

export interface CurrentSeller {
  companyName: string;
  emailID: string;
  role: Role;
}

export function getCurrentSeller(): CurrentSeller | null {
  const token = getToken();
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload) return null;
  const companyName = typeof payload.companyName === "string" ? payload.companyName : "";
  const emailID = typeof payload.emailID === "string" ? payload.emailID : "";
  return { companyName, emailID, role: getRole() ?? "seller" };
}
