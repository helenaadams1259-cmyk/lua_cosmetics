import { apiRequest } from "./api-client";

const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8000").replace(/\/$/, "");

export type ApiBanner = {
  id: number;
  title: string;
  image_url?: string | null;
  uploaded?: boolean;
  link_url?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  sort_order: number;
  is_active: number;
};

export type BannerPayload = {
  title: string;
  image_url?: string; // ảnh theo URL bên ngoài
  image_data?: string; // ảnh tải từ máy (data URL, đã cắt đúng 4:1)
  link_url: string;
  starts_at: string;
  ends_at: string;
  sort_order: number;
  is_active: number;
};

// Ảnh lưu trong hệ thống được trả về dạng đường dẫn tương đối: ghép với địa chỉ backend.
function withAbsoluteImage(b: ApiBanner): ApiBanner {
  const url = b.image_url ?? "";
  return { ...b, image_url: url.startsWith("/") ? `${API_BASE}${url}` : url };
}

/** Banner đang hiệu lực (công khai, dùng cho trang chủ). */
export async function fetchActiveBanners(): Promise<ApiBanner[]> {
  const res = await apiRequest<unknown>("/banners");
  return Array.isArray(res) ? (res as ApiBanner[]).map(withAbsoluteImage) : [];
}

export async function fetchAdminBanners(): Promise<ApiBanner[]> {
  const res = await apiRequest<unknown>("/admin/banners", { auth: true });
  return Array.isArray(res) ? (res as ApiBanner[]).map(withAbsoluteImage) : [];
}

export async function createBanner(payload: BannerPayload): Promise<void> {
  await apiRequest("/admin/banners", { method: "POST", body: payload, auth: true });
}

export async function updateBanner(id: number | string, payload: BannerPayload): Promise<void> {
  await apiRequest(`/admin/banners/${id}`, { method: "PUT", body: payload, auth: true });
}

export async function deleteBanner(id: number | string): Promise<void> {
  await apiRequest(`/admin/banners/${id}`, { method: "DELETE", auth: true });
}
