import { SiteHeader } from "@/components/site-header"
import { CartSheet } from "@/components/cart-sheet"

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <CartSheet />
      <footer className="border-t border-border bg-card py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-muted-foreground">
          <p>ThaiShop - ร้านค้าออนไลน์คุณภาพ จัดส่งทั่วประเทศ</p>
        </div>
      </footer>
    </div>
  )
}
