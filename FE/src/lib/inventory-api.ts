import { apiRequest } from "./api-client";

export type StockStatus = "ok" | "low" | "out";
export type StockFilter = "all" | "attention" | "low" | "out";

export type InventoryItem = {
  id: number;
  name: string;
  slug: string;
  image: string;
  category: string | null;
  stock: number;
  price: number;
  low_stock_threshold: number;
  status: StockStatus;
  sold_30d: number;
  days_left: number | null;
  last_movement_at: string | null;
};

export type InventorySummary = {
  total_products: number;
  out_of_stock: number;
  low_stock: number;
  total_units: number;
  stock_value: number;
};

export type InventoryList = {
  data: InventoryItem[];
  total: number;
  maxPage: number;
  summary: InventorySummary;
};

export type MovementKind = "initial" | "receive" | "adjust" | "sale" | "cancel_return" | "reopen";

export type Movement = {
  id: number;
  product_id: number;
  product_name: string;
  kind: MovementKind;
  kind_label: string;
  quantity_change: number;
  stock_after: number;
  reason: string | null;
  order_id: number | null;
  created_by: string | null;
  created_at: string;
};

export type MovementList = { data: Movement[]; total: number; maxPage: number };

export const KIND_LABELS: Record<MovementKind, string> = {
  initial: "Nhập ban đầu",
  receive: "Nhập hàng",
  adjust: "Điều chỉnh",
  sale: "Bán hàng",
  cancel_return: "Hoàn kho (hủy đơn)",
  reopen: "Mở lại đơn",
};

export const fetchInventory = (params: { page: number; q: string; status: StockFilter; pageSize?: number }) => {
  const qs = new URLSearchParams({
    page: String(params.page),
    page_size: String(params.pageSize ?? 15),
    status: params.status,
  });
  if (params.q.trim()) qs.set("q", params.q.trim());
  return apiRequest<InventoryList>(`/admin/inventory?${qs}`, { auth: true });
};

export const fetchMovements = (params: { page: number; productId?: number | null; kind?: string }) => {
  const qs = new URLSearchParams({ page: String(params.page), page_size: "15" });
  if (params.productId) qs.set("product_id", String(params.productId));
  if (params.kind) qs.set("kind", params.kind);
  return apiRequest<MovementList>(`/admin/inventory/movements?${qs}`, { auth: true });
};

export const receiveStock = (productId: number, quantity: number, reason: string) =>
  apiRequest("/admin/inventory/receive", { method: "POST", auth: true, body: { product_id: productId, quantity, reason } });

export const adjustStock = (productId: number, newStock: number, reason: string) =>
  apiRequest("/admin/inventory/adjust", { method: "POST", auth: true, body: { product_id: productId, new_stock: newStock, reason } });

export const setLowStockThreshold = (productId: number, threshold: number) =>
  apiRequest(`/admin/inventory/${productId}/threshold`, { method: "PUT", auth: true, body: { low_stock_threshold: threshold } });
