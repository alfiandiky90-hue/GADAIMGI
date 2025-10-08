'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Calendar, 
  User, 
  Package, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Edit,
  X,
  Calculator,
  Image as ImageIcon
} from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { ExtensionForm } from '@/components/extensions/extension-form'
import InstallmentForm from '@/components/InstallmentForm'
import { useState, useEffect } from 'react'

interface Loan {
  id: string
  loanId: string
  customerId: string
  customerName: string
  itemName: string
  itemDescription?: string
  itemImages?: string[]
  loanAmount: number
  interestRate: number
  penaltyRate: number
  tenor: number
  startDate: Date
  dueDate: Date
  netDisbursement: number
  status: 'Aktif' | 'Lunas' | 'Terlambat' | 'Ditarik'
  createdAt: Date
  extensions?: any[]
  redemptions?: any[]
  payments?: any[]
  customer?: any
}

interface LoanDetailProps {
  loan: Loan | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (loan: Loan) => void
  onRefresh?: () => void
}

export function LoanDetail({ loan, open, onOpenChange, onEdit, onRefresh }: LoanDetailProps) {
  const [showInstallmentForm, setShowInstallmentForm] = useState(false)
  const [currentLoan, setCurrentLoan] = useState(loan)
  
  // Refresh loan data when dialog opens or onRefresh is called
  useEffect(() => {
    if (open && loan?.id) {
      fetchLoanData()
    }
  }, [open, loan?.id])

  const fetchLoanData = async () => {
    try {
      const response = await fetch(`/api/loans/${loan.id}`)
      if (response.ok) {
        const updatedLoan = await response.json()
        setCurrentLoan(updatedLoan)
      }
    } catch (error) {
      console.error('Error fetching loan data:', error)
    }
  }

  // Call onRefresh when installments are paid
  const handleInstallmentSuccess = () => {
    fetchLoanData()
    onRefresh?.()
  }
  
  if (!currentLoan) return null

  const isOverdue = new Date() > currentLoan.dueDate && currentLoan.status === 'Aktif'
  const daysOverdue = isOverdue ? Math.floor((new Date().getTime() - currentLoan.dueDate.getTime()) / (1000 * 60 * 60 * 24)) : 0
  const penaltyAmount = isOverdue ? (currentLoan.loanAmount * currentLoan.penaltyRate * daysOverdue) / 100 : 0
  const totalRedemption = currentLoan.loanAmount + penaltyAmount

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Aktif':
        return <Badge variant="default" className="bg-green-500">Aktif</Badge>
      case 'Lunas':
        return <Badge variant="secondary" className="bg-blue-500">Lunas</Badge>
      case 'Terlambat':
        return <Badge variant="destructive">Terlambat</Badge>
      case 'Ditarik':
        return <Badge variant="outline">Ditarik</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-xl">Detail Pinjaman</DialogTitle>
              <DialogDescription>
                Informasi lengkap transaksi pinjaman dan riwayatnya
              </DialogDescription>
            </div>
            <div className="flex items-center space-x-2">
              {getStatusBadge(currentLoan.status)}
              <Button variant="outline" size="sm" onClick={() => onEdit(loan)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Ringkasan</TabsTrigger>
            <TabsTrigger value="collateral">Jaminan</TabsTrigger>
            <TabsTrigger value="history">Riwayat</TabsTrigger>
            <TabsTrigger value="actions">Aksi</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Information */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <DollarSign className="h-5 w-5 mr-2" />
                      Informasi Pinjaman
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">ID Pinjaman</p>
                        <p className="font-mono">{currentLoan.loanId}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Status</p>
                        {getStatusBadge(currentLoan.status)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Nilai Pinjaman</p>
                        <p className="font-bold text-lg">Rp {currentLoan.loanAmount.toLocaleString('id-ID')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Pencairan Bersih</p>
                        <p className="font-bold text-lg text-green-600">Rp {currentLoan.netDisbursement.toLocaleString('id-ID')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Suku Bunga</p>
                        <p>{currentLoan.interestRate}% per bulan</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Tenor</p>
                        <p>{currentLoan.tenor} hari</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Tanggal Mulai</p>
                        <p className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                          {format(currentLoan.startDate, 'dd MMMM yyyy', { locale: id })}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Jatuh Tempo</p>
                        <p className={`flex items-center ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
                          <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                          {format(currentLoan.dueDate, 'dd MMMM yyyy', { locale: id })}
                          {isOverdue && <AlertCircle className="h-4 w-4 ml-1 text-red-500" />}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <User className="h-5 w-5 mr-2" />
                      Informasi Pelanggan
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Nama Pelanggan</p>
                        <p className="font-medium">{currentLoan.customerName}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">ID Pelanggan</p>
                        <p className="font-mono">{currentLoan.customerId}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Summary Sidebar */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Calculator className="h-5 w-5 mr-2" />
                      Perhitungan
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Pinjaman Pokok</span>
                      <span className="font-medium">Rp {currentLoan.loanAmount.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Bunga ({currentLoan.interestRate}% x {currentLoan.tenor} hari)</span>
                      <span className="font-medium">
                        Rp {((currentLoan.loanAmount * currentLoan.interestRate * currentLoan.tenor) / (100 * 30)).toLocaleString('id-ID')}
                      </span>
                    </div>
                    {isOverdue && (
                      <div className="flex justify-between text-red-600">
                        <span className="text-sm">Denda ({daysOverdue} hari)</span>
                        <span className="font-medium">Rp {penaltyAmount.toLocaleString('id-ID')}</span>
                      </div>
                    )}
                    <div className="border-t pt-3">
                      <div className="flex justify-between">
                        <span className="font-medium">Total Tebus</span>
                        <span className="font-bold text-lg">
                          Rp {totalRedemption.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {isOverdue && (
                  <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                      <CardTitle className="flex items-center text-red-700">
                        <AlertCircle className="h-5 w-5 mr-2" />
                        Peringatan Jatuh Tempo
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-red-700 text-sm">
                        Pinjaman ini terlambat {daysOverdue} hari. 
                        Denda keterlambatan: Rp {penaltyAmount.toLocaleString('id-ID')}
                      </p>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>Status Pinjaman</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Status Saat Ini</span>
                        {getStatusBadge(currentLoan.status)}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Terlambat</span>
                        <span className={`font-medium ${isOverdue ? 'text-red-600' : 'text-green-600'}`}>
                          {isOverdue ? `${daysOverdue} hari` : 'Tidak'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Bisa Diperpanjang</span>
                        <span className="font-medium text-green-600">
                          {currentLoan.status === 'Aktif' ? 'Ya' : 'Tidak'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="collateral" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  Informasi Barang Jaminan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Nama Barang</p>
                      <p className="font-medium text-lg">{currentLoan.itemName}</p>
                    </div>
                    {currentLoan.itemDescription && (
                      <div>
                        <p className="text-sm font-medium text-gray-500">Deskripsi</p>
                        <p className="text-gray-700">{currentLoan.itemDescription}</p>
                      </div>
                    )}
                  </div>
                  <div>
                    {currentLoan.itemImages && currentLoan.itemImages.length > 0 ? (
                      <div>
                        <p className="text-sm font-medium text-gray-500 mb-2">Foto Barang ({currentLoan.itemImages.length} foto)</p>
                        <div className="grid grid-cols-2 gap-2">
                          {currentLoan.itemImages.map((image, index) => (
                            <img 
                              key={index}
                              src={image} 
                              alt={`${currentLoan.itemName} - Foto ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg border cursor-pointer hover:opacity-90 transition-opacity"
                              onClick={() => {
                                // Open image in full size
                                const img = new Image()
                                img.src = image
                                const w = window.open('')
                                w?.document.write(img.outerHTML)
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-48 bg-gray-100 rounded-lg border">
                        <div className="text-center">
                          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-500">Tidak ada foto</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Riwayat Perpanjangan</CardTitle>
                  <CardDescription>Log perpanjangan pinjaman</CardDescription>
                </CardHeader>
                <CardContent>
                  {currentLoan.extensions && currentLoan.extensions.length > 0 ? (
                    <div className="space-y-3">
                      {currentLoan.extensions.map((extension, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">Perpanjangan #{index + 1}</p>
                              <p className="text-sm text-gray-500">
                                {format(new Date(extension.extensionDate), 'dd MMM yyyy', { locale: id })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">Rp {extension.totalFee.toLocaleString('id-ID')}</p>
                              <p className="text-sm text-gray-500">Biaya</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Belum ada riwayat perpanjangan</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Riwayat Penebusan</CardTitle>
                  <CardDescription>Log penebusan pinjaman</CardDescription>
                </CardHeader>
                <CardContent>
                  {currentLoan.redemptions && currentLoan.redemptions.length > 0 ? (
                    <div className="space-y-3">
                      {currentLoan.redemptions.map((redemption, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">Penebusan</p>
                              <p className="text-sm text-gray-500">
                                {format(new Date(redemption.redemptionDate), 'dd MMM yyyy', { locale: id })}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">Rp {redemption.totalAmount.toLocaleString('id-ID')}</p>
                              <p className="text-sm text-gray-500">Total</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Belum ada riwayat penebusan</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="actions" className="space-y-6">
            {showInstallmentForm ? (
              <InstallmentForm
                loan={currentLoan}
                onClose={() => {
                  setShowInstallmentForm(false)
                  handleInstallmentSuccess()
                }}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {currentLoan.status === 'Aktif' && (
                  <>
                    <ExtensionForm 
                      loan={loan}
                      onSuccess={onRefresh}
                      trigger={
                        <Button className="w-full" variant="default">
                          <Calculator className="h-4 w-4 mr-2" />
                          Perpanjang Pinjaman
                        </Button>
                      }
                    />
                    <Button 
                      className="w-full" 
                      variant="default"
                      onClick={() => setShowInstallmentForm(true)}
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Bayar Cicilan
                    </Button>
                    <Button className="w-full" variant="default">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Tebus Pinjaman
                    </Button>
                  </>
                )}
                <Button className="w-full" variant="outline" onClick={() => onEdit(loan)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Data
                </Button>
                <Button className="w-full" variant="outline">
                  <Package className="h-4 w-4 mr-2" />
                  Lihat Inventaris
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}