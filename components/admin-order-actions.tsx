"use client"

import { useRouter } from "next/navigation"
import { MoreHorizontal, CheckCircle, Truck, PackageCheck, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import { STATUS_MAP } from "@/lib/format"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Image from "next/image"
import { useState } from "react"

const STATUS_FLOW = [
  { value: "confirmed", icon: CheckCircle },
  { value: "shipped", icon: Truck },
  { value: "delivered", icon: PackageCheck },
] as const

export function AdminOrderActions({
  orderId,
  currentStatus,
  paymentSlipUrl
}: {
  orderId: string;
  currentStatus: string;
  paymentSlipUrl?: string | null;
}) {
  const router = useRouter()
  const [isSlipOpen, setIsSlipOpen] = useState(false)

  const updateStatus = async (status: string) => {
    const supabase = createClient()
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId)

    if (error) {
      toast.error("เกิดข้อผิดพลาด")
      return
    }
    toast.success(`อัพเดทสถานะเป็น "${STATUS_MAP[status]?.label}" แล้ว`)
    router.refresh()
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">เมนูจัดการ</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {paymentSlipUrl && (
            <>
              <DropdownMenuItem onClick={() => setIsSlipOpen(true)}>
                <CheckCircle className="mr-2 h-4 w-4" />
                ดูสลิปโอนเงิน
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          {STATUS_FLOW.map(({ value, icon: Icon }) => (
            <DropdownMenuItem
              key={value}
              onClick={() => updateStatus(value)}
              disabled={currentStatus === value || currentStatus === "cancelled"}
            >
              <Icon className="mr-2 h-4 w-4" />
              {STATUS_MAP[value]?.label}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => updateStatus("cancelled")}
            disabled={currentStatus === "cancelled" || currentStatus === "delivered"}
            className="text-destructive focus:text-destructive"
          >
            <XCircle className="mr-2 h-4 w-4" />
            ยกเลิก
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isSlipOpen} onOpenChange={setIsSlipOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>หลักฐานการโอนเงิน</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center p-4">
            {paymentSlipUrl && (
              <div className="relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-lg border">
                <Image
                  src={paymentSlipUrl}
                  alt="Payment Slip"
                  fill
                  className="object-contain"
                />
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsSlipOpen(false)}>ปิด</Button>
            <Button
              onClick={() => {
                updateStatus("confirmed")
                setIsSlipOpen(false)
              }}
              disabled={currentStatus !== "pending"}
            >
              ยืนยันการชำระเงิน
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
