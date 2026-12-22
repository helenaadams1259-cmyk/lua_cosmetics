import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { apiErrorMessage } from "@/lib/api-client";
import { formatVND } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { fetchProducts, type ApiProduct } from "@/lib/products-api";
import {
  deleteFlashSale,
  fetchAdminFlashSales,
  saveFlashSale,
  type AdminFlashSale,
} from "@/lib/flash-sale-api";
import { Loader2, Pencil, Plus, Trash2, X, Zap } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/flash-sale")({
  component: FlashSaleAdminPage,
});

const inputCls = "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500";

type Row = { product_id: number; name: string; price: number; sale_price: string; quota: string; limit: string; sold: number };
type Form = { id: number | null; name: string; starts_at: string; ends_at: string; is_active: boolean; rows: Row[] };

const toLocalInput = (s: string) => s.replace(" ", "T").slice(0, 16);
const fmtDateTime = (s: string) => {
  const [d, t] = s.split(" ");
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y} ${t.slice(0, 5)}`;
};

function statusOf(s: AdminFlashSale): { label: string; cls: string } {
  if (!s.is_active) return { label: "Đã tắt", cls: "bg-slate-100 text-slate-600" };
  if (s.seconds_left <= 0) return { label: "Đã kết thúc", cls: "bg-slate-100 text-slate-600" };
  if (s.seconds_until > 0) return { label: "Sắp diễn ra", cls: "bg-amber-100 text-amber-700" };
  return { label: "Đang chạy", cls: "bg-emerald-100 text-emerald-700" };
}

const emptyForm = (): Form => ({ id: null, name: "", starts_at: "", ends_at: "", is_active: true, rows: [] });

function FlashSaleAdminPage() {
  const [sales, setSales] = useState<AdminFlashSale[] | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<AdminFlashSale | null>(null);

  const load = async () => {
    try {
      setSales(await fetchAdminFlashSales());
    } catch (err) {
      toast.error(apiErrorMessage(err, "Không tải được danh sách flash sale"));
      setSales([]);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const openEdit = (s: AdminFlashSale) =>
    setForm({
      id: s.id,
      name: s.name,
      starts_at: toLocalInput(s.starts_at),
      ends_at: toLocalInput(s.ends_at),
      is_active: !!s.is_active,
      rows: s.items.map((it) => ({
        product_id: it.product_id,
        name: it.name,
        price: it.original_price,
        sale_price: String(it.sale_price),
        quota: String(it.quota),
        limit: String(it.limit_per_customer),
        sold: it.sold,
      })),
    });

  const submit = async () => {
    if (!form) return;
    if (!form.name.trim()) return toast.error("Cần nhập tên chương trình");
    if (!form.starts_at || !form.ends_at) return toast.error("Cần chọn thời gian bắt đầu và kết thúc");
    if (form.rows.length === 0) return toast.error("Cần chọn ít nhất một sản phẩm");
    const items = [];
    for (const r of form.rows) {
      const sale = Number(r.sale_price);
      const quota = Number(r.quota);
      const limit = Number(r.limit || 0);
      if (!Number.isInteger(sale) || sale <= 0 || sale >= r.price)
        return toast.error(`"${r.name}": giá flash phải nhỏ hơn giá hiện tại (${formatVND(r.price)})`);
      if (!Number.isInteger(quota) || quota < 1) return toast.error(`"${r.name}": hạn mức phải từ 1 trở lên`);
      if (quota < r.sold) return toast.error(`"${r.name}": hạn mức không được nhỏ hơn số đã bán (${r.sold})`);
      if (!Number.isInteger(limit) || limit < 0) return toast.error(`"${r.name}": giới hạn mỗi khách không hợp lệ`);
      items.push({ product_id: r.product_id, sale_price: sale, quota, limit_per_customer: limit });
    }
    setSaving(true);
    try {
      await saveFlashSale(form.id, {
        name: form.name.trim(),
        starts_at: form.starts_at,
        ends_at: form.ends_at,
        is_active: form.is_active ? 1 : 0,
        items,
      });
      toast.success(form.id ? "Đã cập nhật chương trình" : "Đã tạo chương trình");
      setForm(null);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Không lưu được chương trình"));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteFlashSale(toDelete.id);
      toast.success("Đã xóa chương trình");
      setToDelete(null);
      await load();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Không xóa được chương trình"));
    }
  };

  return (
    <AdminShell title="Flash sale">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Mỗi thời điểm chỉ có một chương trình. Giá flash được máy chủ áp khi khách đặt hàng và tự trở về giá thường khi hết giờ hoặc hết suất.
        </p>
        <button
          onClick={() => setForm(emptyForm())}
          className="inline-flex items-center gap-2 rounded-lg bg-pink-600 px-3 py-2 text-sm font-medium text-white hover:bg-pink-700"
        >
          <Plus className="h-4 w-4" /> Tạo chương trình
        </button>
      </div>

      {sales === null ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Đang tải...
        </div>
      ) : sales.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          <Zap className="mx-auto mb-2 h-6 w-6 text-slate-400" />
          Chưa có chương trình flash sale nào.
        </div>
      ) : (
        <div className="space-y-4">
          {sales.map((s) => {
            const st = statusOf(s);
            return (
              <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{s.name}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${st.cls}`}>{st.label}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {fmtDateTime(s.starts_at)} → {fmtDateTime(s.ends_at)}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Đơn đã hoàn tất: <b>{s.completed_units}</b> sản phẩm · <b>{formatVND(s.completed_amount)}</b>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(s)} className="rounded-lg border border-slate-300 p-2 hover:bg-slate-50" aria-label="Sửa">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => setToDelete(s)} className="rounded-lg border border-slate-300 p-2 text-red-600 hover:bg-red-50" aria-label="Xóa">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-slate-500">
                      <tr>
                        <th className="py-1 pr-3">Sản phẩm</th>
                        <th className="py-1 pr-3 text-right">Giá thường</th>
                        <th className="py-1 pr-3 text-right">Giá flash</th>
                        <th className="py-1 pr-3 text-right">Đã giữ / Hạn mức</th>
                        <th className="py-1 text-right">Hoàn tất</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.items.map((it) => (
                        <tr key={it.product_id} className="border-t border-slate-100">
                          <td className="py-1.5 pr-3">{it.name}</td>
                          <td className="py-1.5 pr-3 text-right">{formatVND(it.original_price)}</td>
                          <td className="py-1.5 pr-3 text-right font-semibold text-red-600">{formatVND(it.sale_price)}</td>
                          <td className="py-1.5 pr-3 text-right">{it.sold} / {it.quota}</td>
                          <td className="py-1.5 text-right">{it.completed_units} · {formatVND(it.completed_amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={form !== null} onOpenChange={(o) => !o && !saving && setForm(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Sửa chương trình flash sale" : "Tạo chương trình flash sale"}</DialogTitle>
          </DialogHeader>
          {form && <FlashForm form={form} setForm={setForm} />}
          <DialogFooter>
            <button onClick={() => setForm(null)} disabled={saving} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
              Hủy
            </button>
            <button
              onClick={submit}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Lưu
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Xóa chương trình?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Chương trình "{toDelete?.name}" sẽ bị xóa. Các đơn đã đặt vẫn giữ nguyên giá đã bán.
          </p>
          <DialogFooter>
            <button onClick={() => setToDelete(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Hủy</button>
            <button onClick={confirmDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">Xóa</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}

function FlashForm({ form, setForm }: { form: Form; setForm: (f: Form) => void }) {
  const [q, setQ] = useState("");
  const dq = useDebouncedValue(q, 300);
  const [results, setResults] = useState<ApiProduct[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!dq.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    fetchProducts({ q: dq, pageSize: 8 })
      .then((r) => !cancelled && setResults(r.data))
      .catch(() => !cancelled && setResults([]))
      .finally(() => !cancelled && setSearching(false));
    return () => {
      cancelled = true;
    };
  }, [dq]);

  const addProduct = (p: ApiProduct) => {
    if (form.rows.some((r) => r.product_id === p.id)) return toast.error("Sản phẩm này đã có trong chương trình");
    setForm({
      ...form,
      rows: [
        ...form.rows,
        { product_id: p.id, name: p.name, price: Number(p.price), sale_price: "", quota: "10", limit: "2", sold: 0 },
      ],
    });
    setQ("");
    setResults([]);
  };
  const patchRow = (id: number, patch: Partial<Row>) =>
    setForm({ ...form, rows: form.rows.map((r) => (r.product_id === id ? { ...r, ...patch } : r)) });

  return (
    <div className="space-y-4">
      <label className="block text-sm">
        Tên chương trình
        <input className={inputCls + " mt-1 w-full"} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ví dụ: Flash sale Giáng sinh" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Bắt đầu (giờ Việt Nam)
          <input type="datetime-local" className={inputCls + " mt-1 w-full"} value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
        </label>
        <label className="block text-sm">
          Kết thúc (giờ Việt Nam)
          <input type="datetime-local" className={inputCls + " mt-1 w-full"} value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
        Bật chương trình
      </label>

      <div>
        <p className="mb-1 text-sm font-medium">Sản phẩm tham gia</p>
        <div className="relative">
          <input className={inputCls + " w-full"} placeholder="Gõ tên sản phẩm để thêm..." value={q} onChange={(e) => setQ(e.target.value)} />
          {(results.length > 0 || searching) && (
            <div className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
              {searching && <p className="px-3 py-2 text-xs text-slate-500">Đang tìm...</p>}
              {results.map((p) => (
                <button key={p.id} onClick={() => addProduct(p)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50">
                  <span className="line-clamp-1">{p.name}</span>
                  <span className="shrink-0 text-xs text-slate-500">{formatVND(Number(p.price))}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {form.rows.length > 0 && (
          <div className="mt-3 space-y-2">
            {form.rows.map((r) => (
              <div key={r.product_id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{r.name}</p>
                  <button
                    onClick={() => setForm({ ...form, rows: form.rows.filter((x) => x.product_id !== r.product_id) })}
                    className="text-slate-400 hover:text-red-600"
                    aria-label="Gỡ sản phẩm"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-500">Giá hiện tại {formatVND(r.price)}{r.sold > 0 ? ` · đã giữ ${r.sold} suất` : ""}</p>
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                  <label>
                    Giá flash (₫)
                    <input type="number" min={1} className={inputCls + " mt-1 w-full"} value={r.sale_price} onChange={(e) => patchRow(r.product_id, { sale_price: e.target.value })} />
                  </label>
                  <label>
                    Hạn mức (suất)
                    <input type="number" min={1} className={inputCls + " mt-1 w-full"} value={r.quota} onChange={(e) => patchRow(r.product_id, { quota: e.target.value })} />
                  </label>
                  <label>
                    Tối đa mỗi khách (0 = không giới hạn)
                    <input type="number" min={0} className={inputCls + " mt-1 w-full"} value={r.limit} onChange={(e) => patchRow(r.product_id, { limit: e.target.value })} />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
