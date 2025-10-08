'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { CreditCard, Calculator } from 'lucide-react'

interface Loan {
  id: string
  loanId: string
  loanAmount: number
  customer: {
    name: string
  }
  itemName: string
}

interface CicilFormProps {
  loan: Loan
  onSuccess: () => void
  trigger: React.ReactNode
}

export function CicilForm({ loan, onSuccess, trigger }: CicilFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    amount: '',
    paymentMethod: 'Cash',
    description: ''
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const calculateRemainingLoan = (paymentAmount: number) => {
    return Math.max(0, loan.loanAmount - paymentAmount)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      alert('❌ Masukkan jumlah pembayaran yang valid')
      return
    }

    if (parseFloat(formData.amount) > loan.loanAmount) {
      alert('❌ Jumlah pembayaran tidak boleh melebihi nilai pinjaman')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/payments/cicil', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanId: loan.id,
          amount: parseFloat(formData.amount),
          paymentMethod: formData.paymentMethod,
          description: formData.description
        })
      })

      if (response.ok) {
        const result = await response.json()
        alert(`✅ ${result.message}`)
        setOpen(false)
        setFormData({ amount: '', paymentMethod: 'Cash', description: '' })
        onSuccess()
      } else {
        const error = await response.json()
        alert(`❌ ${error.message || 'Gagal memproses pembayaran cicilan'}`)
      }
    } catch (error) {
      console.error('Error processing cicil payment:', error)
      alert('❌ Terjadi kesalahan saat memproses pembayaran')
    } finally {
      setLoading(false)
    }
  }

  const paymentAmount = parseFloat(formData.amount) || 0
  const remainingLoan = calculateRemainingLoan(paymentAmount)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <CreditCard className="h-5 w-5" />
            <span>Pembayaran Cicilan</span>
          </DialogTitle>
          <DialogDescription>
            Proses pembayaran cicilan untuk pinjaman {loan.loanId}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Loan Information */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Loan ID:</span>
              <span className="text-sm font-medium">{loan.loanId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Nasabah:</span>
              <span className="text-sm font-medium">{loan.customer.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Barang:</span>
              <span className="text-sm font-medium">{loan.itemName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Pinjaman:</span>
              <span className="text-sm font-bold text-blue-600">{formatCurrency(loan.loanAmount)}</span>
            </div>
          </div>

          {/* Payment Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Jumlah Pembayaran *</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Masukkan jumlah pembayaran"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              required
              min="0"
              max={loan.loanAmount}
              step="1000"
            />
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Metode Pembayaran</Label>
            <Select 
              value={formData.paymentMethod} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, paymentMethod: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih metode pembayaran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="Transfer">Transfer</SelectItem>
                <SelectItem value="Digital">Digital (E-Wallet)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Catatan</Label>
            <Textarea
              id="description"
              placeholder="Tambahkan catatan (opsional)"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </div>

          {/* Calculation Preview */}
          {paymentAmount > 0 && (
            <div className="bg-blue-50 p-4 rounded-lg space-y-2">
              <div className="flex items-center space-x-2 mb-2">
                <Calculator className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Perhitungan</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Pinjaman:</span>
                <span className="font-medium">{formatCurrency(loan.loanAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Pembayaran:</span>
                <span className="font-medium text-green-600">-{formatCurrency(paymentAmount)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between">
                <span className="text-sm font-medium">Sisa Pinjaman:</span>
                <span className="text-sm font-bold text-blue-600">{formatCurrency(remainingLoan)}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !formData.amount || parseFloat(formData.amount) <= 0}
            >
              {loading ? 'Memproses...' : 'Proses Cicilan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}