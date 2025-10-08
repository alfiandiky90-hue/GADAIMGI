'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  RefreshCw, 
  Calculator,
  DollarSign,
  Percent,
  Calendar,
  AlertTriangle,
  CreditCard
} from 'lucide-react'

interface ExtensionFormProps {
  loan: any
  onSuccess?: () => void
  trigger?: React.ReactNode
}

export function ExtensionForm({ loan, onSuccess, trigger }: ExtensionFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    additionalTenor: '',
    extensionDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash'
  })

  const [calculations, setCalculations] = useState({
    extensionFee: 0,
    penaltyFee: 0,
    totalFee: 0,
    newDueDate: new Date(),
    remainingLoan: 0,
    totalInstallmentsPaid: 0
  })

  useEffect(() => {
    calculateExtension()
  }, [formData.additionalTenor, formData.extensionDate, loan])

  const calculateExtension = () => {
    const additionalTenor = parseInt(formData.additionalTenor) || 0
    const extensionDate = new Date(formData.extensionDate)
    
    // Handle dueDate parsing - ensure it's a proper Date object
    let currentDueDate: Date
    if (typeof loan.dueDate === 'string') {
      currentDueDate = new Date(loan.dueDate)
    } else {
      currentDueDate = new Date(loan.dueDate)
    }
    
    // Validate date parsing
    if (isNaN(currentDueDate.getTime())) {
      console.error('Invalid dueDate:', loan.dueDate)
      return
    }
    
    // Hitung total cicilan yang sudah dibayar
    const totalInstallmentsPaid = loan.payments
      ?.filter((p: any) => p.paymentType === 'Cicil')
      ?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0
    
    // Sisa pinjaman yang menjadi dasar perhitungan
    const remainingLoan = loan.loanAmount - totalInstallmentsPaid
    
    // Extension fee: 10% dari SISA PINJAMAN
    const extensionFee = (remainingLoan * 10) / 100
    
    // Calculate penalty if overdue (denda 5% flat dari hari pertama)
    let penaltyFee = 0
    if (extensionDate > currentDueDate) {
      // Denda 5% flat dari SISA PINJAMAN (mulai hari pertama keterlambatan)
      const penaltyRate = 5
      penaltyFee = (remainingLoan * penaltyRate) / 100
    }
    
    const totalFee = extensionFee + penaltyFee
    
    // Calculate new due date - add additional tenor to current due date
    const newDueDate = new Date(currentDueDate)
    newDueDate.setDate(newDueDate.getDate() + additionalTenor)

    setCalculations({
      extensionFee,
      penaltyFee,
      totalFee,
      newDueDate,
      remainingLoan, // Tambahkan untuk display
      totalInstallmentsPaid // Tambahkan untuk display
    })
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/loans/extend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanId: loan.id,
          additionalTenor: parseInt(formData.additionalTenor),
          extensionDate: formData.extensionDate,
          extensionFee: calculations.extensionFee,
          penaltyFee: calculations.penaltyFee,
          totalFee: calculations.totalFee,
          newDueDate: calculations.newDueDate.toISOString(),
          paymentMethod: formData.paymentMethod
        }),
      })

      if (response.ok) {
        onSuccess?.()
        setOpen(false)
        // Reset form
        setFormData({
          additionalTenor: '',
          extensionDate: new Date().toISOString().split('T')[0],
          paymentMethod: 'Cash'
        })
      } else {
        throw new Error('Failed to extend loan')
      }
    } catch (error) {
      console.error('Error extending loan:', error)
      alert('Gagal memperpanjang pinjaman')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const isOverdue = new Date() > new Date(loan.dueDate)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Perpanjang
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Perpanjang Pinjaman - {loan.loanId}</DialogTitle>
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
                  <p className="text-gray-600">Jatuh Tempo Saat Ini</p>
                  <p className="font-medium">{new Date(loan.dueDate).toLocaleDateString('id-ID', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric' 
                  })}</p>
                </div>
                {calculations.totalInstallmentsPaid > 0 && (
                  <>
                    <div>
                      <p className="text-gray-600">Total Cicilan Dibayar</p>
                      <p className="font-medium text-green-600">{formatCurrency(calculations.totalInstallmentsPaid)}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Sisa Pinjaman</p>
                      <p className="font-medium text-orange-600">{formatCurrency(calculations.remainingLoan)}</p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Extension Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Calculator className="mr-2 h-5 w-5" />
                Detail Perpanjangan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="additionalTenor">Tambah Tenor (hari) *</Label>
                  <Input
                    id="additionalTenor"
                    type="number"
                    value={formData.additionalTenor}
                    onChange={(e) => handleInputChange('additionalTenor', e.target.value)}
                    placeholder="30"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="extensionDate">Tanggal Perpanjangan *</Label>
                  <Input
                    id="extensionDate"
                    type="date"
                    value={formData.extensionDate}
                    onChange={(e) => handleInputChange('extensionDate', e.target.value)}
                    required
                  />
                </div>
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

              {/* Fee Calculations */}
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                {calculations.totalInstallmentsPaid > 0 && (
                  <div className="space-y-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span>Nilai Pinjaman Awal</span>
                      <span className="font-medium">{formatCurrency(loan.loanAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Total Cicilan Dibayar</span>
                      <span className="font-medium">-{formatCurrency(calculations.totalInstallmentsPaid)}</span>
                    </div>
                    <div className="border-t pt-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-blue-700">Dasar Perhitungan</span>
                        <span className="font-bold text-blue-700">{formatCurrency(calculations.remainingLoan)}</span>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm">
                    Biaya Perpanjangan (10% dari {calculations.totalInstallmentsPaid > 0 ? 'Sisa Pinjaman' : 'Nilai Pinjaman'})
                  </span>
                  <span className="font-medium">{formatCurrency(calculations.extensionFee)}</span>
                </div>
                {calculations.penaltyFee > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span className="text-sm">Denda Keterlambatan</span>
                    <span className="font-medium">{formatCurrency(calculations.penaltyFee)}</span>
                  </div>
                )}
                <div className="border-t pt-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Total Biaya</span>
                    <span className="font-bold text-lg">{formatCurrency(calculations.totalFee)}</span>
                  </div>
                </div>
                <div className="text-sm text-blue-600">
                  Jatuh tempo baru: {calculations.newDueDate.toLocaleDateString('id-ID', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </div>
              </div>

              {isOverdue && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="text-sm font-medium text-yellow-900">
                        Pinjaman Sudah Jatuh Tempo
                      </p>
                      <p className="text-xs text-yellow-700">
                        Denda 5% flat akan dikenakan jika terlambat
                      </p>
                    </div>
                  </div>
                </div>
              )}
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
            <Button type="submit" disabled={loading}>
              {loading ? 'Memproses...' : 'Perpanjang Pinjaman'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}