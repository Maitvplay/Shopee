"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { useCart } from "@/components/cart-provider"
import { formatPrice } from "@/lib/format"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    note: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return

    if (!form.name || !form.address || !form.phone) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน")
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        toast.error("กรุณาเข้าสู่ระบบก่อนสั่งซื้อ")
        router.push("/auth/login")
        return
      }

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          total: totalPrice,
          shipping_name: form.name,
          shipping_address: form.address,
          shipping_phone: form.phone,
          note: form.note || null,
          status: "pending",
        })
        .select()
        .single()

      if (orderError) throw orderError

      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      }))

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems)

      if (itemsError) throw itemsError

      clearCart()
      toast.success("สั่งซื้อสำเร็จ!")
      router.push(`/orders/${order.id}`)
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง")
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-24">
        <p className="mb-4 text-lg text-muted-foreground">ไม่มีสินค้าในตะกร้า</p>
        <Button asChild>
          <Link href="/">กลับไปเลือกสินค้า</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Button variant="ghost" asChild className="mb-6 gap-2">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          กลับไปหน้าร้าน
        </Link>
      </Button>

      <h1 className="mb-8 text-2xl font-bold text-foreground">สรุปคำสั่งซื้อ</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Shipping form */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>ข้อมูลจัดส่ง</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name">ชื่อผู้รับ *</Label>
                  <Input
                    id="name"
                    placeholder="ชื่อ-นามสกุล"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="phone">เบอร์โทรศัพท์ *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="0xx-xxx-xxxx"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="address">ที่อยู่จัดส่ง *</Label>
                  <Textarea
                    id="address"
                    placeholder="บ้านเลขที่ ซอย ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์"
                    rows={3}
                    value={form.address}
                    onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="note">หมายเหตุ (ถ้ามี)</Label>
                  <Textarea
                    id="note"
                    placeholder="ข้อความเพิ่มเติม..."
                    rows={2}
                    value={form.note}
                    onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>สรุปรายการ</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="flex gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                      {product.image_url && (
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatPrice(product.price)} x {quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {formatPrice(product.price * quantity)}
                    </p>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">รวมทั้งหมด</span>
                  <span className="text-xl font-bold text-primary">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      กำลังดำเนินการ...
                    </>
                  ) : (
                    "ยืนยันสั่งซื้อ"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
