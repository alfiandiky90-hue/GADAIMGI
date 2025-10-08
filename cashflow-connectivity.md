# Ringkasan Konektivitas Cashflow

## ✅ Transaksi yang Sudah Terhubung ke Cashflow

### 1. **Transaksi Gadai** (Baru ditambahkan)
- **API Route**: `/api/loans/route.ts` dan `/api/transactions/route.ts`
- **Tipe**: Keluar (Cash Out)
- **Jumlah**: Net Disbursement (Loan Amount - Interest)
- **Sumber**: `Gadai {loanId}`
- **Deskripsi**: `Pencairan dana gadai untuk {customerName} - {itemName}`
- **Balance Type**: Cash

### 2. **Perpanjangan Pinjaman** (Sudah ada)
- **API Route**: `/api/loans/extend/route.ts`
- **Tipe**: Masuk (Cash In)
- **Jumlah**: Total Fee (Extension Fee + Penalty Fee)
- **Sumber**: `Perpanjangan {loanId}`
- **Deskripsi**: `Biaya perpanjangan untuk {customerName} - {itemName}`
- **Balance Type**: Cash

### 3. **Tebus Barang** (Sudah ada)
- **API Route**: `/api/loans/redeem/route.ts`
- **Tipe**: Masuk (Cash In)
- **Jumlah**: Total Amount (Principal + Interest + Penalty)
- **Sumber**: `Penebusan {loanId}`
- **Deskripsi**: `Penebusan barang untuk {customerName} - {itemName}`
- **Balance Type**: Cash/Bank (tergantung payment method)

### 4. **Pembayaran Bunga/Denda** (Baru ditambahkan)
- **API Route**: `/api/payments/route.ts`
- **Tipe**: Masuk (Cash In)
- **Jumlah**: Amount
- **Sumber**: `{paymentType} {loanId}`
- **Deskripsi**: `Pembayaran {paymentType} untuk {customerName} - {itemName}`
- **Balance Type**: Cash/Bank (tergantung payment method)

## 🔄 Alur Cash Flow yang Lengkap

### Transaksi Gadai Baru:
1. **Cash Out**: Net disbursement diberikan ke nasabah
2. **Cash In**: Bunga/denda dibayar nasabah (jika ada)
3. **Cash In**: Perpanjangan fee (jika diperpanjang)
4. **Cash In**: Penebusan penuh (jika ditebus)

### Contoh Flow:
- Gadai Rp 1.000.000 (Cash Out: Rp 900.000)
- Perpanjangan (Cash In: Rp 100.000)
- Penebusan (Cash In: Rp 1.000.000)

## 📊 Dashboard & Laporan
- **Cash Flow API**: `/api/cashflow/route.ts`
- **Reports API**: `/api/reports/route.ts`
- **Dashboard Stats**: Menghitung total outstanding, dll.

## 🎯 Status Integrasi
- ✅ Gadai → Cashflow
- ✅ Perpanjangan → Cashflow  
- ✅ Tebus Barang → Cashflow
- ✅ Pembayaran Manual → Cashflow
- ✅ Activity Log untuk semua transaksi
- ✅ Dashboard integration

## 🔧 Yang Perlu Ditambahkan
- Form pembayaran bunga/denda di UI
- Laporan cash flow yang lebih detail
- Filter cash flow berdasarkan jenis transaksi