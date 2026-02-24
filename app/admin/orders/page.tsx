import { createClient } from "@/lib/supabase/server"
import { formatPrice, formatDate, STATUS_MAP } from "@/lib/format"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AdminOrderActions } from "@/components/admin-order-actions"

export default async function AdminOrdersPage() {
  const supabase = await createClient()
  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(count)")
    .order("created_at", { ascending: false })

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">จัดการคำสั่งซื้อ</h1>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>หมายเลข</TableHead>
              <TableHead>ผู้สั่ง</TableHead>
              <TableHead className="text-right">ยอดรวม</TableHead>
              <TableHead>สถานะ</TableHead>
              <TableHead>วันที่สั่ง</TableHead>
              <TableHead className="text-right">จัดการ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders && orders.length > 0 ? (
              orders.map(order => {
                const status = STATUS_MAP[order.status] || STATUS_MAP.pending
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-sm text-foreground">
                      {order.id.slice(0, 8).toUpperCase()}
                    </TableCell>
                    <TableCell className="text-foreground">
                      {order.shipping_name || "N/A"}
                    </TableCell>
                    <TableCell className="text-right font-medium text-foreground">
                      {formatPrice(order.total)}
                    </TableCell>
                    <TableCell>
                      <Badge className={status.color}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(order.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <AdminOrderActions orderId={order.id} currentStatus={order.status} paymentSlipUrl={order.payment_slip_url} />
                    </TableCell>
                  </TableRow>
                )
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  ยังไม่มีคำสั่งซื้อ
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
