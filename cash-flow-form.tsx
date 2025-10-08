'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
  Plus, 
  Camera, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar
} from 'lucide-react'

interface CashFlowFormProps {
  onSuccess?: () => void
  trigger?: React.ReactNode
}

export function CashFlowForm({ onSuccess, trigger }: CashFlowFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [receipt, setReceipt] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: '',
    amount: '',
    source: '',
    description: '',
    balanceType: 'Cash'
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setReceipt(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/cashflow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          receipt
        }),
      })

      if (response.ok) {
        onSuccess?.()
        setOpen(false)
        // Reset form
        setFormData({
          date: new Date().toISOString().split('T')[0],
          type: '',
          amount: '',
          source: '',
          description: '',
          balanceType: 'Cash'
        })
        setReceipt(null)
      } else {
        throw new Error('Failed to create cash flow transaction')
      }
    } catch (error) {
      console.error('Error creating cash flow transaction:', error)
      alert('Gagal menyimpan transaksi')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount) || 0
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(num)
  }

  const commonSources = {
    'Masuk': {
      'Cash': [
        'Penebusan Gadai',
        'Perpanjangan Gadai',
        'Denda Keterlambatan',
        'Modal Investasi',
        'Lainnya'
      ],
      'Bank': [
        'Transfer Masuk',
        'Kliring',
        'Bunga Bank',
        'Modal Investasi',
        'Lainnya'
      ],
      'PettyCash': [
        'Isi Ulang Petty Cash',
        'Sisa Pengembalian',
        'Donasi',
        'Lainnya'
      ]
    },
    'Keluar': {
      'Cash': [
        'Pencairan Gadai',
        'Operasional',
        'Gaji Karyawan',
        'Sewa Tempat',
        'Listrik & Air',
        'Internet',
        'Lainnya'
      ],
      'Bank': [
        'Transfer Keluar',
        'Biaya Admin',
        'Pajak',
        'Cek/Bilyet',
        'Lainnya'
      ],
      'PettyCash': [
        'Transportasi',
        'Makan & Minum',
        ' ATK',
        'Perbaikan Kecil',
        'Lainnya'
      ]
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-blue-900 hover:bg-blue-800">
            <Plus className="mr-2 h-4 w-4" />
            Tambah Transaksi
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Tambah Transaksi Cash Flow</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Transaction Type */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <DollarSign className="mr-2 h-5 w-5" />
                Tipe Transaksi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  type="button"
                  variant={formData.type === 'Masuk' ? 'default' : 'outline'}
                  className={`h-16 flex flex-col items-center justify-center space-y-2 ${
                    formData.type === 'Masuk' ? 'bg-green-600 hover:bg-green-700' : ''
                  }`}
                  onClick={() => handleInputChange('type', 'Masuk')}
                >
                  <TrendingUp className="h-6 w-6" />
                  <span>Pemasukan</span>
                </Button>
                <Button
                  type="button"
                  variant={formData.type === 'Keluar' ? 'default' : 'outline'}
                  className={`h-16 flex flex-col items-center justify-center space-y-2 ${
                    formData.type === 'Keluar' ? 'bg-red-600 hover:bg-red-700' : ''
                  }`}
                  onClick={() => handleInputChange('type', 'Keluar')}
                >
                  <TrendingDown className="h-6 w-6" />
                  <span>Pengeluaran</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Detail Transaksi
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Tanggal Transaksi *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="balanceType">Tipe Saldo *</Label>
                  <Select
                    value={formData.balanceType}
                    onValueChange={(value) => handleInputChange('balanceType', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih tipe saldo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Bank">Bank</SelectItem>
                      <SelectItem value="PettyCash">Petty Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Jumlah (Rp) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    placeholder="1000000"
                    required
                  />
                  {formData.amount && (
                    <p className="text-sm text-gray-600 mt-1">
                      {formatCurrency(formData.amount)}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="source">Sumber/Destinasi *</Label>
                  {formData.type && formData.balanceType ? (
                    <Select
                      value={formData.source}
                      onValueChange={(value) => handleInputChange('source', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih sumber" />
                      </SelectTrigger>
                      <SelectContent>
                        {commonSources[formData.type as keyof typeof commonSources]?.[formData.balanceType as keyof typeof commonSources[typeof formData.type]]?.map((source) => (
                          <SelectItem key={source} value={source}>
                            {source}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      placeholder="Pilih tipe transaksi dan saldo dulu"
                      disabled
                    />
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Deskripsi *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Jelaskan detail transaksi"
                  rows={3}
                  required
                />
              </div>

              <div>
                <Label htmlFor="receipt">Upload Bukti Transaksi</Label>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <Input
                      id="receipt"
                      type="file"
                      accept="image/*"
                      onChange={handleReceiptUpload}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                  {receipt && (
                    <div className="w-20 h-20 border rounded-lg overflow-hidden">
                      <img
                        src={receipt}
                        alt="Receipt preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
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
            <Button 
              type="submit" 
              disabled={loading || !formData.type}
              className={formData.type === 'Masuk' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {loading ? 'Menyimpan...' : `Simpan ${formData.type}`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}