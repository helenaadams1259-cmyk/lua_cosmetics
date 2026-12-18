import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { FormField, accountInputClass } from "@/components/account/AuthCard";
import { apiErrorMessage } from "@/lib/api-client";
import { updateAccount, type Account } from "@/lib/customer-api";
import { useCustomerAuth } from "@/lib/customer-auth";
import { AddressBook } from "@/components/account/AddressBook";

export const Route = createFileRoute("/tai-khoan/")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useCustomerAuth();
  if (!user) return null;
  return <ProfileForm key={user.id} user={user} />;
}

function ProfileForm({ user }: { user: Account }) {
  const { setUser } = useCustomerAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Vui lòng nhập họ và tên";
    if (!/^0\d{9}$/.test(phone.trim())) next.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const updated = await updateAccount({
        name: name.trim(),
        phone: phone.trim(),
        // giữ nguyên địa chỉ cũ trong hồ sơ (địa chỉ giao hàng nay quản lý ở Sổ địa chỉ)
        province: user.province ?? "",
        district: user.district ?? "",
        ward: user.ward ?? "",
        street_address: user.street_address ?? "",
      });
      setUser(updated);
      toast.success("Đã lưu thông tin tài khoản");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Không thể lưu thông tin. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <h1 className="text-2xl font-bold">Thông tin tài khoản</h1>

      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">Thông tin cá nhân</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Họ và tên *" error={errors.name}>
            <input
              name="name"
              className={accountInputClass(!!errors.name)}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </FormField>
          <FormField label="Số điện thoại *" error={errors.phone}>
            <input
              name="phone"
              className={accountInputClass(!!errors.phone)}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="numeric"
            />
          </FormField>
          <FormField label="Email">
            <input name="email" className={accountInputClass()} value={user.email ?? ""} disabled />
            <p className="mt-1 text-xs text-muted-foreground">Email dùng để đăng nhập và nhận liên kết đặt lại mật khẩu.</p>
          </FormField>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-70"
        >
          {saving && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
          )}
          Lưu thay đổi
        </button>
      </div>
    </form>
    <AddressBook />
    </div>
  );
}
