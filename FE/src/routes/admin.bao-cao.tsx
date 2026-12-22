import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ReportCharts } from "@/components/admin/ReportCharts";
import { apiErrorMessage } from "@/lib/api-client";
import { formatVND } from "@/lib/format";
import {
  fetchRevenueReport,
  periodLabel,
  PERIOD_LABELS,
  type ReportPeriod,
  type RevenueReport,
} from "@/lib/reports-api";
import { Loader2, Printer, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/bao-cao")({
  component: ReportPage,
});

const inputCls =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500";

function fmtDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Đồng hồ nhảy từng giây khi đang Trực tiếp; khi tạm dừng thì giữ nguyên giờ lần cập nhật cuối. */
function LiveClock({ live, updatedAt }: { live: boolean; updatedAt: Date | null }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!live) return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [live]);
  const shown = live ? now : (updatedAt ?? now);
  return <>{shown.toLocaleString("vi-VN")}</>;
}

function ReportPage() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<ReportPeriod>("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState<RevenueReport | null>(null);
  const [loading, setLoading] = useState(true);

  const live = true; // luôn tự làm mới
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const reqId = useRef(0);
  const inflight = useRef(false);
  const latest = useRef({ period, from, to });
  latest.current = { period, from, to };

  // silent = làm mới ngầm (không hiện vòng xoay, không báo lỗi liên tục)
  const load = async (p = period, f = from, t = to, silent = false) => {
    if (silent && inflight.current) return;
    const id = ++reqId.current;
    inflight.current = true;
    if (!silent) setLoading(true);
    try {
      const data = await fetchRevenueReport(p, f || undefined, t || undefined);
      if (id !== reqId.current) return; // đã có yêu cầu mới hơn
      setReport(data);
      setUpdatedAt(new Date());
    } catch (err) {
      if (err instanceof Error && err.message.includes("401")) {
        navigate({ to: "/admin/login" });
        return;
      }
      if (!silent) toast.error(apiErrorMessage(err, "Không tải được báo cáo"));
    } finally {
      inflight.current = false;
      if (!silent && id === reqId.current) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tự làm mới mỗi 10 giây khi bật "Trực tiếp"; tạm dừng khi tab bị ẩn
  useEffect(() => {
    if (!live) return;
    const tick = () => {
      if (document.hidden) return;
      const c = latest.current;
      load(c.period, c.from, c.to, true);
    };
    const timer = window.setInterval(tick, 10000);
    const onVisible = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  const changePeriod = (p: ReportPeriod) => {
    setPeriod(p);
    setFrom("");
    setTo("");
    load(p, "", "");
  };

  const t = report?.totals;
  
  return (
    <AdminShell title="Báo cáo doanh thu và dòng tiền">
      {/* Khi in: ẩn thanh bên và thanh trên của trang quản trị, chỉ giữ phần báo cáo */}
      <style>{`
        @media print {
          aside, header { display: none !important; }
          body, #root { background: #fff !important; }
          main { padding: 12mm !important; overflow: visible !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { size: A4 landscape; margin: 0; } /* margin 0 để trình duyệt không in địa chỉ trang và số trang */
        }
      `}</style>

      <div className="mb-4 flex flex-wrap items-end gap-3 print:hidden">
        <div className="flex overflow-hidden rounded-lg border border-slate-300 bg-white text-sm">
          {(Object.keys(PERIOD_LABELS) as ReportPeriod[]).map((p) => (
            <button
              key={p}
              onClick={() => changePeriod(p)}
              className={
                "px-3 py-2 " + (period === p ? "bg-pink-600 text-white" : "text-slate-700 hover:bg-slate-100")
              }
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}
        </div>
        <label className="text-sm text-slate-600">
          Từ ngày
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls + " ml-2"} />
        </label>
        <label className="text-sm text-slate-600">
          Đến ngày
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls + " ml-2"} />
        </label>
        <button
          onClick={() => load()}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          <Search className="h-4 w-4" /> Xem báo cáo
        </button>
        <button
          onClick={() => window.print()}
          disabled={!report || report.rows.length === 0}
          className="ml-auto inline-flex items-center gap-2 rounded-lg bg-pink-600 px-3 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-50"
        >
          <Printer className="h-4 w-4" /> In báo cáo
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Đang tải báo cáo...
        </div>
      )}

      {!loading && report && t && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm print:border-0 print:p-0 print:shadow-none">
          <div className="mb-4 text-center">
            <div className="text-xs uppercase tracking-wide text-slate-500">Lụa Cosmetics</div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">BÁO CÁO DOANH THU VÀ DÒNG TIỀN</h2>
            <p className="text-sm text-slate-600">
              {PERIOD_LABELS[report.period]} · từ {fmtDate(report.date_from)} đến {fmtDate(report.date_to)}
            </p>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Summary label="Doanh thu" value={formatVND(t.revenue)} />
            <Summary label="Tiền vào thực nhận" value={formatVND(t.cash_in)} />
            <Summary label="Đơn hoàn tất" value={`${t.orders_completed} / ${t.orders_total}`} />
            <Summary label="Đã hoàn tiền" value={formatVND(t.refunded)} />
          </div>

          <ReportCharts rows={report.rows} period={report.period} />

          {report.rows.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">Không có đơn hàng nào trong khoảng thời gian này.</p>
          ) : (
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[900px] border-collapse text-sm print:min-w-0 print:text-[10px]">
                <thead>
                  <tr className="bg-slate-100 text-left text-slate-700">
                    <Th>Kỳ</Th>
                    <Th right>Đơn</Th>
                    <Th right>Hoàn tất</Th>
                    <Th right>Đã hủy</Th>
                    <Th right>Tiền hàng</Th>
                    <Th right>Giảm giá</Th>
                    <Th right>Phí ship</Th>
                    <Th right>Doanh thu</Th>
                    <Th right>VNPay đã trả</Th>
                    <Th right>COD đã giao</Th>
                    <Th right>Tiền vào</Th>
                    <Th right>Đã hoàn</Th>
                    <Th right>Hàng flash sale</Th>
                  </tr>
                </thead>
                <tbody>
                  {report.rows.map((r) => (
                    <tr key={r.period} className="border-b border-slate-100">
                      <Td>{periodLabel(report.period, r.period)}</Td>
                      <Td right>{r.orders_total}</Td>
                      <Td right>{r.orders_completed}</Td>
                      <Td right>{r.orders_cancelled}</Td>
                      <Td right>{formatVND(r.goods)}</Td>
                      <Td right>{formatVND(r.discount)}</Td>
                      <Td right>{formatVND(r.shipping)}</Td>
                      <Td right bold>{formatVND(r.revenue)}</Td>
                      <Td right>{formatVND(r.cash_vnpay)}</Td>
                      <Td right>{formatVND(r.cash_cod)}</Td>
                      <Td right bold>{formatVND(r.cash_in)}</Td>
                      <Td right>{formatVND(r.refunded)}</Td>
                      <Td right>{r.flash_units > 0 ? `${r.flash_units} sp · ${formatVND(r.flash_revenue)}` : "0₫"}</Td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-semibold">
                    <Td>Tổng cộng</Td>
                    <Td right>{t.orders_total}</Td>
                    <Td right>{t.orders_completed}</Td>
                    <Td right>{t.orders_cancelled}</Td>
                    <Td right>{formatVND(t.goods)}</Td>
                    <Td right>{formatVND(t.discount)}</Td>
                    <Td right>{formatVND(t.shipping)}</Td>
                    <Td right>{formatVND(t.revenue)}</Td>
                    <Td right>{formatVND(t.cash_vnpay)}</Td>
                    <Td right>{formatVND(t.cash_cod)}</Td>
                    <Td right>{formatVND(t.cash_in)}</Td>
                    <Td right>{formatVND(t.refunded)}</Td>
                    <Td right>{t.flash_units > 0 ? `${t.flash_units} sp · ${formatVND(t.flash_revenue)}` : "0₫"}</Td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-5 space-y-1 text-xs text-slate-500">
            <p className="font-medium text-slate-600">Cách tính</p>
            <p>Các số được nhóm theo ngày đặt hàng.</p>
            <p>Doanh thu = tổng thanh toán của các đơn đã hoàn tất, không tính đơn đã hủy.</p>
            <p>Tiền vào = đơn VNPay đã thanh toán + đơn COD đã giao thành công. Đơn VNPay đã hoàn tiền không còn được tính vào Tiền vào.</p>
            <p>Hàng flash sale = số sản phẩm và tiền hàng của các dòng bán theo giá flash trong đơn đã hoàn tất (đã nằm trong Doanh thu, chưa trừ ưu đãi hạng thành viên).</p>
            <p>Đã hoàn = tổng thanh toán của các đơn có trạng thái hoàn tiền, chỉ để đối chiếu.</p>
            <p className="pt-2">Số liệu tại thời điểm <LiveClock live={live} updatedAt={updatedAt} /></p>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-bold text-slate-900">{value}</div>
    </div>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return <th className={"border-b border-slate-200 px-3 py-2 font-medium print:px-1.5 print:py-1 " + (right ? "text-right" : "")}>{children}</th>;
}

function Td({ children, right, bold }: { children: React.ReactNode; right?: boolean; bold?: boolean }) {
  return <td className={"whitespace-nowrap px-3 py-2 print:px-1.5 print:py-1 " + (right ? "text-right tabular-nums " : "") + (bold ? "font-semibold" : "")}>{children}</td>;
}
