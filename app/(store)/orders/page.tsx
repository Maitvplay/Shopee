import { redirect } from "next/navigation"
import Link from "next/link"
import { Package, ArrowLeft } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatPrice, formatDate, STATUS_MAP } from "@/lib/format"

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("*, order_items(*, products(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Button variant="ghost" asChild className="mb-6 gap-2">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          กลับไปหน้าร้าน
        </Link>
      </Button>

      <h1 className="mb-8 text-2xl font-bold text-foreground">คำสั่งซื้อของคุณ</h1>

      {!orders || orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Package className="mb-4 h-16 w-16 text-muted-foreground/30" />
          <p className="mb-2 text-lg font-medium text-muted-foreground">ยังไม่มีคำสั่งซื้อ</p>
          <p className="mb-6 text-sm text-muted-foreground">เริ่มเลือกซื้อสินค้าได้เลย</p>
          <Button asChild>
            <Link href="/">ไปเลือกสินค้า</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map(order => {
            const status = STATUS_MAP[order.status] || STATUS_MAP.pending
            return (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex flex-col gap-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        <span className="font-mono text-sm text-muted-foreground">
                          {order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <Badge className={status.color}>
                          {status.label}
                        </Badge>
                      </div>
                      <span className="text-lg font-bold text-primary">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                      <span>
                        {order.order_items?.length || 0} รายการ
                      </span>
                      <span>{formatDate(order.created_at)}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
