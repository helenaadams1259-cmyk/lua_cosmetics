import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-client";
import {
  deleteAddress,
  fetchAddresses,
  formatAddress,
  setDefaultAddress,
  type Address,
} from "@/lib/customer-api";
import { useCustomerAuth } from "@/lib/customer-auth";
import { AddressDialog } from "./AddressDialog";

export const ADDRESSES_KEY = ["addresses"] as const;

export function AddressBook() {
  const { user } = useCustomerAuth();
  const queryClient = useQueryClient();
  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ADDRESSES_KEY,
    queryFn: fetchAddresses,
    enabled: Boolean(user),
  });
  const [editing, setEditing] = useState<Address | null>(null);
  const [open, setOpen] = useState(false);

  const reload = () => queryClient.invalidateQueries({ queryKey: ADDRESSES_KEY });

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      toast.success(success);
      reload();
    } catch (error) {
      toast.error(apiErrorMessage(error, "Thao tác thất bại. Vui lòng thử lại."));
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Địa chỉ giao hàng</h2>
          <p className="mt-1 text-sm text-muted-foreground">Địa chỉ mặc định được chọn sẵn ở bước thanh toán.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Thêm địa chỉ
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Đang tải địa chỉ...</p>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          <MapPin className="mx-auto mb-2 h-6 w-6" />
          Bạn chưa lưu địa chỉ nào. Thêm địa chỉ để đặt hàng nhanh hơn.
        </div>
      ) : (
        <ul className="space-y-3">
          {addresses.map((a) => (
            <li key={a.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{a.recipient_name}</p>
                <span className="text-sm text-muted-foreground">· {a.phone}</span>
                {a.is_default && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">Mặc định</span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{formatAddress(a)}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
                <button
                  type="button"
                  className="text-primary hover:underline"
                  onClick={() => {
                    setEditing(a);
                    setOpen(true);
                  }}
                >
                  Sửa
                </button>
                {!a.is_default && (
                  <>
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => run(() => setDefaultAddress(a.id), "Đã đặt làm địa chỉ mặc định")}
                    >
                      Đặt mặc định
                    </button>
                    <button
                      type="button"
                      className="text-destructive hover:underline"
                      onClick={() => {
                        if (window.confirm("Xóa địa chỉ này?")) run(() => deleteAddress(a.id), "Đã xóa địa chỉ");
                      }}
                    >
                      Xóa
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <AddressDialog
          address={editing}
          defaultName={user?.name}
          defaultPhone={user?.phone ?? ""}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            reload();
          }}
        />
      )}
    </div>
  );
}
