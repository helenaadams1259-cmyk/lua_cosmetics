import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAuthToken } from "@/lib/auth-api";
import { apiErrorMessage } from "@/lib/api-client";
import { isValidImageFile } from "@/lib/upload-service";
import {
  fetchAdminBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  type ApiBanner,
  type BannerPayload,
} from "@/lib/banners-api";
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

export const Route = createFileRoute("/admin/banners")({
  component: BannersPage,
});

// "2026-12-24 08:00:00" (từ máy chủ) -> "2026-12-24T08:00" (ô datetime-local)
const toInput = (v?: string | null) => (v ? v.replace(" ", "T").slice(0, 16) : "");
// So sánh theo giờ Việt Nam: máy chủ trả chuỗi không kèm múi giờ nên so chuỗi với "bây giờ" theo giờ máy người dùng.
const nowLocal = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:00`;
};

function statusOf(b: ApiBanner): { label: string; cls: string } {
  if (!b.is_active) return { label: "Đã tắt", cls: "bg-slate-100 text-slate-600" };
  const now = nowLocal();
  if (b.starts_at && b.starts_at > now) return { label: "Chưa tới giờ", cls: "bg-amber-100 text-amber-700" };
  if (b.ends_at && b.ends_at < now) return { label: "Đã hết hạn", cls: "bg-red-100 text-red-700" };
  return { label: "Đang hiển thị", cls: "bg-green-100 text-green-700" };
}

function BannersPage() {
  const navigate = useNavigate();
  const [banners, setBanners] = useState<ApiBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ApiBanner | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ApiBanner | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setBanners(await fetchAdminBanners());
    } catch {
      toast.error("Không thể tải danh sách banner.");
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
      await deleteBanner(deleting.id);
      toast.success("Xóa banner thành công.");
      setDeleting(null);
      await load();
    } catch {
      toast.error("Xóa banner thất bại.");
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <AdminShell title="Quản lý banner">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-slate-600">
            Banner hiển thị ở đầu trang chủ, tự bật và tắt theo ngày bắt đầu và kết thúc.
          </p>
          <button
            onClick={() => setCreating(true)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Thêm banner
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ảnh</th>
                <th className="px-4 py-3">Tiêu đề</th>
                <th className="px-4 py-3">Thời gian hiển thị</th>
                <th className="px-4 py-3">Thứ tự</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-6 w-6 animate-spin text-pink-600" />
                      <span>Đang tải banner...</span>
                    </div>
                  </td>
                </tr>
              ) : banners.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Chưa có banner nào
                  </td>
                </tr>
              ) : (
                banners.map((b) => {
                  const st = statusOf(b);
                  return (
                    <tr key={b.id} className="border-t border-slate-100 hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <img src={b.image_url ?? ""} alt="" className="h-12 w-24 rounded-md object-cover" />
                      </td>
                      <td className="px-4 py-3 font-medium">{b.title}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div>Từ: {b.starts_at ? b.starts_at.slice(0, 16) : "Ngay lập tức"}</div>
                        <div>Đến: {b.ends_at ? b.ends_at.slice(0, 16) : "Không giới hạn"}</div>
                      </td>
                      <td className="px-4 py-3">{b.sort_order}</td>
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

      <BannerFormDialog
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
            <AlertDialogTitle>Xác nhận xóa banner</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa banner <strong>{deleting?.title}</strong>?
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

const chipCls =
  "rounded-full border border-slate-300 px-2.5 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40";
const inputCls =
  "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100";

const OUT_W = 1680;
const OUT_H = 600; // tỉ lệ 2.8:1 (khớp khung banner trang chủ)
const MAX_SOURCE_MB = 12;

function BannerFormDialog({
  open,
  mode,
  initial,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: "create" | "edit";
  initial: ApiBanner | null;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const linkRef = useRef<HTMLInputElement>(null);
  const [nameFilter, setNameFilter] = useState("");
  const setLink = (v: string) => {
    if (linkRef.current) linkRef.current.value = v;
  };
  const [source, setSource] = useState<"file" | "url">("file");
  const [urlValue, setUrlValue] = useState("");
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [fx, setFx] = useState(50);
  const [fy, setFy] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [cropped, setCropped] = useState("");
  const [urlSize, setUrlSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    setSource(initial && !initial.uploaded && initial.image_url ? "url" : "file");
    setUrlValue(initial && !initial.uploaded ? (initial.image_url ?? "") : "");
    setImg(null);
    setFx(50);
    setFy(50);
    setZoom(1);
    setCropped("");
    setUrlSize(null);
  }, [initial, open]);

  // Cắt vùng nhìn thấy theo đúng khung 2.8:1 rồi nén JPG chất lượng cao
  const geometry = img
    ? (() => {
        const scale = Math.max(OUT_W / img.naturalWidth, OUT_H / img.naturalHeight) * zoom;
        const vw = OUT_W / scale;
        const vh = OUT_H / scale;
        return { vw, vh, sx: (img.naturalWidth - vw) * (fx / 100), sy: (img.naturalHeight - vh) * (fy / 100) };
      })()
    : null;

  useEffect(() => {
    if (!img || !geometry) {
      setCropped("");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = OUT_W;
    canvas.height = OUT_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, geometry.sx, geometry.sy, geometry.vw, geometry.vh, 0, 0, OUT_W, OUT_H);
    setCropped(canvas.toDataURL("image/jpeg", 0.9));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, fx, fy, zoom]);

  const onPickFile = (file: File | undefined) => {
    if (!file) return;
    if (!isValidImageFile(file)) {
      toast.error("Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    if (file.size > MAX_SOURCE_MB * 1024 * 1024) {
      toast.error(`Ảnh quá lớn (tối đa ${MAX_SOURCE_MB} MB).`);
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      setImg(image);
      setFx(50);
      setFy(50);
      setZoom(1);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      toast.error("Không đọc được ảnh này.");
    };
    image.src = url;
  };

  // Nạp lại ảnh đang lưu để chỉnh vị trí / phóng to (ảnh đã lưu là bản đã cắt, nên chỉ cắt thêm được bên trong nó)
  const onEditCurrent = async () => {
    if (!initial?.image_url) return;
    try {
      const res = await fetch(initial.image_url, { cache: "reload" });
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(url);
        setImg(image);
        setFx(50);
        setFy(50);
        setZoom(1);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        toast.error("Không đọc được ảnh hiện tại.");
      };
      image.src = url;
    } catch {
      toast.error("Không tải được ảnh hiện tại để chỉnh. Hãy chọn lại ảnh gốc từ máy.");
    }
  };

  const lowRes = geometry ? geometry.vw < 1100 : false;
  const urlRatio = urlSize ? urlSize.w / urlSize.h : null;
  const urlOk = urlSize !== null && urlRatio !== null && urlRatio >= 2.5 && urlRatio <= 3.1 && urlSize.w >= 1000;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !submitting && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "edit" ? "Chỉnh sửa banner" : "Thêm banner"}</DialogTitle>
        </DialogHeader>
        <form
          key={initial?.id ?? "new"}
          onSubmit={async (e) => {
            e.preventDefault();
            if (submitting) return;
            const fd = new FormData(e.currentTarget);
            const payload: BannerPayload = {
              title: String(fd.get("title") || "").trim(),
              link_url: String(fd.get("link_url") || "").trim(),
              starts_at: String(fd.get("starts_at") || ""),
              ends_at: String(fd.get("ends_at") || ""),
              sort_order: Number(fd.get("sort_order") || 0) || 0,
              is_active: fd.get("is_active") === "on" ? 1 : 0,
            };
            if (!payload.title) {
              toast.error("Vui lòng nhập tiêu đề.");
              return;
            }
            if (source === "file" && cropped) payload.image_data = cropped;
            else if (source === "url" && urlValue.trim()) payload.image_url = urlValue.trim();
            else if (mode === "create") {
              toast.error("Vui lòng chọn ảnh từ máy hoặc nhập đường dẫn ảnh.");
              return;
            }
            setSubmitting(true);
            try {
              if (mode === "edit" && initial) {
                await updateBanner(initial.id, payload);
                toast.success("Cập nhật banner thành công.");
              } else {
                await createBanner(payload);
                toast.success("Thêm banner thành công.");
              }
              await onSaved();
            } catch (err) {
              toast.error(apiErrorMessage(err, mode === "edit" ? "Cập nhật banner thất bại." : "Thêm banner thất bại."));
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-3"
        >
          <fieldset disabled={submitting} className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Tiêu đề</label>
              <input name="title" defaultValue={initial?.title ?? ""} required className={inputCls} />
            </div>

            <div>
              <div className="mb-2 flex gap-4 text-sm">
                <label className="flex items-center gap-1.5">
                  <input type="radio" checked={source === "file"} onChange={() => setSource("file")} /> Tải ảnh từ máy
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="radio" checked={source === "url"} onChange={() => setSource("url")} /> Dùng đường dẫn (URL)
                </label>
              </div>

              {source === "file" ? (
                <div className="space-y-2">
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={(e) => onPickFile(e.target.files?.[0])}
                    className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-pink-50 file:px-3 file:py-2 file:text-pink-700"
                  />
                  <p className="text-xs text-slate-500">
                    Chọn ảnh ngang, càng lớn càng đẹp (khuyến nghị rộng từ 1680px). Hệ thống tự cắt về tỉ lệ 2.8:1 và xuất ảnh {OUT_W}×{OUT_H}.
                  </p>
                  {img && geometry && (
                    <>
                      {cropped && <img src={cropped} alt="" className="aspect-[2.8/1] w-full rounded-lg border border-slate-200 object-cover" />}
                      <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
                        <label>
                          Vị trí ngang
                          <input type="range" min={0} max={100} value={fx} onChange={(e) => setFx(Number(e.target.value))} className="w-full" />
                        </label>
                        <label>
                          Vị trí dọc
                          <input type="range" min={0} max={100} value={fy} onChange={(e) => setFy(Number(e.target.value))} className="w-full" />
                        </label>
                        <label>
                          Phóng to
                          <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
                        </label>
                      </div>
                      <p className={"text-xs " + (lowRes ? "text-amber-700" : "text-green-700")}>
                        Ảnh gốc {img.naturalWidth}×{img.naturalHeight}.{" "}
                        {lowRes
                          ? "Vùng đã chọn nhỏ hơn 1100px nên ảnh có thể bị mờ. Hãy dùng ảnh lớn hơn hoặc giảm phóng to."
                          : "Chất lượng đạt yêu cầu."}
                      </p>
                    </>
                  )}
                  {!img && initial?.uploaded && initial.image_url && (
                    <div>
                      <p className="mb-1 text-xs text-slate-500">Ảnh hiện tại (chọn ảnh mới nếu muốn thay):</p>
                      <img src={initial.image_url} alt="" className="aspect-[2.8/1] w-full rounded-lg border border-slate-200 object-cover" />
                      <button type="button" onClick={onEditCurrent} className="mt-2 rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-100">
                        Chỉnh vị trí / phóng to ảnh này
                      </button>
                      <p className="mt-1 text-xs text-slate-500">
                        Ảnh đã lưu là bản đã cắt nên chỉ phóng to và dời trong khung hiện có. Muốn đổi khung rộng hơn, hãy chọn lại ảnh gốc từ máy.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    value={urlValue}
                    onChange={(e) => {
                      setUrlValue(e.target.value);
                      setUrlSize(null);
                    }}
                    placeholder="https://..."
                    className={inputCls}
                  />
                  <p className="text-xs text-slate-500">
                    Quy định: ảnh ngang tỉ lệ 2.8:1, tối thiểu 1000×357, khuyến nghị 1680×600.
                  </p>
                  {urlValue.trim() && (
                    <img
                      src={urlValue.trim()}
                      alt=""
                      onLoad={(e) => setUrlSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                      onError={() => setUrlSize(null)}
                      className="aspect-[2.8/1] w-full rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                  {urlSize && (
                    <p className={"text-xs " + (urlOk ? "text-green-700" : "text-amber-700")}>
                      Ảnh hiện tại: {urlSize.w}×{urlSize.h}.{" "}
                      {urlOk ? "Đạt quy định." : "Chưa đúng quy định: ảnh sẽ bị cắt hoặc mờ khi hiển thị."}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Liên kết khi bấm vào (tùy chọn)</label>
              <input ref={linkRef} name="link_url" defaultValue={initial?.link_url ?? ""} placeholder="/san-pham" className={inputCls} />
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500">Điền nhanh:</span>
                <button type="button" className={chipCls} onClick={() => setLink("/flash-sale")}>Trang flash sale</button>
                <button type="button" className={chipCls} onClick={() => setLink("/#san-pham-moi")}>Cuộn tới Sản phẩm mới</button>
                <button type="button" className={chipCls} onClick={() => setLink("/san-pham")}>Tất cả sản phẩm</button>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs">
                <span className="text-slate-500">Lọc theo tên:</span>
                <input
                  value={nameFilter}
                  onChange={(e) => setNameFilter(e.target.value)}
                  placeholder="ví dụ: Hatomugi"
                  className={inputCls + " !w-44 !py-1"}
                />
                <button
                  type="button"
                  className={chipCls}
                  disabled={!nameFilter.trim()}
                  onClick={() => setLink(`/san-pham?q=${encodeURIComponent(nameFilter.trim())}`)}
                >
                  Tạo liên kết
                </button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Bắt đầu hiển thị</label>
                <input type="datetime-local" name="starts_at" defaultValue={toInput(initial?.starts_at)} className={inputCls} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Kết thúc hiển thị</label>
                <input type="datetime-local" name="ends_at" defaultValue={toInput(initial?.ends_at)} className={inputCls} />
              </div>
            </div>
            <p className="text-xs text-slate-500">Để trống nếu muốn hiển thị ngay hoặc không giới hạn thời gian.</p>
            <div className="grid items-end gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Thứ tự (số nhỏ hiện trước)</label>
                <input type="number" name="sort_order" defaultValue={initial?.sort_order ?? 0} className={inputCls} />
              </div>
              <label className="flex items-center gap-2 pb-2 text-sm">
                <input type="checkbox" name="is_active" defaultChecked={initial ? !!initial.is_active : true} />
                Đang bật
              </label>
            </div>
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
