'use client'

import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { 
  Search, 
  Plus, 
  DollarSign,
  Calendar,
  Package,
  AlertCircle,
  RefreshCw,
  Clock,
  Gavel,
  Filter,
  Download,
  Printer,
  Eye,
  X,
  User
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { TransactionForm } from '@/components/transactions/transaction-form'

interface Transaction {
  id: string
  loanId: string
  customerId: string
  customer: {
    name: string
    customerId: string
    phone: string
  }
  itemName: string
  inventoryCondition: string
  inventoryNotes: string
  loanAmount: number
  interestRate: number
  netDisbursement: number
  tenor: number
  startDate: string
  dueDate: string
  status: string
  createdAt: string
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [lastUpdateCheck, setLastUpdateCheck] = useState<Date | null>(null)
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/loans')
      if (response.ok) {
        const data = await response.json()
        setTransactions(data)
      }
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const checkAndUpdateOverdueLoans = async () => {
    setUpdatingStatus(true)
    try {
      const response = await fetch('/api/loans/update-overdue', {
        method: 'POST'
      })
      
      if (response.ok) {
        const result = await response.json()
        console.log(result.message)
        
        // Refresh transactions to show updated statuses
        await fetchTransactions()
        setLastUpdateCheck(new Date())
        
        // Show success message if any loans were updated
        if (result.updatedLoans && result.updatedLoans.length > 0) {
          alert(`✅ ${result.message}`)
        }
      }
    } catch (error) {
      console.error('Error updating overdue loans:', error)
      alert('❌ Gagal memperbarui status pinjaman yang lewat jatuh tempo')
    } finally {
      setUpdatingStatus(false)
    }
  }

  // Auto-check for overdue loans every hour
  useEffect(() => {
    const interval = setInterval(() => {
      checkAndUpdateOverdueLoans()
    }, 60 * 60 * 1000) // 1 hour

    // Check immediately on component mount
    checkAndUpdateOverdueLoans()

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    fetchTransactions()
  }, [refreshKey])

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.itemName.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter
    
    let matchesDate = true
    if (dateFilter) {
      const filterDate = new Date(dateFilter)
      const transactionDate = new Date(transaction.dueDate)
      matchesDate = transactionDate.toDateString() === filterDate.toDateString()
    }
    
    return matchesSearch && matchesStatus && matchesDate
  })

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
      case 'Lelang': return 'bg-purple-100 text-purple-800'
      case 'Lunas': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'Sangat Baik': return 'bg-green-100 text-green-800'
      case 'Baik': return 'bg-blue-100 text-blue-800'
      case 'Cukup Baik': return 'bg-yellow-100 text-yellow-800'
      case 'Buruk': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleShowDetail = (transaction: Transaction) => {
    setSelectedTransaction(transaction)
    setShowDetailModal(true)
  }

  const calculateStats = () => {
    const active = transactions.filter(t => t.status === 'Aktif').length
    const overdue = transactions.filter(t => t.status === 'Jatuh Tempo').length
    const penalty = transactions.filter(t => t.status === 'Denda').length
    const auction = transactions.filter(t => t.status === 'Lelang').length
    const redeemed = transactions.filter(t => t.status === 'Lunas').length
    const totalLoan = transactions.reduce((sum, t) => sum + t.loanAmount, 0)
    const totalInterest = transactions.reduce((sum, t) => sum + (t.loanAmount * t.interestRate / 100), 0)

    return { active, overdue, penalty, auction, redeemed, totalLoan, totalInterest }
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const printContent = `
      <html>
        <head>
          <title>Laporan Transaksi Gadai</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #1e40af; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f3f4f6; font-weight: bold; }
            .stats { display: flex; gap: 20px; margin-bottom: 20px; }
            .stat-card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
            .header-info { margin-bottom: 20px; }
            @media print { body { margin: 10px; } }
          </style>
        </head>
        <body>
          <div class="header-info">
            <h1>Laporan Transaksi Gadai</h1>
            <p>Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}</p>
            ${dateFilter ? `<p>Filter Tanggal: ${new Date(dateFilter).toLocaleDateString('id-ID')}</p>` : ''}
            ${statusFilter !== 'all' ? `<p>Filter Status: ${statusFilter}</p>` : ''}
          </div>
          
          <div class="stats">
            <div class="stat-card">
              <h3>Pinjaman Aktif</h3>
              <p>${stats.active} transaksi</p>
            </div>
            <div class="stat-card">
              <h3>Jatuh Tempo</h3>
              <p>${stats.overdue} transaksi</p>
            </div>
            <div class="stat-card">
              <h3>Denda</h3>
              <p>${stats.penalty} transaksi</p>
            </div>
            <div class="stat-card">
              <h3>Lelang</h3>
              <p>${stats.auction} transaksi</p>
            </div>
            <div class="stat-card">
              <h3>Lunas</h3>
              <p>${stats.redeemed} transaksi</p>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Loan ID</th>
                <th>Nasabah</th>
                <th>Barang Gadai</th>
                <th>Nilai Pinjaman</th>
                <th>Net Cair</th>
                <th>Tenor</th>
                <th>Tanggal Jatuh Tempo</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredTransactions.map(transaction => `
                <tr>
                  <td>${transaction.loanId}</td>
                  <td>${transaction.customer.name}</td>
                  <td>${transaction.itemName}</td>
                  <td>${formatCurrency(transaction.loanAmount)}</td>
                  <td>${formatCurrency(transaction.netDisbursement)}</td>
                  <td>${transaction.tenor} hari</td>
                  <td>${formatDate(transaction.dueDate)}</td>
                  <td>${transaction.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div style="margin-top: 20px;">
            <p><strong>Total Pinjaman:</strong> ${formatCurrency(stats.totalLoan)}</p>
            <p><strong>Total Bunga Estimasi:</strong> ${formatCurrency(stats.totalInterest)}</p>
            <p><strong>Total Transaksi:</strong> ${filteredTransactions.length}</p>
          </div>
        </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.print()
  }

  const handleExportPDF = async () => {
    try {
      // Create CSV content as fallback (PDF generation would require additional library)
      const headers = ['Loan ID', 'Nasabah', 'Barang', 'Nilai Pinjaman', 'Net Cair', 'Tenor', 'Jatuh Tempo', 'Status']
      const csvContent = [
        headers.join(','),
        ...filteredTransactions.map(transaction => [
          transaction.loanId,
          `"${transaction.customer.name}"`,
          `"${transaction.itemName}"`,
          transaction.loanAmount,
          transaction.netDisbursement,
          `${transaction.tenor} hari`,
          formatDate(transaction.dueDate),
          transaction.status
        ].join(','))
      ].join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `laporan-transaksi-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      alert('✅ Data berhasil diekspor ke CSV')
    } catch (error) {
      console.error('Error exporting data:', error)
      alert('❌ Gagal mengekspor data')
    }
  }

  const stats = calculateStats()

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Memuat data transaksi...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold text-gray-900">Transaksi Gadai</h1>
              <div className="flex items-center text-sm text-gray-500">
                <RefreshCw className={`h-4 w-4 mr-1 ${updatingStatus ? 'animate-spin' : ''}`} />
                <span>Auto-update: {updatingStatus ? 'Checking...' : 'Active'}</span>
              </div>
            </div>
            <p className="text-gray-600 mt-1">Kelola transaksi gadai baru dan existing</p>
            {lastUpdateCheck && (
              <p className="text-xs text-gray-500 mt-1">
                Terakhir diperiksa: {lastUpdateCheck.toLocaleTimeString('id-ID')}
              </p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={checkAndUpdateOverdueLoans}
              disabled={updatingStatus}
              className="flex items-center space-x-2"
            >
              <RefreshCw className={`h-4 w-4 ${updatingStatus ? 'animate-spin' : ''}`} />
              <span>Update Status</span>
            </Button>
            <TransactionForm onSuccess={() => setRefreshKey(prev => prev + 1)} />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pinjaman Aktif</CardTitle>
              <DollarSign className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.active}</div>
              <p className="text-xs text-green-100 mt-1">
                Total {formatCurrency(stats.totalLoan)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-600 to-yellow-700 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jatuh Tempo</CardTitle>
              <AlertCircle className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.overdue}</div>
              <p className="text-xs text-yellow-100 mt-1">
                Perlu follow up
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-600 to-red-700 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Denda</CardTitle>
              <Clock className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.penalty}</div>
              <p className="text-xs text-red-100 mt-1">
                Terkena denda
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lelang</CardTitle>
              <Gavel className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.auction}</div>
              <p className="text-xs text-purple-100 mt-1">
                Lewat 15 hari jatuh tempo
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sudah Ditebus</CardTitle>
              <Calendar className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.redeemed}</div>
              <p className="text-xs text-blue-100 mt-1">
                Bulan ini
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Daftar Transaksi</span>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center space-x-2"
                >
                  <Filter className="h-4 w-4" />
                  <span>Filter</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  className="flex items-center space-x-2"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportPDF}
                  className="flex items-center space-x-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </Button>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Cari transaksi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </CardTitle>
            
            {showFilters && (
              <div className="flex items-center space-x-4 pt-4 border-t">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Filter Tanggal Jatuh Tempo</label>
                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="w-48"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Filter Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Pilih status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="Aktif">Aktif</SelectItem>
                      <SelectItem value="Jatuh Tempo">Jatuh Tempo</SelectItem>
                      <SelectItem value="Denda">Denda</SelectItem>
                      <SelectItem value="Lelang">Lelang</SelectItem>
                      <SelectItem value="Lunas">Lunas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {(dateFilter || statusFilter !== 'all') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDateFilter('')
                      setStatusFilter('all')
                    }}
                    className="mt-6"
                  >
                    Reset Filter
                  </Button>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Loan ID</TableHead>
                    <TableHead>Nasabah</TableHead>
                    <TableHead>Barang Gadai</TableHead>
                    <TableHead>Nilai Pinjaman</TableHead>
                    <TableHead>Net Cair</TableHead>
                    <TableHead>Tenor</TableHead>
                    <TableHead>Tanggal Jatuh Tempo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        <div className="text-center">
                          <Package className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-500">Belum ada transaksi</p>
                          <p className="text-sm text-gray-400">Tambah transaksi gadai baru untuk memulai</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactions.map((transaction) => (
                      <TableRow key={transaction.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          <Badge variant="secondary">{transaction.loanId}</Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{transaction.customer.name}</p>
                            <p className="text-sm text-gray-500">{transaction.customer.customerId} • {transaction.customer.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{transaction.itemName}</p>
                            {transaction.inventoryNotes && (
                              <p className="text-sm text-gray-600 mt-1 max-w-xs truncate" title={transaction.inventoryNotes}>
                                {transaction.inventoryNotes}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-2">
                              <Badge className={`text-xs ${getConditionColor(transaction.inventoryCondition)}`}>
                                {transaction.inventoryCondition}
                              </Badge>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(transaction.loanAmount)}
                        </TableCell>
                        <TableCell className="font-medium text-green-600">
                          {formatCurrency(transaction.netDisbursement)}
                        </TableCell>
                        <TableCell>{transaction.tenor} hari</TableCell>
                        <TableCell>{formatDate(transaction.dueDate)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(transaction.status)}>
                            {transaction.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => handleShowDetail(transaction)}>
                              <Eye className="h-4 w-4 mr-1" />
                              Detail
                            </Button>
                            {transaction.status === 'Aktif' && (
                              <Button variant="ghost" size="sm">
                                Perpanjang
                              </Button>
                            )}
                            {transaction.status !== 'Lunas' && transaction.status !== 'Lelang' && (
                              <Button variant="ghost" size="sm">
                                Tebus
                              </Button>
                            )}
                            {transaction.status === 'Lelang' && (
                              <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700">
                                Proses Lelang
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Detail Modal */}
        <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Detail Transaksi Gadai</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDetailModal(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogTitle>
            </DialogHeader>
            
            {selectedTransaction && (
              <div className="space-y-6">
                {/* Informasi Pinjaman */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <DollarSign className="mr-2 h-5 w-5" />
                      Informasi Pinjaman
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Loan ID</p>
                        <p className="font-medium">{selectedTransaction.loanId}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <Badge className={getStatusColor(selectedTransaction.status)}>
                          {selectedTransaction.status}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Nilai Pinjaman</p>
                        <p className="font-medium">{formatCurrency(selectedTransaction.loanAmount)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Net Cair</p>
                        <p className="font-medium text-green-600">{formatCurrency(selectedTransaction.netDisbursement)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Suku Bunga</p>
                        <p className="font-medium">{selectedTransaction.interestRate}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Tenor</p>
                        <p className="font-medium">{selectedTransaction.tenor} hari</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Tanggal Mulai</p>
                        <p className="font-medium">{formatDate(selectedTransaction.startDate)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Tanggal Jatuh Tempo</p>
                        <p className="font-medium">{formatDate(selectedTransaction.dueDate)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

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
                        <p className="text-sm text-gray-500">Nama Nasabah</p>
                        <p className="font-medium">{selectedTransaction.customer.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">ID Nasabah</p>
                        <p className="font-medium">{selectedTransaction.customer.customerId}</p>
                      </div>
                      <div className="md:col-span-2">
                        <p className="text-sm text-gray-500">Nomor Telepon</p>
                        <p className="font-medium">{selectedTransaction.customer.phone}</p>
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
                    <div>
                      <p className="text-sm text-gray-500">Kategori Barang</p>
                      <p className="font-medium text-lg">{selectedTransaction.itemName}</p>
                    </div>
                    
                    {selectedTransaction.inventoryNotes && (
                      <div>
                        <p className="text-sm text-gray-500">Deskripsi Detail Barang</p>
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-gray-700 whitespace-pre-wrap">{selectedTransaction.inventoryNotes}</p>
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <p className="text-sm text-gray-500">Kondisi Barang</p>
                      <Badge className={`text-sm ${getConditionColor(selectedTransaction.inventoryCondition)}`}>
                        {selectedTransaction.inventoryCondition}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  )
}