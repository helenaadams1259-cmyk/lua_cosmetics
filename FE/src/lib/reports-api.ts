import { apiRequest } from "./api-client";

export type ReportPeriod = "week" | "month" | "quarter" | "year";

export type ReportRow = {
  period: string;
  start_date: string;
  orders_total: number;
  orders_completed: number;
  orders_cancelled: number;
  goods: number;
  discount: number;
  shipping: number;
  revenue: number;
  cash_vnpay: number;
  cash_cod: number;
  cash_in: number;
  refunded: number;
  flash_units: number;
  flash_revenue: number;
};

export type RevenueReport = {
  period: ReportPeriod;
  date_from: string;
  date_to: string;
  rows: ReportRow[];
  totals: Omit<ReportRow, "period" | "start_date">;
};

export const PERIOD_LABELS: Record<ReportPeriod, string> = {
  week: "Theo tuần",
  month: "Theo tháng",
  quarter: "Theo quý",
  year: "Theo năm",
};

/** Báo cáo doanh thu và dòng tiền. Không truyền ngày thì máy chủ dùng khoảng mặc định theo kỳ. */
export async function fetchRevenueReport(
  period: ReportPeriod,
  dateFrom?: string,
  dateTo?: string,
): Promise<RevenueReport> {
  const qs = new URLSearchParams({ period });
  if (dateFrom) qs.set("date_from", dateFrom);
  if (dateTo) qs.set("date_to", dateTo);
  return apiRequest<RevenueReport>(`/admin/reports/revenue?${qs.toString()}`, { auth: true });
}

/** Nhãn kỳ dễ đọc: "Tuần 05/10/2026", "Tháng 12/2026", "Quý 4/2026", "Năm 2026". */
export function periodLabel(period: ReportPeriod, key: string): string {
  if (period === "week") {
    const [y, m, d] = key.split("-");
    return `Tuần ${d}/${m}/${y}`;
  }
  if (period === "month") {
    const [y, m] = key.split("-");
    return `Tháng ${m}/${y}`;
  }
  if (period === "quarter") {
    const [y, q] = key.split("-Q");
    return `Quý ${q}/${y}`;
  }
  return `Năm ${key}`;
}
