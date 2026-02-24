export function formatPrice(price: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date))
}

export const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending: { label: "รอดำเนินการ", color: "bg-amber-100 text-amber-800" },
  confirmed: { label: "ยืนยันแล้ว", color: "bg-blue-100 text-blue-800" },
  shipped: { label: "จัดส่งแล้ว", color: "bg-indigo-100 text-indigo-800" },
  delivered: { label: "ส่งถึงแล้ว", color: "bg-emerald-100 text-emerald-800" },
  cancelled: { label: "ยกเลิก", color: "bg-red-100 text-red-800" },
}
