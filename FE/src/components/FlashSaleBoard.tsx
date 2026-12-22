import { Link } from "@tanstack/react-router";
import { Zap, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import { formatVND, discountPercent } from "@/lib/format";
import { PLACEHOLDER_PRODUCT_IMAGE } from "@/lib/products-api";
import { pad2, splitTime, useCountdown, useFlashSale } from "@/lib/flash-sale";
import type { FlashItem } from "@/lib/flash-sale-api";

function Clock({ seconds, tone = "light" }: { seconds: number; tone?: "light" | "dark" }) {
  const t = splitTime(seconds);
  const cells: [string, string][] = [
    ...(t.days > 0 ? ([[String(t.days), "ngày"]] as [string, string][]) : []),
    [pad2(t.hours), "giờ"],
    [pad2(t.minutes), "phút"],
    [pad2(t.seconds), "giây"],
  ];
  const box = tone === "light" ? "bg-white/20 text-white" : "bg-foreground text-background";
  return (
    <div className="flex items-center gap-1.5" aria-label="Đồng hồ đếm ngược">
      {cells.map(([v, label]) => (
        <div key={label} className={`grid min-w-[2.9rem] place-items-center rounded-lg px-2 py-1.5 text-center backdrop-blur ${box}`}>
          <span className="text-lg font-bold leading-none tabular-nums">{v}</span>
          <span className="mt-0.5 text-[10px] opacity-80">{label}</span>
        </div>
      ))}
    </div>
  );
}

function FlashCard({ item, loggedIn }: { item: FlashItem; loggedIn: boolean }) {
  const used = loggedIn && item.my_remaining === 0;
  const { add } = useCart();
  const total = item.sold + item.remaining;
  const percent = total > 0 ? Math.min(100, Math.round((item.sold / total) * 100)) : 100;
  const soldOut = !item.available;
  const off = used ? (item.list_price ? discountPercent(item.original_price, item.list_price) : 0) : discountPercent(item.sale_price, item.original_price);
  const splat = `${item.slug}-${item.product_id}.html`;
  return (
    <div className="hover-lift flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card shadow-sm">
      <Link to="/san-pham/$" params={{ _splat: splat }} className="relative block aspect-square overflow-hidden bg-muted">
        <img
          src={item.image || PLACEHOLDER_PRODUCT_IMAGE}
          alt={item.name}
          loading="lazy"
          className={`h-full w-full object-cover ${soldOut || used ? "opacity-60 grayscale" : ""}`}
        />
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">-{off}%</span>
        )}
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-xs font-semibold text-white">Đã hết suất</span>
        )}
        {used && !soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-xs font-semibold text-white">Bạn đã hết lượt</span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-3">
        <Link
          to="/san-pham/$"
          params={{ _splat: splat }}
          className="line-clamp-2 h-[2.7em] break-words text-xs font-medium leading-[1.35] hover:text-primary sm:text-sm"
        >
          {item.name}
        </Link>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          {used ? (
            <>
              <span className="whitespace-nowrap text-base font-bold text-primary">{formatVND(item.original_price)}</span>
              {item.list_price ? (
                <span className="whitespace-nowrap text-xs text-muted-foreground line-through">{formatVND(item.list_price)}</span>
              ) : null}
            </>
          ) : (
            <>
              <span className="whitespace-nowrap text-base font-bold text-red-600">{formatVND(item.sale_price)}</span>
              <span className="whitespace-nowrap text-xs text-muted-foreground line-through">{formatVND(item.original_price)}</span>
            </>
          )}
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-500" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {soldOut ? "Đã bán hết" : `Đã bán ${item.sold} · còn ${item.remaining} suất`}
        </p>
        {item.limit_per_customer > 0 && !soldOut && (
          <p className="text-[11px] text-muted-foreground">Tối đa {item.limit_per_customer} sản phẩm mỗi khách</p>
        )}
        <div className="flex-1" />
        {!loggedIn && !soldOut && (
          <Link to="/dang-nhap" className="mt-3 block text-center text-[11px] font-semibold text-red-600 underline">
            Đăng nhập để mua giá flash
          </Link>
        )}
        <button
          disabled={soldOut}
          onClick={() => {
            // Giỏ luôn lưu giá thường, giá flash được áp khi hiển thị và chốt ở máy chủ
            const ok = add(
              {
                id: String(item.product_id),
                slug: item.slug,
                name: item.name,
                price: item.original_price,
                image: item.image || PLACEHOLDER_PRODUCT_IMAGE,
                stock: item.stock,
              },
              1,
            );
            if (ok) toast.success("Đã thêm vào giỏ hàng");
          }}
          className={`${loggedIn ? "mt-3" : "mt-1.5"} flex items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <ShoppingBag className="hidden h-3.5 w-3.5 sm:block" /> {soldOut ? "Hết suất" : loggedIn && !used ? "Mua ngay giá sốc" : "Thêm vào giỏ (giá thường)"}
        </button>
      </div>
    </div>
  );
}

/**
 * Khối flash sale. variant="home": hiện tối đa 4 sản phẩm kèm liên kết xem tất cả, ẩn hẳn khi không có chương trình.
 * variant="page": hiện đủ sản phẩm và thông báo khi chưa có chương trình.
 */
export function FlashSaleBoard({ variant }: { variant: "home" | "page" }) {
  const { active, upcoming, fetchedAt, isLoading, loggedIn } = useFlashSale();
  const left = useCountdown(active?.seconds_left, fetchedAt);
  const until = useCountdown(upcoming?.seconds_until, fetchedAt);

  if (isLoading) return variant === "page" ? <p className="py-10 text-center text-sm text-muted-foreground">Đang tải flash sale...</p> : null;

  if (!active) {
    if (variant === "home" && !upcoming) return null;
    return (
      <section className={variant === "home" ? "mx-auto max-w-7xl px-4 pt-12 md:px-6" : ""}>
        <div className="rounded-3xl border border-dashed border-border bg-card p-8 text-center">
          <Zap className="mx-auto h-8 w-8 text-red-500" />
          {upcoming ? (
            <>
              <h2 className="mt-2 text-xl font-bold">Sắp diễn ra: {upcoming.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Bắt đầu sau</p>
              <div className="mt-3 flex justify-center"><Clock seconds={until} tone="dark" /></div>
            </>
          ) : (
            <>
              <h2 className="mt-2 text-xl font-bold">Hiện chưa có chương trình flash sale</h2>
              <p className="mt-1 text-sm text-muted-foreground">Bạn quay lại sau nhé, ưu đãi mới sẽ sớm được cập nhật.</p>
              <Link to="/san-pham" className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
                Xem tất cả sản phẩm
              </Link>
            </>
          )}
        </div>
      </section>
    );
  }

  const items = variant === "home" ? active.items.slice(0, 4) : active.items;
  return (
    <section className={variant === "home" ? "mx-auto max-w-7xl px-4 pt-12 md:px-6" : ""}>
      <div className="rounded-3xl bg-gradient-to-r from-red-600 to-orange-500 p-5 md:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-white">
            <Zap className="h-8 w-8 fill-white" />
            <div>
              <h2 className="text-2xl font-bold">{active.name}</h2>
              <p className="text-sm opacity-90">Kết thúc sau</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Clock seconds={left} />
            {variant === "home" && (
              <Link to="/flash-sale" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-white/90">
                Xem tất cả →
              </Link>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {items.map((it) => (
            <FlashCard key={it.product_id} item={it} loggedIn={loggedIn} />
          ))}
        </div>
      </div>
    </section>
  );
}
