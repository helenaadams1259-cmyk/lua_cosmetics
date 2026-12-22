import { apiRequest } from "./api-client";

export type FlashItem = {
  product_id: number;
  name: string;
  slug: string;
  image: string;
  original_price: number;
  /** Giá niêm yết gạch ngang của sản phẩm (nếu có). */
  list_price?: number | null;
  sale_price: number;
  sold: number;
  remaining: number;
  limit_per_customer: number;
  /** Số suất flash khách đăng nhập còn được mua (null = không giới hạn hoặc chưa đăng nhập). */
  my_remaining?: number | null;
  stock: number;
  available: boolean;
};

export type FlashSale = {
  id: number;
  name: string;
  starts_at: string;
  ends_at: string;
  seconds_left: number;
  seconds_until: number;
  items: FlashItem[];
};

export type FlashActiveResponse = { active: FlashSale | null; upcoming: FlashSale | null };

export const fetchActiveFlashSale = () => apiRequest<FlashActiveResponse>("/flash-sales/active", { auth: "customer" });

/* ---------- quản trị ---------- */

export type AdminFlashItem = FlashItem & {
  quota: number;
  completed_units: number;
  completed_amount: number;
};

export type AdminFlashSale = Omit<FlashSale, "items"> & {
  is_active: number;
  items: AdminFlashItem[];
  completed_units: number;
  completed_amount: number;
};

export type FlashSalePayload = {
  name: string;
  starts_at: string;
  ends_at: string;
  is_active: number;
  items: { product_id: number; sale_price: number; quota: number; limit_per_customer: number }[];
};

export const fetchAdminFlashSales = () => apiRequest<AdminFlashSale[]>("/admin/flash-sales", { auth: true });

export const saveFlashSale = (id: number | null, payload: FlashSalePayload) =>
  apiRequest<AdminFlashSale>(id ? `/admin/flash-sales/${id}` : "/admin/flash-sales", {
    method: id ? "PUT" : "POST",
    auth: true,
    body: payload,
  });

export const deleteFlashSale = (id: number) =>
  apiRequest(`/admin/flash-sales/${id}`, { method: "DELETE", auth: true });
