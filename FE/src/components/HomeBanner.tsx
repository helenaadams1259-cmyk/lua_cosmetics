import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fetchActiveBanners, type ApiBanner } from "@/lib/banners-api";

const AUTO_MS = 5000;
const GAP = 16; // px giữa các banner

/**
 * Banner trang chủ kiểu "carousel có lấp ló": banner đang xem nằm giữa, banner trước và sau
 * hiện một phần ở hai bên (mờ hơn, nhỏ hơn một chút), bấm vào để chuyển tới.
 * Tự trượt mỗi 5 giây, dừng khi rê chuột, vuốt ngang được trên điện thoại.
 * Không có banner hợp lệ (hoặc lỗi mạng) thì không hiển thị gì.
 */
export function HomeBanner() {
  const [banners, setBanners] = useState<ApiBanner[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchActiveBanners()
      .then((list) => {
        if (!cancelled) setBanners(list);
      })
      .catch(() => {
        if (!cancelled) setBanners([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (banners.length < 2 || paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % banners.length), AUTO_MS);
    return () => clearInterval(t);
  }, [banners.length, paused]);

  const n = banners.length;
  if (n === 0) return null;
  const current = Math.min(index, n - 1);
  const go = (delta: number) => setIndex((current + delta + n) % n);

  // Vị trí tương đối của mỗi banner so với banner giữa: ..., -1 (bên trái), 0 (giữa), 1 (bên phải), ...
  const half = Math.floor(n / 2);
  const offsetOf = (i: number) => ((i - current + n + half) % n) - half;

  return (
    <section
      className="relative select-none overflow-hidden py-4 md:py-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="relative mx-auto max-w-[1600px]">
        {/* Khung giữ chiều cao: cùng tỉ lệ với banner giữa */}
        <div className="invisible mx-auto aspect-[2.8/1] w-[94%] md:w-[74%]" />

        {banners.map((b, i) => {
          const d = offsetOf(i);
          const isCenter = d === 0;
          const visible = Math.abs(d) <= 1;
          const img = (
            <img
              src={b.image_url ?? ""}
              alt={b.title}
              className="h-full w-full object-cover"
              draggable={false}
            />
          );
          return (
            <div
              key={b.id}
              className="absolute top-0 h-full w-[94%] md:w-[74%]"
              style={{
                left: "50%",
                transform: `translateX(calc(-50% + ${d} * (100% + ${GAP}px))) scale(${isCenter ? 1 : 0.94})`,
                opacity: visible ? (isCenter ? 1 : 0.55) : 0,
                transition: "transform 600ms cubic-bezier(.22,.8,.3,1), opacity 600ms",
                pointerEvents: visible ? "auto" : "none",
                zIndex: isCenter ? 2 : 1,
              }}
              aria-hidden={!isCenter}
            >
              <div className="h-full w-full overflow-hidden rounded-2xl bg-muted shadow-lg md:rounded-3xl">
                {isCenter ? (
                  b.link_url ? (
                    <a href={b.link_url} aria-label={b.title} className="block h-full w-full">
                      {img}
                    </a>
                  ) : (
                    img
                  )
                ) : (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setIndex(i)}
                    aria-label={`Xem banner ${b.title}`}
                    className="block h-full w-full cursor-pointer"
                  >
                    {img}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Banner trước"
              className="absolute left-1 top-1/2 z-10 grid h-8 w-8 md:h-10 md:w-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 shadow-md hover:bg-background md:left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Banner sau"
              className="absolute right-1 top-1/2 z-10 grid h-8 w-8 md:h-10 md:w-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 shadow-md hover:bg-background md:right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {n > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Chuyển tới banner ${i + 1}`}
              className={
                "h-2 rounded-full transition-all " +
                (i === current ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30")
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
