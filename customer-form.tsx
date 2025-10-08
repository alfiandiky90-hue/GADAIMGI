'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Plus, User } from 'lucide-react'

interface CustomerFormProps {
  onSuccess?: () => void
  trigger?: React.ReactNode
  customer?: any
}

interface CustomerFormData {
  customerId: string
  name: string
  birthDate: string
  age: number
  gender: string
  nik: string
  address: string
  phone: string
  occupation: string
  infoSource: string
}

export function CustomerForm({ onSuccess, trigger, customer }: CustomerFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState<CustomerFormData>({
    customerId: customer?.customerId || '',
    name: customer?.name || '',
    birthDate: customer?.birthDate || '',
    age: customer?.age || 0,
    gender: customer?.gender || '',
    nik: customer?.nik || '',
    address: customer?.address || '',
    phone: customer?.phone || '',
    occupation: customer?.occupation || '',
    infoSource: customer?.infoSource || ''
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Auto-generate Customer ID when name or phone changes
    if ((field === 'name' || field === 'phone') && !customer) {
      const updatedData = { ...formData, [field]: value }
      const newCustomerId = generateCustomerId(updatedData.name, updatedData.phone)
      setFormData(prev => ({ ...prev, customerId: newCustomerId }))
    }
  }

  const generateCustomerId = (name: string, phone: string) => {
    // Ambil 2 huruf pertama dari nama depan, hilangkan karakter non-huruf
    const cleanName = name.trim().replace(/[^a-zA-Z\s]/g, '')
    const namePrefix = cleanName.substring(0, 2).toUpperCase()
    
    // Ambil 2 angka terakhir dari nomor telepon, hilangkan karakter non-angka
    const cleanPhone = phone.trim().replace(/\D/g, '')
    const phoneSuffix = cleanPhone.slice(-2)
    
    // Jika nama atau phone kosong atau tidak valid, fallback ke random
    if (!namePrefix || !phoneSuffix || phoneSuffix.length < 2) {
      const timestamp = Date.now().toString().slice(-6)
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
      return `CUS${timestamp}${random}`
    }
    
    return `${namePrefix}${phoneSuffix}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const url = customer ? `/api/customers/${customer.id}` : '/api/customers'
      const method = customer ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        onSuccess?.()
        setOpen(false)
        // Reset form if not editing
        if (!customer) {
          setFormData({
            customerId: '',
            name: '',
            birthDate: '',
            age: 0,
            gender: '',
            nik: '',
            address: '',
            phone: '',
            occupation: '',
            infoSource: ''
          })
        }
      } else {
        throw new Error(customer ? 'Failed to update customer' : 'Failed to create customer')
      }
    } catch (error) {
      console.error('Error saving customer:', error)
      alert(customer ? 'Gagal mengupdate nasabah' : 'Gagal menambah nasabah')
    } finally {
      setLoading(false)
    }
  }

  const occupationOptions = [
    'Pegawai Swasta',
    'Pegawai Negeri',
    'Wiraswasta',
    'Profesional (Dokter, Pengacara, dll)',
    'Ibu Rumah Tangga',
    'Pekerja Harian (Ojol/Kurir/Gudang/dll)',
    'Pelajar/Mahasiswa',
    'Pensiunan',
    'Lainnya'
  ]

  const infoSourceOptions = [
    'Media Sosial',
    'Teman/Kerabat',
    'Spanduk/Baliho',
    'Google/Internet',
    'Google Maps',
    'Langsung dari cabang',
    'Brosur',
    'Pelanggan Langganan',
    'Lainnya'
  ]

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-blue-900 hover:bg-blue-800 text-white">
            <Plus className="mr-2 h-4 w-4" />
            Tambah Nasabah
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" />
            {customer ? 'Edit Nasabah' : 'Tambah Nasabah Baru'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer ID */}
            <div className="space-y-2">
              <Label htmlFor="customerId">ID Nasabah</Label>
              <div className="flex space-x-2">
                <Input
                  id="customerId"
                  value={formData.customerId}
                  onChange={(e) => handleInputChange('customerId', e.target.value)}
                  placeholder="Auto generate"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleInputChange('customerId', generateCustomerId(formData.name, formData.phone))}
                  disabled={!!customer}
                >
                  Generate
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Format: 2 huruf nama depan + 2 angka terakhir telepon (Contoh: Diky 088291722192 = DI92)
              </p>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nama Lengkap</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Masukkan nama lengkap"
                required
              />
            </div>

            {/* Gender */}
            <div className="space-y-2">
              <Label htmlFor="gender">Jenis Kelamin</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => handleInputChange('gender', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis kelamin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">Laki-laki</SelectItem>
                  <SelectItem value="P">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Birth Date */}
            <div className="space-y-2">
              <Label htmlFor="birthDate">Tanggal Lahir</Label>
              <Input
                id="birthDate"
                type="date"
                value={formData.birthDate}
                onChange={(e) => {
                  const value = e.target.value
                  setFormData(prev => ({ ...prev, birthDate: value }))
                  
                  // Calculate age when birth date changes
                  if (value) {
                    const birthDate = new Date(value)
                    const today = new Date()
                    let age = today.getFullYear() - birthDate.getFullYear()
                    const monthDiff = today.getMonth() - birthDate.getMonth()
                    
                    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                      age--
                    }
                    
                    setFormData(prev => ({ ...prev, age: age }))
                  } else {
                    setFormData(prev => ({ ...prev, age: 0 }))
                  }
                }}
                max={new Date().toISOString().split('T')[0]}
                required
              />
              <p className="text-xs text-gray-500">
                Format: YYYY-MM-DD (contoh: 1990-01-15)
              </p>
            </div>

            {/* Age */}
            <div className="space-y-2">
              <Label htmlFor="age">Umur</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                readOnly
                className="bg-gray-50"
                placeholder="Otomatis terhitung"
              />
              <p className="text-xs text-gray-500">
                Umur dihitung otomatis dari tanggal lahir
              </p>
            </div>

            {/* NIK */}
            <div className="space-y-2">
              <Label htmlFor="nik">NIK</Label>
              <Input
                id="nik"
                value={formData.nik}
                onChange={(e) => handleInputChange('nik', e.target.value)}
                placeholder="Nomor Induk Kependudukan"
                required
              />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">Nomor Telepon</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Nomor telepon aktif"
                required
              />
            </div>

            {/* Occupation */}
            <div className="space-y-2">
              <Label htmlFor="occupation">Pekerjaan</Label>
              <Select
                value={formData.occupation}
                onValueChange={(value) => handleInputChange('occupation', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih pekerjaan" />
                </SelectTrigger>
                <SelectContent>
                  {occupationOptions.map((occupation) => (
                    <SelectItem key={occupation} value={occupation}>
                      {occupation}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Info Source */}
            <div className="space-y-2">
              <Label htmlFor="infoSource">Sumber Informasi</Label>
              <Select
                value={formData.infoSource}
                onValueChange={(value) => handleInputChange('infoSource', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih sumber informasi" />
                </SelectTrigger>
                <SelectContent>
                  {infoSourceOptions.map((source) => (
                    <SelectItem key={source} value={source}>
                      {source}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Address */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Alamat Lengkap</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Masukkan alamat lengkap"
                rows={3}
                required
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-blue-900 hover:bg-blue-800"
            >
              {loading ? 'Menyimpan...' : (customer ? 'Update Nasabah' : 'Simpan Nasabah')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}