'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Phone, MapPin, Calendar, Briefcase, Users, Edit, X, HandCoins } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface Customer {
  id: string
  customerId: string
  name: string
  birthDate: Date
  gender: string
  nik: string
  address: string
  phone: string
  occupation: string
  infoSource: string
  createdAt: Date
  loans?: any[]
}

interface CustomerDetailProps {
  customer: Customer | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (customer: Customer) => void
}

export function CustomerDetail({ customer, open, onOpenChange, onEdit }: CustomerDetailProps) {
  if (!customer) return null

  const activeLoans = customer.loans?.filter(loan => loan.status === 'Aktif') || []
  const totalLoanAmount = activeLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-xl">Detail Pelanggan</DialogTitle>
              <DialogDescription>
                Informasi lengkap data pelanggan dan riwayat transaksi
              </DialogDescription>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(customer)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Informasi Pribadi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">ID Pelanggan</p>
                    <p className="font-mono">{customer.customerId}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Nama Lengkap</p>
                    <p className="font-medium">{customer.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Jenis Kelamin</p>
                    <Badge variant="outline">
                      {customer.gender === 'L' ? 'Laki-laki' : customer.gender === 'P' ? 'Perempuan' : '-'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Tanggal Lahir</p>
                    <p className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                      {format(customer.birthDate, 'dd MMMM yyyy', { locale: id })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">NIK</p>
                    <p className="font-mono">{customer.nik}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Nomor Telepon</p>
                    <p className="flex items-center">
                      <Phone className="h-4 w-4 mr-1 text-gray-400" />
                      {customer.phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Pekerjaan</p>
                    <p className="flex items-center">
                      <Briefcase className="h-4 w-4 mr-1 text-gray-400" />
                      {customer.occupation}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Alamat Lengkap</p>
                  <p className="flex items-start">
                    <MapPin className="h-4 w-4 mr-1 text-gray-400 mt-0.5" />
                    {customer.address}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Sumber Informasi</p>
                    <Badge variant="outline">
                      {customer.infoSource.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Tanggal Daftar</p>
                    <p>{format(customer.createdAt, 'dd MMMM yyyy', { locale: id })}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loan History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <HandCoins className="h-5 w-5 mr-2" />
                    Riwayat Pinjaman
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-sm">
                      <span className="text-gray-500">Total Aktif: </span>
                      <span className="font-medium text-green-600">
                        Rp {totalLoanAmount.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <Badge variant="default">
                      {activeLoans.length} Pinjaman Aktif
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {customer.loans && customer.loans.length > 0 ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>ID Pinjaman</TableHead>
                          <TableHead>Barang</TableHead>
                          <TableHead>Nilai Pinjaman</TableHead>
                          <TableHead>Tanggal</TableHead>
                          <TableHead>Jatuh Tempo</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {customer.loans.map((loan) => (
                          <TableRow key={loan.id}>
                            <TableCell className="font-mono">{loan.loanId}</TableCell>
                            <TableCell>{loan.itemName}</TableCell>
                            <TableCell className="font-medium">
                              Rp {loan.loanAmount.toLocaleString('id-ID')}
                            </TableCell>
                            <TableCell>
                              {format(new Date(loan.startDate), 'dd MMM yyyy', { locale: id })}
                            </TableCell>
                            <TableCell>
                              {format(new Date(loan.dueDate), 'dd MMM yyyy', { locale: id })}
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={loan.status === 'Aktif' ? 'default' : 
                                       loan.status === 'Lunas' ? 'secondary' : 'destructive'}
                              >
                                {loan.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <HandCoins className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Belum Ada Pinjaman</h3>
                    <p className="text-gray-500">Pelanggan ini belum memiliki riwayat pinjaman</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Ringkasan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Pinjaman</span>
                  <span className="font-medium">{customer.loans?.length || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Pinjaman Aktif</span>
                  <span className="font-medium text-green-600">{activeLoans.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Total Nilai</span>
                  <span className="font-medium">
                    Rp {totalLoanAmount.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="pt-4 border-t">
                  <div className="text-sm text-gray-500 mb-2">Status Pelanggan</div>
                  <Badge 
                    variant={activeLoans.length > 0 ? "default" : "secondary"}
                    className="w-full justify-center"
                  >
                    {activeLoans.length > 0 ? 'Aktif' : 'Tidak Ada Pinjaman'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" variant="default">
                  <HandCoins className="h-4 w-4 mr-2" />
                  Buat Pinjaman Baru
                </Button>
                <Button className="w-full" variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Data Pelanggan
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}