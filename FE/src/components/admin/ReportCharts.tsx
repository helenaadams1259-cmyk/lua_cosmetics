import { useState, type ReactElement } from "react";
import { formatVND } from "@/lib/format";
import { periodLabel, type ReportRow, type ReportPeriod } from "@/lib/reports-api";

// Màu theo bảng phân loại đã kiểm tra: xanh dương và cam cho cặp doanh thu / tiền vào,
// xanh lá và tím cho cặp VNPay / COD (cả hai cặp đều đủ độ tương phản trên nền trắng).
const C = { revenue: "#257de0", cash: "#f47230", vnpay: "#008a17", cod: "#6a4ce2" };
const AXIS = "#64748b"; // slate-500
const GRID = "#e2e8f0"; // slate-200

const W = 560;
const H = 284;
const M = { top: 12, right: 12, bottom: 58, left: 52 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;

/** Chia trục thành các mốc "tròn" (1, 2, 5 × 10^n) để số trên trục dễ đọc. */
function niceScale(max: number): { top: number; ticks: number[] } {
  if (max <= 0) return { top: 1, ticks: [0, 1] };
  const rough = max / 4;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  const step = (frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10) * pow;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  return { top, ticks };
}

function shortVND(v: number): string {
  if (v === 0) return "0";
  if (v >= 1e9) return `${+(v / 1e9).toFixed(1)} tỷ`;
  if (v >= 1e6) return `${+(v / 1e6).toFixed(v % 1e6 === 0 ? 0 : 1)} tr`;
  if (v >= 1e3) return `${+(v / 1e3).toFixed(0)}k`;
  return String(v);
}

function barPath(x: number, y: number, w: number, h: number, r = 4): string {
  // Chỉ bo hai góc phía đầu cột, chân cột nằm phẳng trên trục
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

type Series = { key: string; label: string; color: string; value: (r: ReportRow) => number };

function Legend({ series }: { series: Series[] }) {
  return (
    <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
      {series.map((s) => (
        <span key={s.key} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: s.color, printColorAdjust: "exact" }} />
          {s.label}
        </span>
      ))}
    </div>
  );
}

function BarChart({
  title,
  note,
  rows,
  period,
  series,
  stacked,
}: {
  title: string;
  note: string;
  rows: ReportRow[];
  period: ReportPeriod;
  series: Series[];
  stacked: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const totalOf = (r: ReportRow) => (stacked ? series.reduce((s, x) => s + x.value(r), 0) : Math.max(...series.map((x) => x.value(r))));
  const max = Math.max(0, ...rows.map(totalOf));
  const { top, ticks } = niceScale(max);
  const y = (v: number) => M.top + PH - (v / top) * PH;
  const slot = PW / Math.max(rows.length, 1);
  const groupW = Math.min(slot * 0.7, 96);
  const labelEvery = rows.length > 14 ? Math.ceil(rows.length / 14) : 1;
  const rotate = rows.length > 6;
  // Rút gọn nhãn trục: "Tháng 12/2026" -> "T12/2026", ngày đầu tuần "05/10/2026" -> "05/10"
  const shortLabel = (r: ReportRow) =>
    periodLabel(period, r.period)
      .replace(/^Tháng /, "T")
      .replace(/^Quý /, "Q")
      .replace(/^Tuần (\d{2}\/\d{2})\/\d{4}$/, "Tuần $1");

  return (
    <figure className="rounded-lg border border-slate-200 p-3 print:break-inside-avoid">
      <figcaption className="mb-1 text-sm font-semibold text-slate-800">{title}</figcaption>
      <Legend series={series} />
      {max <= 0 ? (
        <div className="grid h-[200px] place-items-center text-sm text-slate-500">Chưa có số liệu trong kỳ này</div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${title}. Số liệu chi tiết xem ở bảng bên dưới.`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={t === 0 ? 1.5 : 1} />
                <text x={M.left - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={AXIS}>
                  {shortVND(t)}
                </text>
              </g>
            ))}
            {rows.map((r, i) => {
              const cx = M.left + slot * i + slot / 2;
              const gx = cx - groupW / 2;
              const gap = 2; // khoảng hở nền giữa các phần chạm nhau
              let marks: ReactElement[];
              if (stacked) {
                let acc = 0;
                marks = series.map((s) => {
                  const v = s.value(r);
                  const y1 = y(acc + v);
                  const h = y(acc) - y1;
                  acc += v;
                  if (v <= 0 || h <= 0) return <g key={s.key} />;
                  return <rect key={s.key} x={gx} y={y1} width={groupW} height={Math.max(h - (acc > v ? gap : 0), 1)} fill={s.color} />;
                });
              } else {
                const bw = (groupW - gap * (series.length - 1)) / series.length;
                marks = series.map((s, k) => {
                  const v = s.value(r);
                  const h = y(0) - y(v);
                  if (v <= 0 || h <= 0) return <g key={s.key} />;
                  return <path key={s.key} d={barPath(gx + k * (bw + gap), y(v), bw, h)} fill={s.color} />;
                });
              }
              return (
                <g key={r.period}>
                  {marks}
                  {i % labelEvery === 0 && (
                    <text
                      x={cx}
                      y={H - M.bottom + 16}
                      textAnchor={rotate ? "end" : "middle"}
                      fontSize={11}
                      fill={AXIS}
                      transform={rotate ? `rotate(-35 ${cx} ${H - M.bottom + 16})` : undefined}
                    >
                      {shortLabel(r)}
                    </text>
                  )}
                  {/* Vùng chạm rộng hơn cột để dễ rê chuột */}
                  <rect
                    x={M.left + slot * i}
                    y={M.top}
                    width={slot}
                    height={PH}
                    fill="transparent"
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                  />
                </g>
              );
            })}
          </svg>
          {hover !== null && rows[hover] && (
            <div
              className="pointer-events-none absolute z-10 min-w-[170px] rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-md print:hidden"
              style={{
                left: `${((M.left + slot * hover + slot / 2) / W) * 100}%`,
                top: 0,
                transform: `translateX(${hover > rows.length / 2 ? "-105%" : "5%"})`,
              }}
            >
              <div className="mb-1 font-semibold text-slate-800">{periodLabel(period, rows[hover].period)}</div>
              {series.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <span className="inline-block h-2 w-2 rounded-sm" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <span className="font-medium text-slate-900">{formatVND(s.value(rows[hover]))}</span>
                </div>
              ))}
              {stacked && (
                <div className="mt-1 flex justify-between border-t border-slate-100 pt-1">
                  <span className="text-slate-600">Tổng</span>
                  <span className="font-semibold text-slate-900">{formatVND(totalOf(rows[hover]))}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      <p className="mt-1 text-[11px] text-slate-500">{note}</p>
    </figure>
  );
}

export function ReportCharts({ rows, period }: { rows: ReportRow[]; period: ReportPeriod }) {
  if (rows.length === 0) return null;
  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-2 print:grid-cols-2">
      <BarChart
        title="Doanh thu và tiền vào theo kỳ"
        note="Doanh thu tính theo đơn hoàn tất, tiền vào theo tiền thực nhận (VNPay đã trả và COD đã giao)."
        rows={rows}
        period={period}
        stacked={false}
        series={[
          { key: "revenue", label: "Doanh thu", color: C.revenue, value: (r) => r.revenue },
          { key: "cash_in", label: "Tiền vào", color: C.cash, value: (r) => r.cash_in },
        ]}
      />
      <BarChart
        title="Cơ cấu tiền vào theo kênh thanh toán"
        note="Mỗi cột là tổng tiền vào của kỳ, chia theo VNPay và COD."
        rows={rows}
        period={period}
        stacked
        series={[
          { key: "vnpay", label: "VNPay đã trả", color: C.vnpay, value: (r) => r.cash_vnpay },
          { key: "cod", label: "COD đã giao", color: C.cod, value: (r) => r.cash_cod },
        ]}
      />
    </div>
  );
}
