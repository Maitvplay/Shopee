import Link from "next/link"
import { LayoutDashboard, Package, ShoppingCart, Store } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Store className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-foreground">Admin Panel</span>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          <Link
            href="/admin"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <LayoutDashboard className="h-4 w-4" />
            แดชบอร์ด
          </Link>
          <Link
            href="/admin/products"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Package className="h-4 w-4" />
            จัดการสินค้า
          </Link>
          <Link
            href="/admin/orders"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ShoppingCart className="h-4 w-4" />
            จัดการคำสั่งซื้อ
          </Link>
          <Link
            href="/"
            className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Store className="h-4 w-4" />
            กลับไปหน้าร้าน
          </Link>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center border-b border-border bg-card/95 px-6 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Store className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">Admin Panel</span>
          </div>
          <nav className="ml-auto flex items-center gap-2">
            <Link href="/admin" className="rounded-md p-2 hover:bg-muted">
              <LayoutDashboard className="h-4 w-4 text-foreground" />
            </Link>
            <Link href="/admin/products" className="rounded-md p-2 hover:bg-muted">
              <Package className="h-4 w-4 text-foreground" />
            </Link>
            <Link href="/admin/orders" className="rounded-md p-2 hover:bg-muted">
              <ShoppingCart className="h-4 w-4 text-foreground" />
            </Link>
          </nav>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
