import { createClient } from "@/lib/supabase/server"
import { ProductGrid } from "@/components/product-grid"
import { Truck, ShieldCheck, Headphones } from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary px-4 py-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary-foreground" />
          <div className="absolute -bottom-10 right-10 h-48 w-48 rounded-full bg-primary-foreground" />
        </div>
        <div className="relative mx-auto max-w-7xl text-center">
          <h1 className="text-balance text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl">
            ช้อปง่าย สินค้าดี
            <br />
            ส่งถึงบ้านคุณ
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-primary-foreground/80">
            สินค้าคุณภาพคัดสรรมาเพื่อคุณ พร้อมจัดส่งรวดเร็วทั่วประเทศไทย
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { icon: Truck, title: "จัดส่งฟรี", desc: "สั่งซื้อครบ 1,000 บาท" },
            { icon: ShieldCheck, title: "สินค้าคุณภาพ", desc: "รับประกันทุกชิ้น" },
            { icon: Headphones, title: "บริการ 24/7", desc: "ทีมพร้อมช่วยเหลือ" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center justify-center gap-3 px-6 py-5">
              <Icon className="h-6 w-6 shrink-0 text-primary" />
              <div>
                <p className="font-semibold text-foreground">{title}</p>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="mb-2 text-2xl font-bold text-foreground">สินค้าทั้งหมด</h2>
        <p className="mb-8 text-muted-foreground">เลือกดูสินค้าตามหมวดหมู่ที่สนใจ</p>
        <ProductGrid products={products ?? []} />
      </section>
    </>
  )
}
