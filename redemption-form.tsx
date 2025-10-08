'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  DollarSign, 
  Calculator,
  Percent,
  Calendar,
  AlertTriangle,
  CheckCircle,
  CreditCard,
  RefreshCw
} from 'lucide-react'

interface RedemptionFormProps {
  loan: any
  onSuccess?: () => void
  trigger?: React.ReactNode
}

export function RedemptionForm({ loan, onSuccess, trigger }: RedemptionFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    redemptionDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash'
  })

  const [calculations, setCalculations] = useState({
    loanAmount: 0,
    penaltyFee: 0,
    totalAmount: 0,
    daysOverdue: 0,
    isOverdue: false
  })

  useEffect(() => {
    calculateRedemption()
  }, [formData.redemptionDate, loan])

  const calculateRedemption = () => {
    const redemptionDate = new Date(formData.redemptionDate)
    const dueDate = new Date(loan.dueDate)
    
    // Hitung total cicilan yang sudah dibayar
    const totalInstallmentsPaid = loan.payments
      ?.filter((p: any) => p.paymentType === 'Cicil')
      ?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0
    
    // Sisa pinjaman yang harus dibayar
    const remainingLoan = loan.loanAmount - totalInstallmentsPaid
    
    // Hitung denda jika terlambat (denda 5% flat dari hari pertama)
    let penaltyFee = 0
    let daysOverdue = 0
    let isOverdue = false
    
    if (redemptionDate > dueDate) {
      isOverdue = true
      daysOverdue = Math.ceil((redemptionDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
      // Denda 5% flat dari SISA PINJAMAN (mulai hari pertama keterlambatan)
      penaltyFee = (remainingLoan * 5) / 100
    }
    
    // Total pembayaran = sisa pinjaman + denda (jika ada)
    const totalAmount = remainingLoan + penaltyFee

    setCalculations({
      loanAmount: remainingLoan, // Gunakan sisa pinjaman
      penaltyFee,
      totalAmount,
      daysOverdue,
      isOverdue
    })
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/loans/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanId: loan.id,
          redemptionDate: formData.redemptionDate,
          paymentMethod: formData.paymentMethod,
          loanAmount: calculations.loanAmount,
          penaltyFee: calculations.penaltyFee,
          totalAmount: calculations.totalAmount,
          daysOverdue: calculations.daysOverdue,
          isOverdue: calculations.isOverdue
        }),
      })

      if (response.ok) {
        onSuccess?.()
        setOpen(false)
        // Reset form
        setFormData({
          redemptionDate: new Date().toISOString().split('T')[0],
          paymentMethod: 'Cash'
        })
      } else {
        throw new Error('Failed to redeem loan')
      }
    } catch (error) {
      console.error('Error redeeming loan:', error)
      alert('Gagal menebus pinjaman')
    } finally {
      setLoading(false)
    }
  }

  // Calculate installments for display
  const totalInstallmentsPaid = loan.payments
    ?.filter((p: any) => p.paymentType === 'Cicil')
    ?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0
  
  const remainingLoan = loan.loanAmount - totalInstallmentsPaid

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const isCurrentlyOverdue = new Date() > new Date(loan.dueDate)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <DollarSign className="mr-2 h-4 w-4" />
            Tebus
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Penebusan Barang - {loan.loanId}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Loan Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informasi Pinjaman</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Nasabah</p>
                  <p className="font-medium">{loan.customer.name}</p>
                </div>
                <div>
                  <p className="text-gray-600">Barang</p>
                  <p className="font-medium">{loan.itemName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Nilai Pinjaman Awal</p>
                  <p className="font-medium">{formatCurrency(loan.loanAmount)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Jatuh Tempo</p>
                  <p className="font-medium">{new Date(loan.dueDate).toLocaleDateString('id-ID')}</p>
                </div>
                {totalInstallmentsPaid > 0 && (
                  <>
                    <div>
                      <p className="text-gray-600">Total Cicilan Dibayar</p>
                      <p className="font-medium text-green-600">{formatCurrency(totalInstallmentsPaid)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Sisa Pinjaman</p>
                      <p className="font-medium text-orange-600">{formatCurrency(remainingLoan)}</p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Redemption Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Calculator className="mr-2 h-5 w-5" />
                Detail Penebusan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="redemptionDate">Tanggal Penebusan *</Label>
                  <Input
                    id="redemptionDate"
                    type="date"
                    value={formData.redemptionDate}
                    onChange={(e) => handleInputChange('redemptionDate', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Metode Pembayaran *</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(value) => handleInputChange('paymentMethod', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih metode pembayaran" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4" />
                          <span>Cash</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="Transfer">
                        <div className="flex items-center space-x-2">
                          <RefreshCw className="h-4 w-4" />
                          <span>Transfer Bank</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="Digital">
                        <div className="flex items-center space-x-2">
                          <CreditCard className="h-4 w-4" />
                          <span>E-Wallet / Digital</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Fee Calculations */}
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                {totalInstallmentsPaid > 0 && (
                  <div className="space-y-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Nilai Pinjaman Awal</span>
                      <span className="font-medium">{formatCurrency(loan.loanAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Total Cicilan Dibayar</span>
                      <span className="font-medium">-{formatCurrency(totalInstallmentsPaid)}</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-green-700">Sisa Pinjaman</span>
                        <span className="font-bold text-green-700">{formatCurrency(remainingLoan)}</span>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm">
                    {totalInstallmentsPaid > 0 ? 'Sisa Pinjaman' : 'Nilai Pinjaman'}
                  </span>
                  <span className="font-medium">{formatCurrency(calculations.loanAmount)}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>💡 Bunga sudah dipotong di awal</span>
                </div>
                {calculations.penaltyFee > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span className="text-sm">
                      Denda Keterlambatan (5% flat)
                    </span>
                    <span className="font-medium">{formatCurrency(calculations.penaltyFee)}</span>
                  </div>
                )}
                <div className="border-t pt-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Total Pembayaran</span>
                    <span className="font-bold text-lg text-green-600">{formatCurrency(calculations.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {calculations.isOverdue && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="text-sm font-medium text-yellow-900">
                        Terlambat {calculations.daysOverdue} Hari
                      </p>
                      <p className="text-xs text-yellow-700">
                        Denda 5% flat karena terlambat {calculations.daysOverdue} hari
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!calculations.isOverdue && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-green-900">
                        Tidak Ada Denda
                      </p>
                      <p className="text-xs text-green-700">
                        Pembayaran tepat waktu, hanya bayar nilai pinjaman
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      Barang Akan Dikembalikan
                    </p>
                    <p className="text-xs text-green-700">
                      Setelah pembayaran selesai, barang akan dapat diambil oleh nasabah
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading || !formData.paymentMethod}>
              {loading ? 'Memproses...' : 'Tebus Barang'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}