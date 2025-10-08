const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || ''

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      const data = await response.json()

      if (!response.ok) {
        return { error: data.error || 'Request failed' }
      }

      return { data }
    } catch (error) {
      console.error('API request error:', error)
      return { error: 'Network error' }
    }
  }

  // Customer APIs
  async getCustomers(search?: string) {
    const params = search ? `?search=${encodeURIComponent(search)}` : ''
    return this.request<any[]>(`/api/customers${params}`)
  }

  async getCustomer(id: string) {
    return this.request<any>(`/api/customers/${id}`)
  }

  async createCustomer(customerData: any) {
    return this.request<any>('/api/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    })
  }

  async updateCustomer(id: string, customerData: any) {
    return this.request<any>(`/api/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    })
  }

  async deleteCustomer(id: string) {
    return this.request<any>(`/api/customers/${id}`, {
      method: 'DELETE',
    })
  }

  // Loan APIs
  async getLoans(search?: string, status?: string) {
    const params = new URLSearchParams()
    if (search) params.append('search', search)
    if (status) params.append('status', status)
    
    return this.request<any[]>(`/api/loans?${params.toString()}`)
  }

  async getLoan(id: string) {
    return this.request<any>(`/api/loans/${id}`)
  }

  async createLoan(loanData: any) {
    return this.request<any>('/api/loans', {
      method: 'POST',
      body: JSON.stringify(loanData),
    })
  }

  async updateLoan(id: string, loanData: any) {
    return this.request<any>(`/api/loans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(loanData),
    })
  }

  async deleteLoan(id: string) {
    return this.request<any>(`/api/loans/${id}`, {
      method: 'DELETE',
    })
  }
}

export const api = new ApiClient()