'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Eye, Edit, Trash2, Calendar, AlertCircle, CheckCircle, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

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
}

interface LoanListProps {
  loans: Loan[]
  onView: (loan: Loan) => void
  onEdit: (loan: Loan) => void
  onDelete: (loanId: string) => void
}

export function LoanList({ loans, onView, onEdit, onDelete }: LoanListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredLoans = loans.filter(loan => {
    const matchesSearch = 
      loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.itemName.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || loan.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Aktif':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'Lunas':
        return <CheckCircle className="h-4 w-4 text-blue-500" />
      case 'Terlambat':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'Ditarik':
        return <Clock className="h-4 w-4 text-gray-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const isOverdue = (dueDate: Date) => {
    return new Date() > dueDate
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Data Pinjaman</CardTitle>
            <CardDescription>Daftar semua transaksi pinjaman</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua</SelectItem>
                <SelectItem value="Aktif">Aktif</SelectItem>
                <SelectItem value="Lunas">Lunas</SelectItem>
                <SelectItem value="Terlambat">Terlambat</SelectItem>
                <SelectItem value="Ditarik">Ditarik</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari pinjaman..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-64"
              />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filteredLoans.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || statusFilter !== 'all' ? 'Tidak ada hasil pencarian' : 'Belum ada data pinjaman'}
            </h3>
            <p className="text-gray-500">
              {searchTerm || statusFilter !== 'all' 
                ? 'Coba kata kunci pencarian atau filter lain' 
                : 'Mulai dengan membuat pinjaman pertama'
              }
            </p>
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Pinjaman</TableHead>
                  <TableHead>Pelanggan</TableHead>
                  <TableHead>Barang Jaminan</TableHead>
                  <TableHead>Nilai Pinjaman</TableHead>
                  <TableHead>Tanggal Mulai</TableHead>
                  <TableHead>Jatuh Tempo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLoans.map((loan) => (
                  <TableRow key={loan.id} className={isOverdue(loan.dueDate) && loan.status === 'Aktif' ? 'bg-red-50' : ''}>
                    <TableCell className="font-medium">{loan.loanId}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{loan.customerName}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{loan.itemName}</p>
                        {loan.itemDescription && (
                          <p className="text-sm text-gray-500 truncate max-w-xs">
                            {loan.itemDescription}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">Rp {loan.loanAmount.toLocaleString('id-ID')}</p>
                        <p className="text-sm text-gray-500">
                          Bunga: {loan.interestRate}%
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1 text-gray-400" />
                        {format(loan.startDate, 'dd MMM yyyy', { locale: id })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`flex items-center ${isOverdue(loan.dueDate) && loan.status === 'Aktif' ? 'text-red-600 font-medium' : ''}`}>
                        <Calendar className="h-3 w-3 mr-1 text-gray-400" />
                        {format(loan.dueDate, 'dd MMM yyyy', { locale: id })}
                        {isOverdue(loan.dueDate) && loan.status === 'Aktif' && (
                          <AlertCircle className="h-3 w-3 ml-1 text-red-500" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(loan.status)}
                        {getStatusBadge(loan.status)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onView(loan)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(loan)}
                          disabled={loan.status === 'Lunas'}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(loan.id)}
                          className="text-red-600 hover:text-red-700"
                          disabled={loan.status === 'Lunas'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}