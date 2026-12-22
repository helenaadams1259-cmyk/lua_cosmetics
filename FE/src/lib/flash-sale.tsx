import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCustomerAuth } from "@/lib/customer-auth";
import { fetchActiveFlashSale, type FlashItem } from "./flash-sale-api";

export const FLASH_QUERY_KEY = ["flash-sale-active"] as const;

/** Chương trình flash sale đang chạy, tự làm mới mỗi 30 giây. Giá chốt thật vẫn do máy chủ quyết định khi đặt hàng. */
export function useFlashSale() {
  const { user } = useCustomerAuth();
  const loggedIn = !!user;
  const query = useQuery({
    queryKey: [...FLASH_QUERY_KEY, loggedIn ? user.id : "guest"],
    queryFn: fetchActiveFlashSale,
    refetchInterval: 30_000,
    staleTime: 15_000,
    retry: 1,
  });
  const active = query.data?.active ?? null;
  const upcoming = query.data?.upcoming ?? null;

  const byProduct = useMemo(() => {
    const map = new Map<number, FlashItem>();
    for (const it of active?.items ?? []) map.set(it.product_id, it);
    return map;
  }, [active]);

  return {
    active,
    upcoming,
    fetchedAt: query.dataUpdatedAt,
    isLoading: query.isLoading,
    /** Khách đã đăng nhập mới được mua giá flash. */
    loggedIn,
    /** Mục flash sale còn suất của sản phẩm và khách được hưởng giá (đã đăng nhập). */
    get: (productId: string | number): FlashItem | undefined => {
      if (!loggedIn) return undefined;
      const it = byProduct.get(Number(productId));
      if (!it || it.remaining <= 0 || it.my_remaining === 0) return undefined;
      return it;
    },
    /** Khách đã dùng hết suất flash của sản phẩm này (trả về mục để hiển thị thông báo). */
    used: (productId: string | number): FlashItem | undefined => {
      if (!loggedIn) return undefined;
      const it = byProduct.get(Number(productId));
      return it && it.my_remaining === 0 ? it : undefined;
    },
    /** Mục flash sale của sản phẩm, kể cả khi khách chưa đăng nhập (chỉ để hiển thị lời mời đăng nhập). */
    peek: (productId: string | number): FlashItem | undefined => {
      const it = byProduct.get(Number(productId));
      return it && it.remaining > 0 ? it : undefined;
    },
  };
}

/** Đếm ngược theo giây dựa trên số giây còn lại do máy chủ trả (không phụ thuộc đồng hồ máy khách). */
export function useCountdown(secondsLeft: number | undefined, fetchedAt: number): number {
  const queryClient = useQueryClient();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left =
    secondsLeft === undefined ? 0 : Math.max(0, Math.round(secondsLeft - (now - fetchedAt) / 1000));
  const finished = secondsLeft !== undefined && left === 0;
  useEffect(() => {
    if (finished) queryClient.invalidateQueries({ queryKey: FLASH_QUERY_KEY });
  }, [finished, queryClient]);
  return left;
}

export function splitTime(total: number) {
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return { days, hours, minutes, seconds };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
