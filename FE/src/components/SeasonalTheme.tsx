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

/** "YYYY-MM-DD HH:MM:SS" (giờ Việt Nam từ máy chủ) -> mốc thời gian; lỗi thì null */
function parseEnd(v?: string | null): number | null {
  if (!v) return null;
  const t = new Date(v.replace(" ", "T")).getTime();
  return Number.isNaN(t) ? null : t;
}

function Countdown({ end }: { end: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.floor((end - now) / 1000));
  if (left <= 0) return null;
  const parts = [
    ["ngày", Math.floor(left / 86400)],
    ["giờ", Math.floor((left % 86400) / 3600)],
    ["phút", Math.floor((left % 3600) / 60)],
    ["giây", left % 60],
  ] as const;
  return (
    <span className="ml-3 inline-flex items-center gap-1 align-middle">
      <span className="hidden opacity-90 sm:inline">Kết thúc sau</span>
      {parts.map(([label, v]) => (
        <span key={label} className="inline-flex items-baseline gap-0.5 rounded bg-white/95 px-1.5 py-0.5 text-[11px] font-bold leading-none text-primary">
          {String(v).padStart(2, "0")}
          <span className="text-[9px] font-medium">{label}</span>
        </span>
      ))}
    </span>
  );
}

/** Quả châu treo hai bên lề (chỉ hiện trên màn hình rộng, nơi còn khoảng trống ngoài nội dung) */
function SideBaubles({ side }: { side: "left" | "right" }) {
  const items = [
    { x: 22, len: 60, r: 17, c: "#c0392b" },
    { x: 78, len: 110, r: 14, c: "#1f7a4d" },
    { x: 46, len: 170, r: 19, c: "#d4a62a" },
  ];
  return (
    <svg
      className={`xmas-side pointer-events-none absolute top-[150px] z-10 hidden h-[260px] w-[110px] min-[1500px]:block ${side === "left" ? "left-2" : "right-2"}`}
      viewBox="0 0 110 260"
      aria-hidden="true"
    >
      {items.map((it, i) => (
        <g key={i} className="bauble" style={{ transformOrigin: `${it.x}px 0px`, animationDelay: `${i * -0.9}s` }}>
          <line x1={it.x} y1="0" x2={it.x} y2={it.len} stroke="#9aa5a0" strokeWidth="1.2" />
          <rect x={it.x - 4} y={it.len} width="8" height="6" rx="1.5" fill="#caa84a" />
          <circle cx={it.x} cy={it.len + 6 + it.r} r={it.r} fill={it.c} />
          <ellipse cx={it.x - it.r * 0.35} cy={it.len + 6 + it.r * 0.6} rx={it.r * 0.22} ry={it.r * 0.35} fill="#ffffff" opacity="0.45" />
          <path
            d={`M${it.x - it.r} ${it.len + 6 + it.r} Q${it.x} ${it.len + 6 + it.r + it.r * 0.5} ${it.x + it.r} ${it.len + 6 + it.r}`}
            stroke="#ffffff"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            fill="none"
          />
        </g>
      ))}
    </svg>
  );
}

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
  const end = parseEnd(theme.ends_at);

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
        <div className="notice-strip px-4 py-2 text-center text-xs font-medium text-primary-foreground sm:text-sm">
          {notice}
          {end !== null && theme.theme_key === "christmas" && <Countdown end={end} />}
        </div>
      )}
      {theme.theme_key === "christmas" && (
        <>
          <SideBaubles side="left" />
          <SideBaubles side="right" />
        </>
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
