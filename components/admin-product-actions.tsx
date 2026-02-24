"use client"

import { useRouter } from "next/navigation"
import { MoreHorizontal, Eye, EyeOff, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import type { Product } from "@/lib/types"

export function AdminProductActions({ product }: { product: Product }) {
  const router = useRouter()

  const toggleActive = async () => {
    const supabase = createClient()
    const { error } = await supabase
      .from("products")
      .update({ is_active: !product.is_active })
      .eq("id", product.id)

    if (error) {
      toast.error("เกิดข้อผิดพลาด")
      return
    }
    toast.success(product.is_active ? "ปิดการขายแล้ว" : "เปิดการขายแล้ว")
    router.refresh()
  }

  const deleteProduct = async () => {
    if (!confirm("ต้องการลบสินค้านี้ใช่หรือไม่?")) return
    const supabase = createClient()
    const { error } = await supabase.from("products").delete().eq("id", product.id)

    if (error) {
      toast.error("ไม่สามารถลบได้")
      return
    }
    toast.success("ลบสินค้าแล้ว")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">เมนูจัดการ</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={toggleActive}>
          {product.is_active ? (
            <>
              <EyeOff className="mr-2 h-4 w-4" />
              ปิดการขาย
            </>
          ) : (
            <>
              <Eye className="mr-2 h-4 w-4" />
              เปิดการขาย
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={deleteProduct} className="text-destructive focus:text-destructive">
          <Trash2 className="mr-2 h-4 w-4" />
          ลบสินค้า
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
