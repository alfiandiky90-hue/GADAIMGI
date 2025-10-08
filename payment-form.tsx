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
  DollarSign,
  Calendar,
  CreditCard,
  FileText,
  AlertCircle
} from 'lucide-react'

interface PaymentFormProps {
  loan: any
  onSuccess?: () => void
  trigger?: React.ReactNode
}

export function PaymentForm({ loan, onSuccess, trigger }: PaymentFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    paymentDate: new Date().toISOString().split('T')[0],
    paymentType: '',
    amount: '',
    paymentMethod: 'Cash',
    description: ''
  })

  const [calculations, setCalculations] = useState({
    suggestedAmount: 0,
    interestDue: 0,
    penaltyDue: 0
  })

  useEffect(() => {
    calculateSuggestedPayment()
  }, [loan])

  const calculateSuggestedPayment = () => {
    const now = new Date()
    const dueDate = new Date(loan.dueDate)
    
    let interestDue = 0
    let penaltyDue = 0
    
    // Calculate interest (simplified - 10% of loan amount)
    interestDue = (loan.loanAmount * 10) / 100
    
    // Calculate penalty if overdue
    if (now > dueDate) {
      const daysOverdue = Math.ceil((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
      const penaltyPeriods = Math.floor(daysOverdue / 15)
      penaltyDue = (loan.loanAmount * loan.penaltyRate * penaltyPeriods) / 100
    }
    
    setCalculations({
      suggestedAmount: interestDue + penaltyDue,
      interestDue,
      penaltyDue
    })
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handlePaymentTypeChange = (value: string) => {
    setFormData(prev => ({ ...prev, paymentType: value }))
    
    // Auto-fill amount based on payment type
    if (value === 'Bunga') {
      setFormData(prev => ({ ...prev, amount: calculations.interestDue.toString() }))
    } else if (value === 'Denda') {
      setFormData(prev => ({ ...prev, amount: calculations.penaltyDue.toString() }))
    } else if (value === 'Bunga&Denda') {
      setFormData(prev => ({ ...prev, amount: calculations.suggestedAmount.toString() }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanId: loan.id,
          paymentDate: formData.paymentDate,
          paymentType: formData.paymentType,
          amount: parseFloat(formData.amount),
          paymentMethod: formData.paymentMethod,
          description: formData.description
        }),
      })

      if (response.ok) {
        onSuccess?.()
        setOpen(false)
        // Reset form
        setFormData({
          paymentDate: new Date().toISOString().split('T')[0],
          paymentType: '',
          amount: '',
          paymentMethod: 'Cash',
          description: ''
        })
      } else {
        throw new Error('Failed to record payment')
      }
    } catch (error) {
      console.error('Error recording payment:', error)
      alert('Gagal mencatat pembayaran')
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
            <DollarSign className="mr-2 h-4 w-4" />
            Bayar Bunga/Denda
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Pembayaran Bunga/Denda - {loan.loanId}</DialogTitle>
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
                  <p className="text-gray-600">Nilai Pinjaman</p>
                  <p className="font-medium">{formatCurrency(loan.loanAmount)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Jatuh Tempo</p>
                  <p className="font-medium">{new Date(loan.dueDate).toLocaleDateString('id-ID')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Calculation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Perhitungan Pembayaran</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentType">Jenis Pembayaran *</Label>
                  <Select value={formData.paymentType} onValueChange={handlePaymentTypeChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih jenis pembayaran" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bunga">Bunga</SelectItem>
                      <SelectItem value="Denda">Denda</SelectItem>
                      <SelectItem value="Bunga&Denda">Bunga & Denda</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="amount">Jumlah Pembayaran *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    placeholder="0"
                    min="0"
                    step="1000"
                    required
                  />
                </div>
              </div>

              {/* Suggested Amounts */}
              <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between">
                  <span className="text-sm">Bunga (10%)</span>
                  <span className="font-medium">{formatCurrency(calculations.interestDue)}</span>
                </div>
                {calculations.penaltyDue > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span className="text-sm">Denda Keterlambatan</span>
                    <span className="font-medium">{formatCurrency(calculations.penaltyDue)}</span>
                  </div>
                )}
                <div className="border-t pt-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Disarankan</span>
                    <span className="font-bold text-lg">{formatCurrency(calculations.suggestedAmount)}</span>
                  </div>
                </div>
              </div>

              {isOverdue && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="text-sm font-medium text-yellow-900">
                        Pinjaman Sudah Jatuh Tempo
                      </p>
                      <p className="text-xs text-yellow-700">
                        Denda akan otomatis dihitung berdasarkan keterlambatan
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <CreditCard className="mr-2 h-5 w-5" />
                Detail Pembayaran
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentDate">Tanggal Pembayaran *</Label>
                  <Input
                    id="paymentDate"
                    type="date"
                    value={formData.paymentDate}
                    onChange={(e) => handleInputChange('paymentDate', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Metode Pembayaran *</Label>
                  <Select value={formData.paymentMethod} onValueChange={(value) => handleInputChange('paymentMethod', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Transfer">Transfer</SelectItem>
                      <SelectItem value="Digital">Digital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="description">Catatan</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Tambahkan catatan pembayaran..."
                />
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
            <Button type="submit" disabled={loading}>
              {loading ? 'Memproses...' : 'Catat Pembayaran'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}