import { ZAI } from 'z-ai-web-dev-sdk'

export interface NotificationData {
  title: string
  message: string
  type?: 'info' | 'success' | 'warning' | 'error'
  relatedId?: string
  relatedType?: string
  actionUrl?: string
  metadata?: any
}

export async function createNotification(data: NotificationData) {
  try {
    const response = await fetch('/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      throw new Error('Failed to create notification')
    }

    return await response.json()
  } catch (error) {
    console.error('Error creating notification:', error)
  }
}

// Predefined notification templates
export const NotificationTemplates = {
  // Loan notifications
  loanCreated: (loanId: string, customerName: string, itemName: string) => ({
    title: 'Pinjaman Baru',
    message: `Pinjaman ${loanId} untuk ${customerName} - ${itemName} telah dibuat`,
    type: 'success' as const,
    relatedId: loanId,
    relatedType: 'loan',
    actionUrl: '/transactions'
  }),

  loanExtended: (loanId: string, customerName: string, extensionFee: number) => ({
    title: 'Pinjaman Diperpanjang',
    message: `Pinjaman ${loanId} untuk ${customerName} telah diperpanjang (Biaya: Rp ${extensionFee.toLocaleString('id-ID')})`,
    type: 'info' as const,
    relatedId: loanId,
    relatedType: 'loan',
    actionUrl: '/extensions'
  }),

  loanRedeemed: (loanId: string, customerName: string, itemName: string) => ({
    title: 'Barang Ditebus',
    message: `${customerName} telah menebus ${itemName} (Pinjaman: ${loanId})`,
    type: 'success' as const,
    relatedId: loanId,
    relatedType: 'loan',
    actionUrl: '/transactions'
  }),

  loanOverdue: (loanId: string, customerName: string, daysOverdue: number) => ({
    title: 'Pinjaman Jatuh Tempo',
    message: `Pinjaman ${loanId} untuk ${customerName} terlambat ${daysOverdue} hari`,
    type: 'warning' as const,
    relatedId: loanId,
    relatedType: 'loan',
    actionUrl: '/extensions'
  }),

  // Payment notifications
  installmentPaid: (loanId: string, customerName: string, amount: number) => ({
    title: 'Cicilan Dibayar',
    message: `${customerName} membayar cicilan Rp ${amount.toLocaleString('id-ID')} untuk pinjaman ${loanId}`,
    type: 'success' as const,
    relatedId: loanId,
    relatedType: 'payment',
    actionUrl: '/extensions'
  }),

  // Customer notifications
  customerCreated: (customerId: string, customerName: string) => ({
    title: 'Nasabah Baru',
    message: `Nasabah ${customerName} (${customerId}) telah didaftarkan`,
    type: 'info' as const,
    relatedId: customerId,
    relatedType: 'customer',
    actionUrl: '/customers'
  }),

  // System notifications
  systemAlert: (message: string) => ({
    title: 'Peringatan Sistem',
    message,
    type: 'warning' as const
  }),

  systemError: (message: string) => ({
    title: 'Error Sistem',
    message,
    type: 'error' as const
  })
}

// Function to create notifications for loan operations
export class NotificationService {
  static async loanCreated(loanId: string, customerName: string, itemName: string) {
    await createNotification(NotificationTemplates.loanCreated(loanId, customerName, itemName))
  }

  static async loanExtended(loanId: string, customerName: string, extensionFee: number) {
    await createNotification(NotificationTemplates.loanExtended(loanId, customerName, extensionFee))
  }

  static async loanRedeemed(loanId: string, customerName: string, itemName: string) {
    await createNotification(NotificationTemplates.loanRedeemed(loanId, customerName, itemName))
  }

  static async loanOverdue(loanId: string, customerName: string, daysOverdue: number) {
    await createNotification(NotificationTemplates.loanOverdue(loanId, customerName, daysOverdue))
  }

  static async installmentPaid(loanId: string, customerName: string, amount: number) {
    await createNotification(NotificationTemplates.installmentPaid(loanId, customerName, amount))
  }

  static async customerCreated(customerId: string, customerName: string) {
    await createNotification(NotificationTemplates.customerCreated(customerId, customerName))
  }

  static async systemAlert(message: string) {
    await createNotification(NotificationTemplates.systemAlert(message))
  }

  static async systemError(message: string) {
    await createNotification(NotificationTemplates.systemError(message))
  }
}