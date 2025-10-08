'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Edit, 
  Package, 
  Save,
  X
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface InventoryEditModalProps {
  inventoryItem: any
  onUpdate: () => void
  trigger?: React.ReactNode
}

export function InventoryEditModal({ inventoryItem, onUpdate, trigger }: InventoryEditModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [condition, setCondition] = useState(inventoryItem.condition || 'Baik')
  const [notes, setNotes] = useState(inventoryItem.notes || '')
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/inventory/${inventoryItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          condition,
          notes
        })
      })

      if (response.ok) {
        toast({
          title: "Berhasil",
          description: "Data inventory berhasil diperbarui",
        })
        setOpen(false)
        onUpdate()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Gagal memperbarui data inventory",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Error updating inventory item:', error)
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat memperbarui data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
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
            <Edit className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Edit className="mr-2 h-5 w-5" />
            Edit Inventory - {inventoryItem.loan.loanId}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header Info */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold">{inventoryItem.loan.itemName}</h3>
                <p className="text-sm text-gray-600">{inventoryItem.loan.customer.name}</p>
              </div>
            </div>
            <Badge className={getConditionColor(inventoryItem.loan.status)}>
              {inventoryItem.loan.status}
            </Badge>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="condition">Kondisi Barang</Label>
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kondisi barang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Baik">Baik</SelectItem>
                    <SelectItem value="Cukup Baik">Cukup Baik</SelectItem>
                    <SelectItem value="Rusak Ringan">Rusak Ringan</SelectItem>
                    <SelectItem value="Rusak Berat">Rusak Berat</SelectItem>
                    <SelectItem value="Ditebus">Ditebus</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Catatan Tambahan</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Masukkan catatan tambahan tentang kondisi barang..."
                  rows={4}
                />
              </div>
            </div>
          </div>

          {/* Current Status Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Preview Perubahan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Kondisi Saat Ini:</p>
                  <Badge className={getConditionColor(inventoryItem.condition)}>
                    {inventoryItem.condition}
                  </Badge>
                </div>
                <div>
                  <p className="text-gray-600">Kondisi Baru:</p>
                  <Badge className={getConditionColor(condition)}>
                    {condition}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              <X className="h-4 w-4 mr-2" />
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}