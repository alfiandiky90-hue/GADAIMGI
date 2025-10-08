'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Eye, 
  Package, 
  User,
  Calendar,
  DollarSign,
  Camera,
  FileText,
  MapPin,
  Phone
} from 'lucide-react'

interface InventoryDetailModalProps {
  inventoryItem: any
  trigger?: React.ReactNode
}

export function InventoryDetailModal({ inventoryItem, trigger }: InventoryDetailModalProps) {
  const [open, setOpen] = useState(false)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Aktif': return 'bg-green-100 text-green-800'
      case 'Jatuh Tempo': return 'bg-yellow-100 text-yellow-800'
      case 'Denda': return 'bg-red-100 text-red-800'
      case 'Tebus': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'Baik': return 'bg-green-100 text-green-800'
      case 'Cukup Baik': return 'bg-yellow-100 text-yellow-800'
      case 'Rusak Ringan': return 'bg-orange-100 text-orange-800'
      case 'Rusak Berat': return 'bg-red-100 text-red-800'
      case 'Ditebus': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm">
            <Eye className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detail Barang - {inventoryItem.loan.loanId}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Info */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">{inventoryItem.loan.itemName}</h3>
                <p className="text-sm text-gray-600">Loan ID: {inventoryItem.loan.loanId}</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Badge className={getStatusColor(inventoryItem.loan.status)}>
                {inventoryItem.loan.status}
              </Badge>
              <Badge className={getConditionColor(inventoryItem.condition)}>
                {inventoryItem.condition}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Informasi Nasabah */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <User className="mr-2 h-5 w-5" />
                  Informasi Nasabah
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Nama Lengkap</p>
                    <p className="font-medium">{inventoryItem.loan.customer.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Customer ID</p>
                    <p className="font-medium">{inventoryItem.loan.customer.customerId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">No. Telepon</p>
                    <p className="font-medium">{inventoryItem.loan.customer.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <Badge className={getStatusColor(inventoryItem.loan.status)}>
                      {inventoryItem.loan.status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informasi Pinjaman */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <DollarSign className="mr-2 h-5 w-5" />
                  Informasi Pinjaman
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Nilai Pinjaman</p>
                    <p className="font-medium text-lg">{formatCurrency(inventoryItem.loan.loanAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Netto Cair</p>
                    <p className="font-medium text-lg text-green-600">
                      {formatCurrency(inventoryItem.loan.netDisbursement)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tanggal Gadai</p>
                    <p className="font-medium">{formatDate(inventoryItem.loan.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Jatuh Tempo</p>
                    <p className="font-medium">{formatDate(inventoryItem.loan.dueDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tenor</p>
                    <p className="font-medium">{inventoryItem.loan.tenor} hari</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Suku Bunga</p>
                    <p className="font-medium">{inventoryItem.loan.interestRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detail Barang */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Package className="mr-2 h-5 w-5" />
                Detail Barang
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Nama Barang</p>
                      <p className="font-medium text-lg">{inventoryItem.loan.itemName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Deskripsi</p>
                      <p className="text-sm">
                        {inventoryItem.loan.itemDescription || 'Tidak ada deskripsi'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Kondisi Barang</p>
                      <Badge className={getConditionColor(inventoryItem.condition)}>
                        {inventoryItem.condition}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Catatan Tambahan</p>
                      <p className="text-sm">
                        {inventoryItem.notes || 'Tidak ada catatan'}
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-2">Foto Barang</p>
                  {inventoryItem.loan.itemImages && inventoryItem.loan.itemImages.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {inventoryItem.loan.itemImages.map((image: string, index: number) => (
                        <div key={index} className="border rounded-lg overflow-hidden">
                          <img
                            src={image}
                            alt={`${inventoryItem.loan.itemName} - Foto ${index + 1}`}
                            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => {
                              // Open image in full size
                              const img = new Image()
                              img.src = image
                              const w = window.open('')
                              w?.document.write(img.outerHTML)
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">Tidak ada foto</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Timeline & Riwayat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="w-3 h-3 bg-blue-600 rounded-full mt-1"></div>
                  <div>
                    <p className="font-medium">Barang Masuk</p>
                    <p className="text-sm text-gray-600">
                      {formatDate(inventoryItem.createdAt)} - Barang diterima dan disimpan di inventory
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-3 h-3 bg-green-600 rounded-full mt-1"></div>
                  <div>
                    <p className="font-medium">Pinjaman Aktif</p>
                    <p className="text-sm text-gray-600">
                      {formatDate(inventoryItem.loan.startDate)} - Transaksi gadai berhasil dibuat
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className={`w-3 h-3 rounded-full mt-1 ${
                    inventoryItem.loan.status === 'Tebus' ? 'bg-blue-600' : 'bg-yellow-600'
                  }`}></div>
                  <div>
                    <p className="font-medium">
                      {inventoryItem.loan.status === 'Tebus' ? 'Barang Ditebus' : 'Jatuh Tempo'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {inventoryItem.loan.status === 'Tebus' 
                        ? `Barang telah dikembalikan kepada nasabah`
                        : `Jatuh tempo pada ${formatDate(inventoryItem.loan.dueDate)}`
                      }
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Tutup
            </Button>
            <Button>
              Cetak Detail
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}