import { createFileRoute } from "@tanstack/react-router";
import { FlashSaleBoard } from "@/components/FlashSaleBoard";

export const Route = createFileRoute("/flash-sale")({
  head: () => ({ meta: [{ title: "Flash sale · Lụa Cosmetics" }] }),
  component: FlashSalePage,
});

function FlashSalePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <FlashSaleBoard variant="page" />
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Số suất có hạn. Giá flash sale được áp dụng khi đặt hàng và có thể kết thúc sớm nếu hết suất.
      </p>
    </div>
  );
}
