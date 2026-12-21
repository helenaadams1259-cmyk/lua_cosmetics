import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fetchActiveBanners, type ApiBanner } from "@/lib/banners-api";

const AUTO_MS = 5000;

/** Banner trượt ở đầu trang chủ. Không có banner hợp lệ (hoặc lỗi mạng) thì không hiển thị gì. */
export function HomeBanner() {
  const [banners, setBanners] = useState<ApiBanner[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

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

  if (banners.length === 0) return null;
  const current = Math.min(index, banners.length - 1);
  const go = (delta: number) => setIndex((current + delta + banners.length) % banners.length);

  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-4 md:px-6 md:pt-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-2xl bg-muted md:rounded-3xl">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {banners.map((b) => {
            const img = (
              <img
                src={b.image_url ?? ""}
                alt={b.title}
                className="aspect-[16/7] w-full object-cover md:aspect-[4/1]"
                draggable={false}
              />
            );
            return (
              <div key={b.id} className="w-full shrink-0">
                {b.link_url ? (
                  <a href={b.link_url} aria-label={b.title}>
                    {img}
                  </a>
                ) : (
                  img
                )}
              </div>
            );
          })}
        </div>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Banner trước"
              className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/80 shadow hover:bg-background"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Banner sau"
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-background/80 shadow hover:bg-background"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Chuyển tới banner ${i + 1}`}
                  className={
                    "h-2 rounded-full transition-all " +
                    (i === current ? "w-6 bg-primary" : "w-2 bg-background/80")
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
