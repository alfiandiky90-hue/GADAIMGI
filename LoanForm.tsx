'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CalendarIcon, Plus, Trash2, Calculator, Upload, X, Image as ImageIcon } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface LoanFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: LoanFormData) => void
  customers: any[]
}

interface LoanFormData {
  loanId: string
  customerId: string
  itemName: string
  itemDescription: string
  itemImages: string[]
  loanAmount: number
  interestRate: number
  penaltyRate: number
  tenor: number
  startDate: Date
  dueDate: Date
  netDisbursement: number
}

export function LoanForm({ open, onOpenChange, onSubmit, customers }: LoanFormProps) {
  const [formData, setFormData] = useState<LoanFormData>({
    loanId: '',
    customerId: '',
    itemName: '',
    itemDescription: '',
    itemImages: [],
    loanAmount: 0,
    interestRate: 10,
    penaltyRate: 5,
    tenor: 30,
    startDate: new Date(),
    dueDate: new Date(),
    netDisbursement: 0
  })

  const calculateNetDisbursement = (amount: number, rate: number, tenor: number) => {
    const interest = (amount * rate * tenor) / (100 * 30)
    return amount - interest
  }

  const calculateDueDate = (startDate: Date, tenor: number) => {
    const dueDate = new Date(startDate)
    dueDate.setDate(dueDate.getDate() + tenor)
    return dueDate
  }

  const handleLoanAmountChange = (value: string) => {
    const amount = parseFloat(value) || 0
    const netDisbursement = calculateNetDisbursement(amount, formData.interestRate, formData.tenor)
    const dueDate = calculateDueDate(formData.startDate, formData.tenor)
    
    setFormData(prev => ({
      ...prev,
      loanAmount: amount,
      netDisbursement,
      dueDate
    }))
  }

  const handleTenorChange = (value: string) => {
    const tenor = parseInt(value) || 30
    const netDisbursement = calculateNetDisbursement(formData.loanAmount, formData.interestRate, tenor)
    const dueDate = calculateDueDate(formData.startDate, tenor)
    
    setFormData(prev => ({
      ...prev,
      tenor,
      netDisbursement,
      dueDate
    }))
  }

  const handleInterestRateChange = (value: string) => {
    const rate = parseFloat(value) || 10
    const netDisbursement = calculateNetDisbursement(formData.loanAmount, rate, formData.tenor)
    
    setFormData(prev => ({
      ...prev,
      interestRate: rate,
      netDisbursement
    }))
  }

  const handleStartDateChange = (date: Date) => {
    const dueDate = calculateDueDate(date, formData.tenor)
    setFormData(prev => ({
      ...prev,
      startDate: date,
      dueDate
    }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const remainingSlots = 10 - formData.itemImages.length
    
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
          setFormData(prev => ({
            ...prev,
            itemImages: [...prev.itemImages, imageUrl]
          }))
        }
        reader.readAsDataURL(file)
      }
    })
  }

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      itemImages: prev.itemImages.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
    setFormData({
      loanId: '',
      customerId: '',
      itemName: '',
      itemDescription: '',
      itemImages: [],
      loanAmount: 0,
      interestRate: 10,
      penaltyRate: 5,
      tenor: 30,
      startDate: new Date(),
      dueDate: new Date(),
      netDisbursement: 0
    })
    onOpenChange(false)
  }

  const generateLoanId = () => {
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `LOAN${timestamp}${random}`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buat Pinjaman Baru</DialogTitle>
          <DialogDescription>
            Masukkan data lengkap untuk transaksi pinjaman gadai
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Customer Information */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informasi Pinjaman</CardTitle>
                  <CardDescription>Data dasar transaksi pinjaman</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="loanId">ID Pinjaman</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="loanId"
                          value={formData.loanId}
                          onChange={(e) => setFormData(prev => ({ ...prev, loanId: e.target.value }))}
                          placeholder="Auto generate"
                          required
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setFormData(prev => ({ ...prev, loanId: generateLoanId() }))}
                        >
                          Generate
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customerId">Pelanggan</Label>
                      <Select
                        value={formData.customerId}
                        onValueChange={(value) => setFormData(prev => ({ ...prev, customerId: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih pelanggan" />
                        </SelectTrigger>
                        <SelectContent>
                          {customers.map((customer) => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name} - {customer.customerId}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="loanAmount">Nilai Pinjaman (Rp)</Label>
                      <Input
                        id="loanAmount"
                        type="number"
                        value={formData.loanAmount}
                        onChange={(e) => handleLoanAmountChange(e.target.value)}
                        placeholder="Masukkan nilai pinjaman"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tenor">Tenor (hari)</Label>
                      <Select
                        value={formData.tenor.toString()}
                        onValueChange={handleTenorChange}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7">7 hari</SelectItem>
                          <SelectItem value="15">15 hari</SelectItem>
                          <SelectItem value="30">30 hari</SelectItem>
                          <SelectItem value="60">60 hari</SelectItem>
                          <SelectItem value="90">90 hari</SelectItem>
                          <SelectItem value="120">120 hari</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="interestRate">Suku Bunga (%)</Label>
                      <Input
                        id="interestRate"
                        type="number"
                        step="0.1"
                        value={formData.interestRate}
                        onChange={(e) => handleInterestRateChange(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="penaltyRate">Denda Keterlambatan (%)</Label>
                      <Input
                        id="penaltyRate"
                        type="number"
                        step="0.1"
                        value={formData.penaltyRate}
                        onChange={(e) => setFormData(prev => ({ ...prev, penaltyRate: parseFloat(e.target.value) || 0 }))}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="startDate">Tanggal Mulai</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {formData.startDate ? (
                              format(formData.startDate, "PPP", { locale: id })
                            ) : (
                              <span>Pilih tanggal</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={formData.startDate}
                            onSelect={(date) => date && handleStartDateChange(date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dueDate">Tanggal Jatuh Tempo</Label>
                      <Input
                        id="dueDate"
                        value={format(formData.dueDate, "PPP", { locale: id })}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Informasi Barang Jaminan</CardTitle>
                  <CardDescription>Detail barang yang digunakan sebagai jaminan</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="itemName">Nama Barang</Label>
                    <Input
                      id="itemName"
                      value={formData.itemName}
                      onChange={(e) => setFormData(prev => ({ ...prev, itemName: e.target.value }))}
                      placeholder="Contoh: Laptop ASUS ROG"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="itemDescription">Deskripsi Barang</Label>
                    <Textarea
                      id="itemDescription"
                      value={formData.itemDescription}
                      onChange={(e) => setFormData(prev => ({ ...prev, itemDescription: e.target.value }))}
                      placeholder="Masukkan deskripsi lengkap barang (kondisi, spesifikasi, dll)"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-4">
                    <Label>Foto Barang Jaminan (Maksimal 10 foto)</Label>
                    
                    {/* Upload Button */}
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-2 text-gray-400" />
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
                          disabled={formData.itemImages.length >= 10}
                        />
                      </label>
                    </div>

                    {/* Image Preview Grid */}
                    {formData.itemImages.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600">
                            Foto yang diupload: {formData.itemImages.length}/10
                          </p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                          {formData.itemImages.map((image, index) => (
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
            </div>

            {/* Calculation Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calculator className="h-5 w-5 mr-2" />
                    Rincian Perhitungan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Nilai Pinjaman</span>
                      <span className="font-medium">
                        Rp {formData.loanAmount.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Suku Bunga</span>
                      <span className="font-medium">{formData.interestRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Tenor</span>
                      <span className="font-medium">{formData.tenor} hari</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Bunga ({formData.interestRate}% x {formData.tenor} hari)</span>
                      <span className="font-medium">
                        Rp {((formData.loanAmount * formData.interestRate * formData.tenor) / (100 * 30)).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="border-t pt-3">
                      <div className="flex justify-between">
                        <span className="font-medium">Pencairan Bersih</span>
                        <span className="font-bold text-green-600">
                          Rp {formData.netDisbursement.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Informasi Penting</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-blue-800">
                      <strong>Jatuh Tempo:</strong> {format(formData.dueDate, "dd MMMM yyyy", { locale: id })}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <p className="text-orange-800">
                      <strong>Denda:</strong> {formData.penaltyRate}% per hari keterlambatan
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-green-800">
                      <strong>Pencairan:</strong> Rp {formData.netDisbursement.toLocaleString('id-ID')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={!formData.customerId || formData.loanAmount <= 0}>
              Buat Pinjaman
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}