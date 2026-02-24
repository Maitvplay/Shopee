"use client"

import { useState } from "react"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import type { Product } from "@/lib/types"

const ALL_CATEGORY = "ทั้งหมด"

export function ProductGrid({ products }: { products: Product[] }) {
  const categories = [
    ALL_CATEGORY,
    ...Array.from(new Set(products.map(p => p.category))),
  ]
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY)

  const filtered =
    activeCategory === ALL_CATEGORY
      ? products
      : products.filter(p => p.category === activeCategory)

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map(cat => (
          <Button
            key={cat}
            variant={activeCategory === cat ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">
          ไม่พบสินค้าในหมวดหมู่นี้
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
