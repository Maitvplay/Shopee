import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, DollarSign, TrendingUp } from "lucide-react"
import { formatPrice } from "@/lib/format"

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [
    { count: productCount },
    { data: orders },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*"),
  ])

  const totalOrders = orders?.length ?? 0
  const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0
  const pendingOrders = orders?.filter(o => o.status === "pending").length ?? 0

  const stats = [
    {
      title: "สินค้าทั้งหมด",
      value: productCount ?? 0,
      icon: Package,
      desc: "รายการในระบบ",
    },
    {
      title: "คำสั่งซื้อทั้งหมด",
      value: totalOrders,
      icon: ShoppingCart,
      desc: `${pendingOrders} รอดำเนินการ`,
    },
    {
      title: "รายได้รวม",
      value: formatPrice(totalRevenue),
      icon: DollarSign,
      desc: "ยอดขายสะสม",
    },
    {
      title: "เฉลี่ยต่อออเดอร์",
      value: totalOrders > 0 ? formatPrice(totalRevenue / totalOrders) : "0",
      icon: TrendingUp,
      desc: "ค่าเฉลี่ย",
    },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">แดชบอร์ด</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(stat => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="mt-1 text-xs text-muted-foreground">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
