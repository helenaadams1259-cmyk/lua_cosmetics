import { apiRequest } from "./api-client";

export type ApiTheme = {
  id: number;
  theme_key: string;
  notice_text?: string | null;
  notice_link?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  is_active: number;
};

export type ThemePayload = {
  theme_key: string;
  notice_text: string;
  notice_link: string;
  starts_at: string;
  ends_at: string;
  is_active: number;
};

export const THEME_LABELS: Record<string, string> = {
  christmas: "Giáng sinh",
};

/** Chủ đề đang hiệu lực (công khai). Không có thì trả về null. */
export async function fetchActiveTheme(): Promise<ApiTheme | null> {
  const res = await apiRequest<unknown>("/theme");
  return res && typeof res === "object" ? (res as ApiTheme) : null;
}

export async function fetchAdminThemes(): Promise<ApiTheme[]> {
  const res = await apiRequest<unknown>("/admin/themes", { auth: true });
  return Array.isArray(res) ? (res as ApiTheme[]) : [];
}

export async function createTheme(payload: ThemePayload): Promise<void> {
  await apiRequest("/admin/themes", { method: "POST", body: payload, auth: true });
}

export async function updateTheme(id: number | string, payload: ThemePayload): Promise<void> {
  await apiRequest(`/admin/themes/${id}`, { method: "PUT", body: payload, auth: true });
}

export async function deleteTheme(id: number | string): Promise<void> {
  await apiRequest(`/admin/themes/${id}`, { method: "DELETE", auth: true });
}
