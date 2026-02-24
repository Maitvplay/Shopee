"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Upload, Loader2, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import Image from "next/image"

interface PaymentSlipUploadProps {
    orderId: string
    total: number
    existingSlipUrl?: string | null
}

export function PaymentSlipUpload({ orderId, total, existingSlipUrl }: PaymentSlipUploadProps) {
    const [loading, setLoading] = useState(false)
    const [preview, setPreview] = useState<string | null>(existingSlipUrl || null)
    const [file, setFile] = useState<File | null>(null)
    const router = useRouter()

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0]
        if (selectedFile) {
            if (selectedFile.size > 5 * 1024 * 1024) {
                toast.error("ไฟล์ขนาดใหญ่เกินไป (จำกัด 5MB)")
                return
            }
            if (!selectedFile.type.startsWith("image/")) {
                toast.error("กรุณาอัปโหลดไฟล์รูปภาพเท่านั้น")
                return
            }
            setFile(selectedFile)
            setPreview(URL.createObjectURL(selectedFile))
        }
    }

    const handleUpload = async () => {
        if (!file) return

        setLoading(true)
        try {
            const supabase = createClient()

            const fileExt = file.name.split('.').pop()
            const fileName = `${orderId}-${Date.now()}.${fileExt}`

            const { error: uploadError } = await supabase.storage
                .from('payment-slips')
                .upload(fileName, file)

            if (uploadError) {
                if (uploadError.message.includes('bucket not found') || uploadError.message.includes('Bucket not found')) {
                    throw new Error("ยังไม่ได้สร้าง Storage Bucket ชื่อ 'payment-slips' ใน Supabase")
                }
                throw uploadError
            }

            const { data: { publicUrl } } = supabase.storage
                .from('payment-slips')
                .getPublicUrl(fileName)

            const { error: updateError } = await supabase
                .from('orders')
                .update({ payment_slip_url: publicUrl, status: 'confirmed' })
                .eq('id', orderId)

            if (updateError) throw updateError

            toast.success("อัปโหลดสลิปสำเร็จ รอผู้ดูแลระบบตรวจสอบ")
            router.refresh()
        } catch (error: any) {
            console.error(error)
            toast.error(error.message || "เกิดข้อผิดพลาดในการอัปโหลด กรุณาลองใหม่")
        } finally {
            setLoading(false)
        }
    }

    if (existingSlipUrl) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>หลักฐานการชำระเงิน</CardTitle>
                    <CardDescription>ร้านค้ากำลังตรวจสอบยอดเงินของคุณ</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-lg border">
                        <Image
                            src={existingSlipUrl}
                            alt="Payment Slip"
                            fill
                            className="object-contain"
                        />
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>แจ้งชำระเงิน</CardTitle>
                <CardDescription>
                    กรุณาโอนเงินจำนวน <strong className="text-primary">{Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(total)}</strong>
                    <br />
                    (พร้อมเพย์: 099-999-9999 หรือ สแกน QR Code ด้านล่าง)
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {/* Mock QR Code area */}
                <div className="flex aspect-square w-48 mx-auto items-center justify-center rounded-xl border-2 border-dashed bg-muted/50">
                    <div className="text-center text-muted-foreground">
                        <ImageIcon className="mx-auto h-8 w-8 mb-2 opacity-50" />
                        <p className="text-xs font-medium">QR Code ชำระเงิน</p>
                    </div>
                </div>

                <div className="space-y-4 pt-4 border-t">
                    {preview ? (
                        <div className="space-y-4">
                            <div className="relative aspect-[3/4] w-full max-w-xs mx-auto overflow-hidden rounded-lg border">
                                <Image
                                    src={preview}
                                    alt="Slip preview"
                                    fill
                                    className="object-contain"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => {
                                        setFile(null)
                                        setPreview(null)
                                    }}
                                    disabled={loading}
                                >
                                    เลือกใหม่
                                </Button>
                                <Button
                                    className="w-full"
                                    onClick={handleUpload}
                                    disabled={loading || !file}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            กำลังอัปโหลด...
                                        </>
                                    ) : (
                                        "ยืนยันการชำระเงิน"
                                    )}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-4">
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                id="slip-upload"
                                onChange={handleFileChange}
                            />
                            <label htmlFor="slip-upload" className="w-full cursor-pointer">
                                <div className="flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 hover:bg-muted/50 transition-colors">
                                    <Upload className="mb-2 h-6 w-6 text-muted-foreground" />
                                    <p className="text-sm font-medium text-foreground">คลิกเพื่ออัปโหลดสลิปโอนเงิน</p>
                                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG, ขนาดไม่เกิน 5MB</p>
                                </div>
                            </label>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
