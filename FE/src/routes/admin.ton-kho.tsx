import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { apiErrorMessage } from "@/lib/api-client";
import { formatVND } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { PLACEHOLDER_PRODUCT_IMAGE } from "@/lib/products-api";
import {
  adjustStock,
  fetchInventory,
  fetchMovements,
  KIND_LABELS,
  receiveStock,
  setLowStockThreshold,
  type InventoryItem,
  type InventoryList,
  type MovementKind,
  type MovementList,
  type StockFilter,
  type StockStatus,
} from "@/lib/inventory-api";
import { AlertTriangle, ArrowDownToLine, History, Loader2, PackagePlus, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/ton-kho")({
  component: InventoryPage,
});

const inputCls = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500";

const STATUS_STYLE: Record<StockStatus, { label: string; cls: string }> = {
  ok: { label: "Còn hàng", cls: "bg-emerald-100 text-emerald-700" },
  low: { label: "Sắp hết", cls: "bg-amber-100 text-amber-700" },
  out: { label: "Hết hàng", cls: "bg-red-100 text-red-700" },
};

const KIND_STYLE: Record<MovementKind, string> = {
  initial: "bg-slate-100 text-slate-700",
  receive: "bg-emerald-100 text-emerald-700",
  adjust: "bg-blue-100 text-blue-700",
  sale: "bg-pink-100 text-pink-700",
  cancel_return: "bg-amber-100 text-amber-700",
  reopen: "bg-violet-100 text-violet-700",
};

const fmtDateTime = (s: string | null) => {
  if (!s) return "—";
  const [d, t = ""] = s.replace("T", " ").split(" ");
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y} ${t.slice(0, 5)}`;
};

function firstImage(raw: string) {
  return raw || PLACEHOLDER_PRODUCT_IMAGE;
}

type Tab = "stock" | "history";
type Dialogs =
  | { type: "receive"; item: InventoryItem }
  | { type: "adjust"; item: InventoryItem }
  | null;

function InventoryPage() {
  const [tab, setTab] = useState<Tab>("stock");
  const [filter, setFilter] = useState<StockFilter>("all");
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q, 300);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<InventoryList | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<Dialogs>(null);

  const [hPage, setHPage] = useState(1);
  const [hKind, setHKind] = useState("");
  const [hProduct, setHProduct] = useState<{ id: number; name: string } | null>(null);
  const [history, setHistory] = useState<MovementList | null>(null);
  const [hLoading, setHLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await fetchInventory({ page, q: dq, status: filter }));
    } catch (err) {
      toast.error(apiErrorMessage(err, "Không tải được tồn kho"));
    } finally {
      setLoading(false);
    }
  }, [page, dq, filter]);

  useEffect(() => {
    load();
  }, [load]);

  const loadHistory = useCallback(async () => {
    setHLoading(true);
    try {
      setHistory(await fetchMovements({ page: hPage, productId: hProduct?.id, kind: hKind }));
    } catch (err) {
      toast.error(apiErrorMessage(err, "Không tải được lịch sử kho"));
    } finally {
      setHLoading(false);
    }
  }, [hPage, hProduct, hKind]);

  useEffect(() => {
    if (tab === "history") loadHistory();
  }, [tab, loadHistory]);

  const s = data?.summary;
  const attention = (s?.low_stock ?? 0) + (s?.out_of_stock ?? 0);

  const openHistory = (it: InventoryItem) => {
    setHProduct({ id: it.id, name: it.name });
    setHKind("");
    setHPage(1);
    setTab("history");
  };

  const afterChange = async () => {
    setDialog(null);
    await load();
    if (tab === "history") await loadHistory();
  };

  return (
    <AdminShell title="Quản lý tồn kho">
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card label="Tổng sản phẩm" value={String(s?.total_products ?? "—")} />
        <Card label="Sắp hết hàng" value={String(s?.low_stock ?? "—")} tone="amber" />
        <Card label="Hết hàng" value={String(s?.out_of_stock ?? "—")} tone="red" />
        <Card label="Tổng số lượng tồn" value={s ? s.total_units.toLocaleString("vi-VN") : "—"} />
        <Card label="Giá trị tồn (theo giá bán)" value={s ? formatVND(s.stock_value) : "—"} />
      </div>

      {attention > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Có <b>{attention}</b> sản phẩm cần nhập thêm ({s?.out_of_stock ?? 0} hết hàng, {s?.low_stock ?? 0} sắp hết).
          </span>
          <button
            onClick={() => {
              setTab("stock");
              setFilter("attention");
              setPage(1);
            }}
            className="ml-auto rounded-md border border-amber-300 bg-white px-3 py-1 font-medium hover:bg-amber-100"
          >
            Xem danh sách
          </button>
        </div>
      )}

      <div className="mb-4 flex gap-1 border-b border-slate-200 text-sm">
        <TabBtn active={tab === "stock"} onClick={() => setTab("stock")} icon={<PackagePlus className="h-4 w-4" />}>
          Tồn kho hiện tại
        </TabBtn>
        <TabBtn
          active={tab === "history"}
          onClick={() => {
            setHProduct(null);
            setHPage(1);
            setTab("history");
          }}
          icon={<History className="h-4 w-4" />}
        >
          Lịch sử biến động
        </TabBtn>
      </div>

      {tab === "stock" ? (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                className={inputCls + " w-64 pl-9"}
                placeholder="Tìm tên sản phẩm..."
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="flex overflow-hidden rounded-lg border border-slate-300 bg-white text-sm">
              {(
                [
                  ["all", "Tất cả"],
                  ["attention", "Cần chú ý"],
                  ["low", "Sắp hết"],
                  ["out", "Hết hàng"],
                ] as [StockFilter, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => {
                    setFilter(k);
                    setPage(1);
                  }}
                  className={"px-3 py-2 " + (filter === k ? "bg-pink-600 text-white" : "text-slate-700 hover:bg-slate-100")}
                >
                  {label}
                </button>
              ))}
            </div>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[860px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 text-left text-slate-700">
                  <th className="px-3 py-2 font-medium">Sản phẩm</th>
                  <th className="px-3 py-2 text-right font-medium">Tồn</th>
                  <th className="px-3 py-2 font-medium">Trạng thái</th>
                  <th className="px-3 py-2 text-right font-medium">Ngưỡng cảnh báo</th>
                  <th className="px-3 py-2 text-right font-medium">Bán 30 ngày</th>
                  <th className="px-3 py-2 text-right font-medium">Đủ bán khoảng</th>
                  <th className="px-3 py-2 text-right font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((it) => {
                  const st = STATUS_STYLE[it.status];
                  return (
                    <tr key={it.id} className="border-t border-slate-100">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-3">
                          <img src={firstImage(it.image)} alt="" className="h-10 w-10 shrink-0 rounded-md bg-slate-100 object-cover" />
                          <div className="min-w-0">
                            <div className="line-clamp-2 max-w-[340px] text-slate-900">{it.name}</div>
                            <div className="text-xs text-slate-500">{it.category ?? "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right text-base font-semibold text-slate-900">{it.stock}</td>
                      <td className="px-3 py-2">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${st.cls}`}>{st.label}</span>
                      </td>
                      <td className="px-3 py-2 text-right text-slate-600">≤ {it.low_stock_threshold}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{it.sold_30d}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{it.days_left !== null ? `${it.days_left} ngày` : "—"}</td>
                      <td className="px-3 py-2">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setDialog({ type: "receive", item: it })}
                            className="inline-flex items-center gap-1 rounded-md bg-pink-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-pink-700"
                          >
                            <ArrowDownToLine className="h-3.5 w-3.5" /> Nhập hàng
                          </button>
                          <button
                            onClick={() => setDialog({ type: "adjust", item: it })}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs hover:bg-slate-50"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" /> Điều chỉnh
                          </button>
                          <button
                            onClick={() => openHistory(it)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs hover:bg-slate-50"
                          >
                            <History className="h-3.5 w-3.5" /> Lịch sử
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {data && data.data.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-slate-500">
                      Không có sản phẩm phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pager page={page} maxPage={data?.maxPage ?? 1} total={data?.total ?? 0} onPage={setPage} />
        </>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            {hProduct && (
              <span className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3 py-1 text-sm text-pink-700">
                {hProduct.name}
                <button onClick={() => { setHProduct(null); setHPage(1); }} aria-label="Bỏ lọc sản phẩm">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
            <select
              className={inputCls}
              value={hKind}
              onChange={(e) => {
                setHKind(e.target.value);
                setHPage(1);
              }}
            >
              <option value="">Tất cả loại biến động</option>
              {(Object.keys(KIND_LABELS) as MovementKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]}
                </option>
              ))}
            </select>
            {hLoading && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[820px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 text-left text-slate-700">
                  <th className="px-3 py-2 font-medium">Thời gian</th>
                  <th className="px-3 py-2 font-medium">Sản phẩm</th>
                  <th className="px-3 py-2 font-medium">Loại</th>
                  <th className="px-3 py-2 text-right font-medium">Thay đổi</th>
                  <th className="px-3 py-2 text-right font-medium">Tồn sau</th>
                  <th className="px-3 py-2 font-medium">Lý do</th>
                  <th className="px-3 py-2 font-medium">Người thực hiện</th>
                </tr>
              </thead>
              <tbody>
                {history?.data.map((m) => (
                  <tr key={m.id} className="border-t border-slate-100">
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{fmtDateTime(m.created_at)}</td>
                    <td className="px-3 py-2"><div className="line-clamp-2 max-w-[260px]">{m.product_name}</div></td>
                    <td className="px-3 py-2">
                      <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${KIND_STYLE[m.kind] ?? "bg-slate-100 text-slate-700"}`}>
                        {m.kind_label}
                      </span>
                    </td>
                    <td className={"px-3 py-2 text-right font-semibold " + (m.quantity_change > 0 ? "text-emerald-700" : "text-red-600")}>
                      {m.quantity_change > 0 ? "+" : ""}
                      {m.quantity_change}
                    </td>
                    <td className="px-3 py-2 text-right">{m.stock_after}</td>
                    <td className="px-3 py-2 text-slate-600">{m.reason ?? "—"}</td>
                    <td className="px-3 py-2 text-slate-600">{m.created_by ?? "Hệ thống"}</td>
                  </tr>
                ))}
                {history && history.data.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-slate-500">
                      Chưa có biến động kho nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pager page={hPage} maxPage={history?.maxPage ?? 1} total={history?.total ?? 0} onPage={setHPage} />
        </>
      )}

      {dialog?.type === "receive" && <ReceiveDialog item={dialog.item} onClose={() => setDialog(null)} onDone={afterChange} />}
      {dialog?.type === "adjust" && <AdjustDialog item={dialog.item} onClose={() => setDialog(null)} onDone={afterChange} />}
    </AdminShell>
  );
}

function Card({ label, value, tone }: { label: string; value: string; tone?: "amber" | "red" }) {
  const color = tone === "amber" ? "text-amber-600" : tone === "red" ? "text-red-600" : "text-slate-900";
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`mt-1 text-xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

function TabBtn({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={
        "-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2 " +
        (active ? "border-pink-600 font-medium text-pink-700" : "border-transparent text-slate-600 hover:text-slate-900")
      }
    >
      {icon}
      {children}
    </button>
  );
}

function Pager({ page, maxPage, total, onPage }: { page: number; maxPage: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
      <span>{total} mục</span>
      <div className="flex items-center gap-2">
        <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40">
          Trước
        </button>
        <span>
          {page} / {maxPage}
        </span>
        <button disabled={page >= maxPage} onClick={() => onPage(page + 1)} className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-50 disabled:opacity-40">
          Sau
        </button>
      </div>
    </div>
  );
}

function ReceiveDialog({ item, onClose, onDone }: { item: InventoryItem; onClose: () => void; onDone: () => void }) {
  const [qty, setQty] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const n = Number(qty);
  const valid = Number.isInteger(n) && n > 0;

  const submit = async () => {
    if (!valid) return toast.error("Số lượng nhập phải là số nguyên lớn hơn 0");
    setSaving(true);
    try {
      await receiveStock(item.id, n, reason.trim());
      toast.success(`Đã nhập ${n} sản phẩm, tồn mới ${item.stock + n}`);
      onDone();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Không nhập được hàng"));
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nhập hàng</DialogTitle>
          <DialogDescription className="line-clamp-2">{item.name}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <p className="text-slate-600">Tồn hiện tại: <b>{item.stock}</b></p>
          <label className="block">
            Số lượng nhập thêm
            <input autoFocus type="number" min={1} className={inputCls + " mt-1 w-full"} value={qty} onChange={(e) => setQty(e.target.value)} />
          </label>
          <label className="block">
            Ghi chú (nhà cung cấp, số phiếu nhập...)
            <input className={inputCls + " mt-1 w-full"} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={255} />
          </label>
          {valid && <p className="text-slate-600">Tồn sau khi nhập: <b>{item.stock + n}</b></p>}
        </div>
        <DialogFooter>
          <button onClick={onClose} disabled={saving} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Hủy</button>
          <button onClick={submit} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Xác nhận nhập
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AdjustDialog({ item, onClose, onDone }: { item: InventoryItem; onClose: () => void; onDone: () => void }) {
  const [stock, setStock] = useState(String(item.stock));
  const [threshold, setThreshold] = useState(String(item.low_stock_threshold));
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const newStock = Number(stock);
  const newThreshold = Number(threshold);
  const stockChanged = stock.trim() !== "" && newStock !== item.stock;
  const thresholdChanged = threshold.trim() !== "" && newThreshold !== item.low_stock_threshold;

  const submit = async () => {
    if (!Number.isInteger(newStock) || newStock < 0) return toast.error("Số lượng thực tế phải là số nguyên không âm");
    if (!Number.isInteger(newThreshold) || newThreshold < 0) return toast.error("Ngưỡng cảnh báo phải là số nguyên không âm");
    if (!stockChanged && !thresholdChanged) return toast.error("Bạn chưa thay đổi gì");
    if (stockChanged && reason.trim().length < 3) return toast.error("Cần ghi lý do điều chỉnh (kiểm kê, hàng hỏng, thất thoát...)");
    setSaving(true);
    try {
      if (stockChanged) await adjustStock(item.id, newStock, reason.trim());
      if (thresholdChanged) await setLowStockThreshold(item.id, newThreshold);
      toast.success("Đã cập nhật tồn kho");
      onDone();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Không cập nhật được tồn kho"));
      setSaving(false);
    }
  };

  const diff = stockChanged && Number.isInteger(newStock) ? newStock - item.stock : 0;

  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Điều chỉnh tồn kho</DialogTitle>
          <DialogDescription className="line-clamp-2">{item.name}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <label className="block">
            Số lượng thực tế sau kiểm kê (hiện tại {item.stock})
            <input autoFocus type="number" min={0} className={inputCls + " mt-1 w-full"} value={stock} onChange={(e) => setStock(e.target.value)} />
          </label>
          {stockChanged && (
            <p className={diff >= 0 ? "text-emerald-700" : "text-red-600"}>
              Chênh lệch: {diff > 0 ? "+" : ""}{diff}
            </p>
          )}
          <label className="block">
            Lý do điều chỉnh {stockChanged ? "(bắt buộc)" : ""}
            <input className={inputCls + " mt-1 w-full"} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={255} placeholder="Ví dụ: Kiểm kê cuối tháng, hàng hỏng vỡ" />
          </label>
          <label className="block">
            Cảnh báo "sắp hết" khi tồn nhỏ hơn hoặc bằng
            <input type="number" min={0} className={inputCls + " mt-1 w-full"} value={threshold} onChange={(e) => setThreshold(e.target.value)} />
          </label>
        </div>
        <DialogFooter>
          <button onClick={onClose} disabled={saving} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Hủy</button>
          <button onClick={submit} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Lưu
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
