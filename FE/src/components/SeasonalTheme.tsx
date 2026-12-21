import { useEffect, useState } from "react";
import { fetchActiveTheme, type ApiTheme } from "@/lib/theme-api";

const FLAKES = Array.from({ length: 30 }, (_, i) => {
  const star = i % 4 === 0; // 1/4 số hạt là bông tuyết 6 cánh, còn lại là hạt tròn
  return {
    star,
    left: `${(i * 3.9 + (i % 3) * 3) % 100}%`,
    size: star ? 13 + (i % 3) * 4 : 4 + (i % 4) * 2,
    duration: 9 + (i % 7) * 2,
    delay: -((i * 1.7) % 12),
    sway: 12 + (i % 5) * 6,
  };
});

/**
 * Áp chủ đề theo dịp cho trang khách: đặt data-theme lên <html> (màu sắc đổi bằng biến CSS trong styles.css),
 * hiện dòng thông báo trên cùng và tuyết rơi nhẹ. Không có chủ đề đang hiệu lực thì không làm gì cả.
 */
export function SeasonalTheme() {
  const [theme, setTheme] = useState<ApiTheme | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchActiveTheme()
      .then((t) => {
        if (!cancelled) setTheme(t);
      })
      .catch(() => {
        if (!cancelled) setTheme(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!theme) return;
    document.documentElement.dataset.theme = theme.theme_key;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  if (!theme) return null;

  const notice = theme.notice_text ? (
    theme.notice_link ? (
      <a href={theme.notice_link} className="hover:underline">
        {theme.notice_text}
      </a>
    ) : (
      theme.notice_text
    )
  ) : null;

  return (
    <>
      {notice && (
        <div className="bg-primary px-4 py-2 text-center text-xs font-medium text-primary-foreground sm:text-sm">
          {notice}
        </div>
      )}
      {theme.theme_key === "christmas" && (
        <div className="snow-layer pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
          {FLAKES.map((f, i) => (
            <span
              key={i}
              className={f.star ? "snowflake star" : "snowflake"}
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                animationDuration: f.star ? `${f.duration}s, ${f.duration * 0.8}s` : `${f.duration}s`,
                animationDelay: f.star ? `${f.delay}s, ${f.delay}s` : `${f.delay}s`,
                ["--sway" as string]: `${f.sway}px`,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
