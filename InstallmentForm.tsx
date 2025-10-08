'use client';

import { useState } from 'react';
import { useSWRConfig } from 'swr';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Calculator, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface InstallmentFormProps {
  loan: any;
  onClose: () => void;
}

export default function InstallmentForm({ loan, onClose }: InstallmentFormProps) {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { mutate } = useSWRConfig();
  const { toast } = useToast();

  // Calculate total paid installments
  const totalInstallmentsPaid = loan.payments
    ?.filter((p: any) => p.paymentType === 'Cicil')
    ?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0;

  const currentRemainingLoan = loan.loanAmount - totalInstallmentsPaid;
  const nextInstallmentNumber = (loan.payments?.filter((p: any) => p.paymentType === 'Cicil').length || 0) + 1;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(value);
  };

  const handleAmountChange = (value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/[^0-9]/g, '');
    setAmount(numericValue);
  };

  const calculateNewRemainingLoan = () => {
    const installmentAmount = parseFloat(amount) || 0;
    return currentRemainingLoan - installmentAmount;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: 'Error',
        description: 'Jumlah cicilan harus diisi',
        variant: 'destructive'
      });
      return;
    }

    const installmentAmount = parseFloat(amount);
    
    if (installmentAmount > currentRemainingLoan) {
      toast({
        title: 'Error',
        description: `Jumlah cicilan tidak boleh melebihi sisa pinjaman`,
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/loans/installment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanId: loan.id,
          amount: installmentAmount,
          paymentMethod,
          description: description || `Pembayaran Cicilan ${nextInstallmentNumber}`
        }),
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          title: 'Berhasil',
          description: result.message,
        });

        // Refresh loan data
        mutate(`/api/loans/${loan.id}`);
        mutate('/api/loans');
        
        onClose();
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Terjadi kesalahan',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Terjadi kesalahan koneksi',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const newRemainingLoan = calculateNewRemainingLoan();
  const isFullyPaid = newRemainingLoan <= 0;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Pembayaran Cicilan
        </CardTitle>
        <CardDescription>
          {loan.customer?.name} - {loan.loanNumber}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Loan Summary */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <Label className="text-sm text-muted-foreground">Nilai Pinjaman</Label>
              <p className="font-semibold">{formatCurrency(loan.loanAmount)}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Sisa Pinjaman</Label>
              <p className="font-semibold text-orange-600">{formatCurrency(currentRemainingLoan)}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Total Cicilan Dibayar</Label>
              <p className="font-semibold">{formatCurrency(totalInstallmentsPaid)}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Cicilan Ke-</Label>
              <p className="font-semibold">{nextInstallmentNumber}</p>
            </div>
          </div>

          {/* Installment Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">
              Jumlah Cicilan <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="amount"
                type="text"
                placeholder="0"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="pl-10"
                required
              />
            </div>
            {amount && parseFloat(amount) > 0 && (
              <div className="text-sm text-muted-foreground">
                Cicilan: {formatCurrency(parseFloat(amount))}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Metode Pembayaran</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih metode pembayaran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Tunai</SelectItem>
                <SelectItem value="Transfer">Transfer Bank</SelectItem>
                <SelectItem value="Digital">Pembayaran Digital</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Catatan (Opsional)</Label>
            <Textarea
              id="description"
              placeholder="Tambahkan catatan pembayaran..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          {/* Calculation Preview */}
          {amount && parseFloat(amount) > 0 && (
            <Alert>
              <AlertDescription>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Sisa Pinjaman Saat Ini:</span>
                    <span className="font-semibold">{formatCurrency(currentRemainingLoan)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pembayaran Cicilan:</span>
                    <span className="font-semibold">-{formatCurrency(parseFloat(amount))}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between">
                      <span className="font-medium">Sisa Pinjaman Baru:</span>
                      <span className={`font-bold ${isFullyPaid ? 'text-green-600' : 'text-orange-600'}`}>
                        {isFullyPaid ? 'LUNAS!' : formatCurrency(newRemainingLoan)}
                      </span>
                    </div>
                  </div>
                  {isFullyPaid && (
                    <div className="text-sm text-green-600 mt-2">
                      Pinjaman akan lunas setelah pembayaran ini!
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Warning if amount exceeds remaining loan */}
          {amount && parseFloat(amount) > currentRemainingLoan && (
            <Alert className="border-red-200 bg-red-50">
              <AlertDescription className="text-red-700">
                Jumlah cicilan melebihi sisa pinjaman!
              </AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isSubmitting || !amount || parseFloat(amount) <= 0 || parseFloat(amount) > currentRemainingLoan}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                'Bayar Cicilan'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}