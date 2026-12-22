import { Link } from "@tanstack/react-router";
import { Star, ShoppingBag, Eye } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatVND, discountPercent } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { useFlashSale } from "@/lib/flash-sale";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const flashItem = useFlashSale().get(product.id);
  const shownPrice = flashItem ? flashItem.sale_price : product.price;
  const shownOld = flashItem ? product.price : product.oldPrice;
  const discount = discountPercent(shownPrice, shownOld);
  const splat = `${product.slug}-${product.id}.html`;
  const stock = typeof product.stock === "number" ? product.stock : 0;
  const outOfStock = stock <= 0;
  const lowStock = !outOfStock && stock <= 5;

  return (
    <div className="group hover-lift flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Link
        to="/san-pham/$"
        params={{ _splat: splat }}
        className="relative block aspect-square overflow-hidden bg-muted"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 ${
            outOfStock ? "opacity-60 grayscale" : ""
          }`}
        />
        {flashItem && !outOfStock && (
          <span className="absolute bottom-2 left-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500 px-2 py-0.5 text-[11px] font-bold text-white shadow sm:bottom-3 sm:left-3">
            ⚡ Flash sale
          </span>
        )}
        {discount > 0 && !outOfStock && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs text-primary-foreground">
            -{discount}%
          </span>
        )}
        {product.newArrival && !outOfStock && (
          <span className="absolute right-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs text-accent-foreground">
            Mới
          </span>
        )}
        {outOfStock && (
          <span className="absolute left-2 top-2 rounded-full bg-destructive px-2 py-0.5 text-[11px] font-semibold sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs text-destructive-foreground">
            Hết hàng
          </span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
        {product.category && <p className="text-xs text-muted-foreground">{product.category}</p>}
        <Link
          to="/san-pham/$"
          params={{ _splat: splat }}
          className="mt-1 line-clamp-2 h-[2.7em] break-words text-sm font-medium leading-[1.35] text-foreground hover:text-primary"
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="ml-1">({product.reviewCount})</span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0">
          <span className="whitespace-nowrap text-[15px] font-bold text-primary sm:text-base">{formatVND(shownPrice)}</span>
          {shownOld && (
            <span className="whitespace-nowrap text-xs text-muted-foreground line-through">{formatVND(shownOld)}</span>
          )}
        </div>
        <p
          className={`mt-1 text-xs font-medium ${
            outOfStock ? "text-destructive" : lowStock ? "text-amber-600" : "text-muted-foreground"
          }`}
        >
          {outOfStock
            ? "Hết hàng"
            : lowStock
              ? `Chỉ còn ${stock} sản phẩm`
              : `Còn hàng: ${stock}`}
        </p>
        <div className="mt-3 flex gap-2">
          <Link
            to="/san-pham/$"
            params={{ _splat: splat }}
            aria-label="Xem chi tiết"
            className="flex shrink-0 items-center justify-center gap-1 rounded-lg border border-border px-2.5 py-2 text-xs font-medium transition-colors hover:bg-secondary sm:flex-1 sm:px-3"
          >
            <Eye className="h-4 w-4 sm:h-3.5 sm:w-3.5" /> <span className="hidden sm:inline">Xem</span>
          </Link>
          <button
            disabled={outOfStock}
            onClick={() => {
              add({
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.image,
                category: product.category,
                stock,
              });
              if (!outOfStock) toast.success("Đã thêm vào giỏ hàng");
            }}
            className="flex min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-primary px-2 py-2 text-xs font-medium text-primary-foreground sm:px-3 transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="hidden h-3.5 w-3.5 shrink-0 sm:block" /> {outOfStock ? "Hết" : "Thêm"}
          </button>
        </div>
      </div>
    </div>
  );
}

