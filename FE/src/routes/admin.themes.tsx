import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAuthToken } from "@/lib/auth-api";
import { apiErrorMessage } from "@/lib/api-client";
import {
  fetchAdminThemes,
  createTheme,
  updateTheme,
  deleteTheme,
  THEME_LABELS,
  type ApiTheme,
  type ThemePayload,
} from "@/lib/theme-api";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/admin/themes")({
  component: ThemesPage,
});

// "2026-12-24 08:00:00" (từ máy chủ) -> "2026-12-24T08:00" (ô datetime-local)
const toInput = (v?: string | null) => (v ? v.replace(" ", "T").slice(0, 16) : "");
// So sánh theo giờ Việt Nam: máy chủ trả chuỗi không kèm múi giờ nên so chuỗi với "bây giờ" theo giờ máy người dùng.
const nowLocal = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
};

function statusOf(b: ApiTheme): { label: string; cls: string } {
  if (!b.is_active) return { label: "Đã tắt", cls: "bg-slate-100 text-slate-600" };
  const now = nowLocal();
  if (b.starts_at && b.starts_at > now) return { label: "Chưa tới giờ", cls: "bg-amber-100 text-amber-700" };
  if (b.ends_at && b.ends_at < now) return { label: "Đã hết hạn", cls: "bg-red-100 text-red-700" };
  return { label: "Đang hiển thị", cls: "bg-green-100 text-green-700" };
}

function ThemesPage() {
  const navigate = useNavigate();
  const [banners, setBanners] = useState<ApiTheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ApiTheme | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ApiTheme | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setBanners(await fetchAdminThemes());
    } catch {
      toast.error("Không thể tải danh sách chủ đề.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getAuthToken()) {
      navigate({ to: "/admin/login" });
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const confirmDelete = async () => {
    if (!deleting || deletingBusy) return;
    setDeletingBusy(true);
    try {
      await deleteTheme(deleting.id);
      toast.success("Xóa chủ đề thành công.");
      setDeleting(null);
      await load();
    } catch {
      toast.error("Xóa chủ đề thất bại.");
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <AdminShell title="Chủ đề giao diện">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-slate-600">
            Chủ đề đổi màu, thêm dòng thông báo, mũ Noel trên logo và tuyết rơi cho trang khách. Tự bật và tắt theo ngày; hết thời gian thì trang tự về giao diện mặc định.
          </p>
          <button
            onClick={() => setCreating(true)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Thêm chủ đề
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Chủ đề</th>
                <th className="px-4 py-3">Dòng thông báo</th>
                <th className="px-4 py-3">Thời gian hiển thị</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-pink-600" />
                      <span>Đang tải chủ đề...</span>
                    </div>
                  </td>
                </tr>
              ) : banners.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Chưa có chủ đề nào
                  </td>
                </tr>
              ) : (
                banners.map((b) => {
                  const st = statusOf(b);
                  return (
                    <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-medium">{THEME_LABELS[b.theme_key] ?? b.theme_key}</td>
                      <td className="max-w-xs px-4 py-3 text-slate-600">{b.notice_text || "—"}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div>Từ: {b.starts_at ? b.starts_at.slice(0, 16) : "Ngay lập tức"}</div>
                        <div>Đến: {b.ends_at ? b.ends_at.slice(0, 16) : "Không giới hạn"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={"rounded-full px-2 py-1 text-xs font-medium " + st.cls}>{st.label}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => setEditing(b)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                            title="Sửa"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleting(b)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Xóa"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ThemeFormDialog
        open={creating || !!editing}
        mode={editing ? "edit" : "create"}
        initial={editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSaved={async () => {
          setCreating(false);
          setEditing(null);
          await load();
        }}
      />

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && !deletingBusy && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa chủ đề</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa chủ đề <strong>{deleting ? THEME_LABELS[deleting.theme_key] ?? deleting.theme_key : ""}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingBusy}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              disabled={deletingBusy}
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
            >
              {deletingBusy ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminShell>
  );
}

const inputCls =
  "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100";

function ThemeFormDialog({
  open,
  mode,
  initial,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: "create" | "edit";
  initial: ApiTheme | null;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !submitting && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "edit" ? "Chỉnh sửa chủ đề" : "Thêm chủ đề"}</DialogTitle>
        </DialogHeader>
        <form
          key={initial?.id ?? "new"}
          onSubmit={async (e) => {
            e.preventDefault();
            if (submitting) return;
            const fd = new FormData(e.currentTarget);
            const payload: ThemePayload = {
              theme_key: String(fd.get("theme_key") || "christmas"),
              notice_text: String(fd.get("notice_text") || "").trim(),
              notice_link: String(fd.get("notice_link") || "").trim(),
              starts_at: String(fd.get("starts_at") || ""),
              ends_at: String(fd.get("ends_at") || ""),
              is_active: fd.get("is_active") === "on" ? 1 : 0,
            };
            setSubmitting(true);
            try {
              if (mode === "edit" && initial) {
                await updateTheme(initial.id, payload);
                toast.success("Cập nhật chủ đề thành công.");
              } else {
                await createTheme(payload);
                toast.success("Thêm chủ đề thành công.");
              }
              await onSaved();
            } catch (err) {
              toast.error(apiErrorMessage(err, mode === "edit" ? "Cập nhật chủ đề thất bại." : "Thêm chủ đề thất bại."));
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-3"
        >
          <fieldset disabled={submitting} className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Chủ đề</label>
              <select name="theme_key" defaultValue={initial?.theme_key ?? "christmas"} className={inputCls}>
                {Object.entries(THEME_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Dòng thông báo trên cùng (tùy chọn)</label>
              <input
                name="notice_text"
                maxLength={255}
                defaultValue={initial?.notice_text ?? ""}
                placeholder="Giáng sinh an lành: ưu đãi đến hết 26/12"
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Liên kết khi bấm vào dòng thông báo (tùy chọn)</label>
              <input name="notice_link" defaultValue={initial?.notice_link ?? ""} placeholder="/san-pham" className={inputCls} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Bắt đầu</label>
                <input type="datetime-local" name="starts_at" defaultValue={toInput(initial?.starts_at)} className={inputCls} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Kết thúc</label>
                <input type="datetime-local" name="ends_at" defaultValue={toInput(initial?.ends_at)} className={inputCls} />
              </div>
            </div>
            <p className="text-xs text-slate-500">Để trống nếu muốn áp dụng ngay hoặc không giới hạn thời gian.</p>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_active" defaultChecked={initial ? !!initial.is_active : true} />
              Đang bật
            </label>
          </fieldset>
          <DialogFooter>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Đang lưu..." : "Lưu"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
