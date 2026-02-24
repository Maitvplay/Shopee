"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export function AddProductDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    image_url: "",
    category: "",
    stock: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.price) {
      toast.error("กรุณากรอกชื่อสินค้าและราคา")
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("products").insert({
        name: form.name,
        description: form.description || null,
        price: Number(form.price),
        image_url: form.image_url || null,
        category: form.category || "general",
        stock: Number(form.stock) || 0,
        is_active: true,
      })

      if (error) throw error

      toast.success("เพิ่มสินค้าสำเร็จ")
      setForm({ name: "", description: "", price: "", image_url: "", category: "", stock: "" })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error("เกิดข้อผิดพลาด กรุณาลองใหม่")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          เพิ่มสินค้า
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>เพิ่มสินค้าใหม่</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="prod-name">ชื่อสินค้า *</Label>
            <Input
              id="prod-name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="prod-desc">รายละเอียด</Label>
            <Textarea
              id="prod-desc"
              rows={2}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="prod-price">ราคา (บาท) *</Label>
              <Input
                id="prod-price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="prod-stock">จำนวนคลัง</Label>
              <Input
                id="prod-stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="prod-category">หมวดหมู่</Label>
            <Input
              id="prod-category"
              placeholder="เช่น อิเล็กทรอนิกส์, แฟชั่น"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="prod-image">URL รูปภาพ</Label>
            <Input
              id="prod-image"
              type="url"
              placeholder="https://..."
              value={form.image_url}
              onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                กำลังเพิ่ม...
              </>
            ) : (
              "เพิ่มสินค้า"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
