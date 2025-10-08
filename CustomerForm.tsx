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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface CustomerFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CustomerFormData) => void
}

interface CustomerFormData {
  customerId: string
  name: string
  birthDate: Date
  gender: string
  nik: string
  address: string
  phone: string
  occupation: string
  infoSource: string
}

export function CustomerForm({ open, onOpenChange, onSubmit }: CustomerFormProps) {
  const [formData, setFormData] = useState<CustomerFormData>({
    customerId: '',
    name: '',
    birthDate: new Date(),
    gender: '',
    nik: '',
    address: '',
    phone: '',
    occupation: '',
    infoSource: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.gender) {
      return
    }
    
    onSubmit(formData)
    setFormData({
      customerId: '',
      name: '',
      birthDate: new Date(),
      gender: '',
      nik: '',
      address: '',
      phone: '',
      occupation: '',
      infoSource: ''
    })
    onOpenChange(false)
  }

  const generateCustomerId = () => {
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `CUS${timestamp}${random}`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Pelanggan Baru</DialogTitle>
          <DialogDescription>
            Masukkan data lengkap pelanggan untuk sistem gadai
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerId">ID Pelanggan</Label>
              <div className="flex space-x-2">
                <Input
                  id="customerId"
                  value={formData.customerId}
                  onChange={(e) => setFormData(prev => ({ ...prev, customerId: e.target.value }))}
                  placeholder="Auto generate"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFormData(prev => ({ ...prev, customerId: generateCustomerId() }))}
                >
                  Generate
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Masukkan nama lengkap"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="birthDate">Tanggal Lahir</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.birthDate ? (
                      format(formData.birthDate, "PPP", { locale: id })
                    ) : (
                      <span>Pilih tanggal</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.birthDate}
                    onSelect={(date) => date && setFormData(prev => ({ ...prev, birthDate: date }))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Jenis Kelamin *</Label>
              <RadioGroup
                value={formData.gender}
                onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                className="flex space-x-4"
                required
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="L" id="laki-laki" />
                  <Label htmlFor="laki-laki">Laki-laki</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="P" id="perempuan" />
                  <Label htmlFor="perempuan">Perempuan</Label>
                </div>
              </RadioGroup>
              {formData.gender === '' && (
                <p className="text-sm text-red-500">Jenis kelamin wajib dipilih</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="nik">NIK</Label>
              <Input
                id="nik"
                value={formData.nik}
                onChange={(e) => setFormData(prev => ({ ...prev, nik: e.target.value }))}
                placeholder="Nomor Induk Kependudukan"
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Alamat Lengkap</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Masukkan alamat lengkap"
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Nomor Telepon</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Nomor telepon aktif"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="occupation">Pekerjaan</Label>
              <Input
                id="occupation"
                value={formData.occupation}
                onChange={(e) => setFormData(prev => ({ ...prev, occupation: e.target.value }))}
                placeholder="Pekerjaan saat ini"
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="infoSource">Sumber Informasi</Label>
              <Select
                value={formData.infoSource}
                onValueChange={(value) => setFormData(prev => ({ ...prev, infoSource: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih sumber informasi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="media_sosial">Media Sosial</SelectItem>
                  <SelectItem value="teman">Teman/Kerabat</SelectItem>
                  <SelectItem value="spanduk">Spanduk/Baliho</SelectItem>
                  <SelectItem value="google">Google/Internet</SelectItem>
                  <SelectItem value="langganan">Pelanggan Langganan</SelectItem>
                  <SelectItem value="lainnya">Lainnya</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">
              Simpan Pelanggan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}