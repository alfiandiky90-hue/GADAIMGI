'use client'

import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Camera, Download, X } from 'lucide-react'
import { useState } from 'react'

interface ReceiptViewerProps {
  receipt?: string
  className?: string
}

export function ReceiptViewer({ receipt, className }: ReceiptViewerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleDownload = () => {
    if (receipt) {
      const link = document.createElement('a')
      link.href = receipt
      link.download = `receipt-${Date.now()}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  if (!receipt) {
    return (
      <div className={`w-8 h-8 border-2 border-dashed border-gray-300 rounded flex items-center justify-center ${className}`}>
        <Camera className="h-4 w-4 text-gray-400" />
      </div>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className={`w-8 h-8 border rounded overflow-hidden cursor-pointer hover:opacity-80 transition-opacity ${className}`}>
          <img
            src={receipt}
            alt="Receipt"
            className="w-full h-full object-cover"
          />
        </div>
      </DialogTrigger>
      <DialogContent className="max-w-4xl w-full p-0">
        <div className="relative">
          <div className="absolute top-4 right-4 z-10 flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownload}
              className="bg-white/90 hover:bg-white"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="bg-white/90 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="bg-black/5 p-4">
            <img
              src={receipt}
              alt="Receipt Full Size"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}