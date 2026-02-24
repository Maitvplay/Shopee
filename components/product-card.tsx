"use client"

import Image from "next/image"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/components/cart-provider"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/lib/types"
import { toast } from "sonner"

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const outOfStock = product.stock <= 0

  return (
    <Card className="group overflow-hidden border-border transition-shadow hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            ไม่มีรูปภาพ
          </div>
        )}
        <Badge
          variant="secondary"
          className="absolute left-3 top-3 bg-card/90 text-foreground backdrop-blur"
        >
          {product.category}
        </Badge>
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
            <Badge variant="destructive" className="text-sm">สินค้าหมด</Badge>
          </div>
        )}
      </div>
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="flex-1">
          <h3 className="text-balance font-semibold leading-snug text-foreground">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-lg font-bold text-primary">
            {formatPrice(product.price)}
          </span>
          <Button
            size="sm"
            disabled={outOfStock}
            onClick={() => {
              addItem(product)
              toast.success(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`)
            }}
            className="gap-1.5"
          >
            <ShoppingCart className="h-4 w-4" />
            เพิ่ม
          </Button>
        </div>
        {!outOfStock && (
          <p className="text-xs text-muted-foreground">
            เหลือ {product.stock} ชิ้น
          </p>
        )}
      </CardContent>
    </Card>
  )
}
