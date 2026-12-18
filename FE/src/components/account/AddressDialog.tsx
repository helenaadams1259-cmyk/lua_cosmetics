import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api-client";
import { createAddress, updateAddress, type Address } from "@/lib/customer-api";
import { PROVINCES } from "@/lib/vn-address";
import { FormField, accountInputClass } from "./AuthCard";

type Props = {
  address?: Address | null; // có = sửa, không = thêm mới
  defaultName?: string;
  defaultPhone?: string;
  onClose: () => void;
  onSaved: (address: Address) => void;
};

export function AddressDialog({ address, defaultName = "", defaultPhone = "", onClose, onSaved }: Props) {
  const [name, setName] = useState(address?.recipient_name ?? defaultName);
  const [phone, setPhone] = useState(address?.phone ?? defaultPhone);
  const [provinceName, setProvinceName] = useState(address?.province ?? "");
  const [districtName, setDistrictName] = useState(address?.district ?? "");
  const [ward, setWard] = useState(address?.ward ?? "");
  const [street, setStreet] = useState(address?.street_address ?? "");
  const [isDefault, setIsDefault] = useState(address?.is_default ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const province = PROVINCES.find((p) => p.name === provinceName) ?? null;
  const districts = province?.districts ?? [];
  const district = districts.find((d) => d.name === districtName) ?? null;
  const wards = district?.wards ?? [];

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Vui lòng nhập họ tên người nhận";
    if (!/^0\d{9}$/.test(phone.trim())) next.phone = "Số điện thoại gồm 10 số, bắt đầu bằng 0";
    if (!provinceName) next.province = "Vui lòng chọn tỉnh/thành";
    if (!districtName) next.district = "Vui lòng chọn quận/huyện";
    if (!ward) next.ward = "Vui lòng chọn phường/xã";
    if (!street.trim()) next.street = "Vui lòng nhập số nhà, tên đường";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        recipient_name: name.trim(),
        phone: phone.trim(),
        province: provinceName,
        district: districtName,
        ward,
        street_address: street.trim(),
        is_default: isDefault,
      };
      const saved = address ? await updateAddress(address.id, payload) : await createAddress(payload);
      toast.success(address ? "Đã cập nhật địa chỉ" : "Đã thêm địa chỉ mới");
      onSaved(saved);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Không thể lưu địa chỉ. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm">
      <form
        onSubmit={onSubmit}
        noValidate
        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-card p-6 shadow-2xl"
      >
        <h2 className="text-lg font-bold">{address ? "Sửa địa chỉ" : "Thêm địa chỉ mới"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Họ tên người nhận *" error={errors.name}>
            <input className={accountInputClass(!!errors.name)} value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
          <FormField label="Số điện thoại *" error={errors.phone}>
            <input
              className={accountInputClass(!!errors.phone)}
              value={phone}
              inputMode="numeric"
              onChange={(e) => setPhone(e.target.value)}
            />
          </FormField>
        </div>
        <FormField label="Tỉnh / Thành phố *" error={errors.province}>
          <select
            className={accountInputClass(!!errors.province)}
            value={provinceName}
            onChange={(e) => {
              setProvinceName(e.target.value);
              setDistrictName("");
              setWard("");
            }}
          >
            <option value="">-- Chọn --</option>
            {PROVINCES.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Quận / Huyện *" error={errors.district}>
            <select
              className={accountInputClass(!!errors.district)}
              value={districtName}
              disabled={!province}
              onChange={(e) => {
                setDistrictName(e.target.value);
                setWard("");
              }}
            >
              <option value="">-- Chọn --</option>
              {districts.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Phường / Xã *" error={errors.ward}>
            <select
              className={accountInputClass(!!errors.ward)}
              value={ward}
              disabled={!district}
              onChange={(e) => setWard(e.target.value)}
            >
              <option value="">-- Chọn --</option>
              {wards.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <FormField label="Số nhà, tên đường *" error={errors.street}>
          <input
            className={accountInputClass(!!errors.street)}
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            placeholder="123 Nguyễn Huệ"
          />
        </FormField>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={isDefault}
            disabled={address?.is_default}
            onChange={(e) => setIsDefault(e.target.checked)}
          />
          Đặt làm địa chỉ mặc định
        </label>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-secondary">
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
          >
            {saving ? "Đang lưu..." : "Lưu địa chỉ"}
          </button>
        </div>
      </form>
    </div>
  );
}
