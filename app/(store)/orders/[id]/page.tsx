import { redirect, notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, MapPin, Phone, User, FileText } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatPrice, formatDate, STATUS_MAP } from "@/lib/format"
import { PaymentSlipUpload } from "@/components/payment-slip-upload"

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*, products(*))")
    .eq("id", id)
    .single()

  if (!order) {
    notFound()
  }

  const status = STATUS_MAP[order.status] || STATUS_MAP.pending

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Button variant="ghost" asChild className="mb-6 gap-2">
        <Link href="/orders">
          <ArrowLeft className="h-4 w-4" />
          กลับไปรายการคำสั่งซื้อ
        </Link>
      </Button>

      <div className="mb-8 flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-bold text-foreground">
          คำสั่งซื้อ #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <Badge className={status.color}>{status.label}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>รายการสินค้า</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                {order.order_items?.map((item: { id: string; quantity: number; price: number; products: { name: string; image_url: string | null } | null }) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {item.products?.image_url && (
                        <Image
                          src={item.products.image_url}
                          alt={item.products?.name || ""}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">{item.products?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.price)} x {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold text-foreground">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium text-foreground">รวมทั้งหมด</span>
                  <span className="text-xl font-bold text-primary">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>ข้อมูลจัดส่ง</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              {order.shipping_name && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-foreground">{order.shipping_name}</span>
                </div>
              )}
              {order.shipping_phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-foreground">{order.shipping_phone}</span>
                </div>
              )}
              {order.shipping_address && (
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="text-foreground">{order.shipping_address}</span>
                </div>
              )}
              {order.note && (
                <div className="flex items-start gap-2">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="text-foreground">{order.note}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>รายละเอียดคำสั่งซื้อ</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">วันที่สั่งซื้อ</span>
                <span className="text-foreground">{formatDate(order.created_at)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">สถานะ</span>
                <Badge className={status.color}>{status.label}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Payment Slip Upload Area */}
          {(order.status === 'pending' || order.payment_slip_url) && (
            <PaymentSlipUpload
              orderId={order.id}
              total={order.total}
              existingSlipUrl={order.payment_slip_url}
            />
          )}

        </div>
      </div>
    </div>
  )
}
