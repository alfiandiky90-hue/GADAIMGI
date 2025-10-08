'use client'

import { useState, useEffect } from 'react'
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
  Calculator,
  DollarSign,
  Percent,
  Calendar,
  Package,
  User,
  AlertCircle,
  X
} from 'lucide-react'

interface TransactionFormProps {
  onSuccess?: () => void
  trigger?: React.ReactNode
}

interface Customer {
  id: string
  customerId: string
  name: string
  phone: string
}

export function TransactionForm({ onSuccess, trigger }: TransactionFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [itemImages, setItemImages] = useState<string[]>([])
  
  // Condition options for items
  const conditionOptions = [
    { value: 'Sangat Baik', label: 'Sangat Baik', description: 'Seperti baru, tidak ada cacat' },
    { value: 'Baik', label: 'Baik', description: 'Masih bagus, pemakaian normal' },
    { value: 'Cukup Baik', label: 'Cukup Baik', description: 'Ada sedikit tanda pemakaian' },
    { value: 'Buruk', label: 'Buruk', description: 'Banyak cacat, perlu perbaikan' }
  ]

  // Item category options
  const itemCategories = [
    { 
      value: 'Logam Mulia', 
      label: 'Logam Mulia', 
      description: 'Emas, perak, platina, dll',
      keywords: ['emas', 'perak', 'platina', 'platinum', 'logam mulia', 'gelang', 'kalung', 'cincin', 'anting']
    },
    { 
      value: 'Kendaraan', 
      label: 'Kendaraan', 
      description: 'Motor, mobil, dll',
      keywords: ['motor', 'mobil', 'sepeda motor', 'kendaraan', 'car', 'motorcycle', 'vehicle']
    },
    { 
      value: 'Elektronik', 
      label: 'Elektronik', 
      description: 'HP, laptop, TV, dll',
      keywords: ['hp', 'handphone', 'smartphone', 'laptop', 'komputer', 'tv', 'televisi', 'kamera', 'elektronik', 'electronic', 'gadget']
    },
    { 
      value: 'Perhiasan', 
      label: 'Perhiasan', 
      description: 'Kalung, Cincin, Gelang, dll',
      keywords: ['perhiasan', 'jewelry', 'berlian', 'diamond', 'mutiara', 'pearl', 'aksesoris', 'accessories', 'kalung', 'cincin', 'gelang']
    },
    { 
      value: 'Lainnya', 
      label: 'Lainnya', 
      description: 'Kategori catch-all',
      keywords: []
    }
  ]
  
  const [formData, setFormData] = useState({
    customerId: '',
    itemName: '',
    itemDescription: '',
    itemCondition: '',
    loanAmount: '',
    tenor: '',
    startDate: new Date().toISOString().split('T')[0],
    interestRate: 10,
    penaltyRate: 5
  })

  const [calculations, setCalculations] = useState({
    interestAmount: 0,
    netDisbursement: 0,
    dueDate: ''
  })

  useEffect(() => {
    fetchCustomers()
  }, [])

  useEffect(() => {
    calculateLoan()
  }, [formData.loanAmount, formData.interestRate, formData.tenor, formData.startDate])

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers')
      if (response.ok) {
        const data = await response.json()
        setCustomers(data)
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const calculateLoan = () => {
    const loanAmount = parseFloat(formData.loanAmount) || 0
    const interestRate = formData.interestRate
    const tenor = parseInt(formData.tenor) || 0
    const startDate = new Date(formData.startDate)

    const interestAmount = (loanAmount * interestRate) / 100
    const netDisbursement = loanAmount - interestAmount

    const dueDate = new Date(startDate)
    dueDate.setDate(dueDate.getDate() + tenor)

    setCalculations({
      interestAmount,
      netDisbursement,
      dueDate: dueDate.toLocaleDateString('id-ID')
    })
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    if (field === 'customerId') {
      const customer = customers.find(c => c.id === value)
      setSelectedCustomer(customer || null)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const remainingSlots = 10 - itemImages.length
    
    if (remainingSlots === 0) {
      alert('Maksimal 10 foto yang dapat diupload')
      return
    }
    
    const filesToProcess = files.slice(0, remainingSlots)
    
    filesToProcess.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (event) => {
          const imageUrl = event.target?.result as string
          setItemImages(prev => [...prev, imageUrl])
        }
        reader.readAsDataURL(file)
      }
    })
  }

  const removeImage = (index: number) => {
    setItemImages(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          loanAmount: parseFloat(formData.loanAmount),
          tenor: parseInt(formData.tenor),
          itemImages
        }),
      })

      if (response.ok) {
        onSuccess?.()
        setOpen(false)
        // Reset form
        setFormData({
          customerId: '',
          itemName: '',
          itemDescription: '',
          itemCondition: '',
          loanAmount: '',
          tenor: '',
          startDate: new Date().toISOString().split('T')[0],
          interestRate: 10,
          penaltyRate: 5
        })
        setItemImages([])
        setSelectedCustomer(null)
      } else {
        throw new Error('Failed to create transaction')
      }
    } catch (error) {
      console.error('Error creating transaction:', error)
      alert('Gagal menyimpan transaksi')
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-blue-900 hover:bg-blue-800">
            <Plus className="mr-2 h-4 w-4" />
            Transaksi Baru
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Transaksi Gadai Baru</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informasi Nasabah */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <User className="mr-2 h-5 w-5" />
                Informasi Nasabah
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customerId">Pilih Nasabah *</Label>
                  <Select
                    value={formData.customerId}
                    onValueChange={(value) => handleInputChange('customerId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih nasabah" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} ({customer.customerId}) - {customer.phone}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  {selectedCustomer && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">
                        {selectedCustomer.name}
                      </p>
                      <p className="text-xs text-blue-700">
                        {selectedCustomer.customerId} • {selectedCustomer.phone}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informasi Barang */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Package className="mr-2 h-5 w-5" />
                Informasi Barang Gadai
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="itemName">Kategori Barang *</Label>
                  <Select
                    value={formData.itemName}
                    onValueChange={(value) => handleInputChange('itemName', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kategori barang" />
                    </SelectTrigger>
                    <SelectContent>
                      {itemCategories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          <div>
                            <div className="font-medium">{category.label}</div>
                            <div className="text-xs text-gray-500">{category.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.itemName && (
                    <div className="mt-2 p-2 bg-blue-50 rounded text-sm text-blue-700">
                      Kategori: {itemCategories.find(cat => cat.value === formData.itemName)?.description}
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="loanAmount">Nilai Pinjaman (Rp) *</Label>
                  <Input
                    id="loanAmount"
                    type="number"
                    value={formData.loanAmount}
                    onChange={(e) => handleInputChange('loanAmount', e.target.value)}
                    placeholder="5000000"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="itemDescription">Deskripsi Detail Barang</Label>
                <Textarea
                  id="itemDescription"
                  value={formData.itemDescription}
                  onChange={(e) => handleInputChange('itemDescription', e.target.value)}
                  placeholder="Contoh: Logam mulia jenis emas 22 karat berat 5 gram - atau - Motor Honda Beat 2021 warna hitam - atau - Laptop iPhone 13 Pro Max 256GB"
                  rows={3}
                />
                {formData.itemName && (
                  <div className="mt-2 p-2 bg-yellow-50 rounded text-sm text-yellow-700">
                    💡 Tip: {itemCategories.find(cat => cat.value === formData.itemName)?.description}
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="itemCondition">Kondisi Barang *</Label>
                <Select
                  value={formData.itemCondition}
                  onValueChange={(value) => handleInputChange('itemCondition', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kondisi barang" />
                  </SelectTrigger>
                  <SelectContent>
                    {conditionOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div>
                          <div className="font-medium">{option.label}</div>
                          <div className="text-xs text-gray-500">{option.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {formData.itemCondition && (
                  <div className="mt-2 p-2 bg-blue-50 rounded text-sm text-blue-700">
                    Kondisi: {conditionOptions.find(opt => opt.value === formData.itemCondition)?.description}
                  </div>
                )}
              </div>

              <div>
                <Label>Foto Barang Jaminan (Maksimal 10 foto)</Label>
                
                {/* Upload Button */}
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Camera className="w-8 h-8 mb-2 text-gray-400" />
                      <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold">Klik untuk upload</span> atau drag and drop
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG, JPEG (MAX. 10 foto)</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={itemImages.length >= 10}
                    />
                  </label>
                </div>

                {/* Image Preview Grid */}
                {itemImages.length > 0 && (
                  <div className="space-y-2 mt-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">
                        Foto yang diupload: {itemImages.length}/10
                      </p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                      {itemImages.map((image, index) => (
                        <div key={index} className="relative group">
                          <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                            <img
                              src={image}
                              alt={`Foto ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 text-center">
                            Foto {index + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Perhitungan Pinjaman */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Calculator className="mr-2 h-5 w-5" />
                Perhitungan Pinjaman
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="tenor">Tenor (hari) *</Label>
                  <Input
                    id="tenor"
                    type="number"
                    value={formData.tenor}
                    onChange={(e) => handleInputChange('tenor', e.target.value)}
                    placeholder="30"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="startDate">Tanggal Gadai *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="interestRate">Suku Bunga (%)</Label>
                  <Input
                    id="interestRate"
                    type="number"
                    value={formData.interestRate}
                    onChange={(e) => handleInputChange('interestRate', parseFloat(e.target.value))}
                    disabled
                  />
                </div>
              </div>

              {/* Hasil Perhitungan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Potongan Bunga (10%)</p>
                  <p className="text-lg font-bold text-red-600">
                    {formatCurrency(calculations.interestAmount)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Netto Cair</p>
                  <p className="text-lg font-bold text-green-600">
                    {formatCurrency(calculations.netDisbursement)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Jatuh Tempo</p>
                  <p className="text-lg font-bold text-blue-600">
                    {calculations.dueDate}
                  </p>
                </div>
              </div>

              {/* Info Denda */}
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium text-yellow-900">
                      Informasi Denda
                    </p>
                    <p className="text-xs text-yellow-700">
                      Denda 5% akan dikenakan setiap 15 hari keterlambatan dari nilai pinjaman
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan Transaksi'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}