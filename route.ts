import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Build where clause for date filtering
    const whereClause: any = {}
    if (startDate && endDate) {
      whereClause.startDate = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    // Get all loans with item names
    const loans = await db.loan.findMany({
      where: whereClause,
      select: {
        itemName: true,
        loanAmount: true
      }
    })

    // Categorize items based on keywords (same as frontend)
    const itemCategories = {
      'Logam Mulia': ['emas', 'logam mulia', 'gold', 'perak', 'silver', 'platina', 'platinum', 'gelang', 'kalung', 'cincin', 'anting'],
      'Kendaraan': ['motor', 'mobil', 'sepeda motor', 'kendaraan', 'car', 'motorcycle', 'vehicle'],
      'Elektronik': ['hp', 'handphone', 'smartphone', 'laptop', 'komputer', 'tv', 'televisi', 'kamera', 'elektronik', 'electronic', 'gadget'],
      'Perhiasan': ['perhiasan', 'jewelry', 'berlian', 'diamond', 'mutiara', 'pearl', 'aksesoris', 'accessories', 'kalung', 'cincin', 'gelang']
    }

    // Initialize counters
    const categoryCounts: Record<string, { count: number; totalValue: number }> = {
      'Logam Mulia': { count: 0, totalValue: 0 },
      'Kendaraan': { count: 0, totalValue: 0 },
      'Elektronik': { count: 0, totalValue: 0 },
      'Perhiasan': { count: 0, totalValue: 0 },
      'Lainnya': { count: 0, totalValue: 0 }
    }

    // Categorize each loan item
    loans.forEach(loan => {
      const itemName = loan.itemName.toLowerCase()
      let categorized = false

      // First check if the item name matches exactly with any category
      const exactCategories = ['Logam Mulia', 'Kendaraan', 'Elektronik', 'Perhiasan', 'Lainnya']
      for (const category of exactCategories) {
        if (itemName === category.toLowerCase()) {
          categoryCounts[category].count++
          categoryCounts[category].totalValue += loan.loanAmount
          categorized = true
          break
        }
      }

      // If not exactly matched, check keywords in description
      if (!categorized) {
        // Check each category keywords
        for (const [category, keywords] of Object.entries(itemCategories)) {
          if (keywords.some(keyword => itemName.includes(keyword))) {
            categoryCounts[category].count++
            categoryCounts[category].totalValue += loan.loanAmount
            categorized = true
            break
          }
        }
      }

      // If not categorized, put in "Lainnya"
      if (!categorized) {
        categoryCounts['Lainnya'].count++
        categoryCounts['Lainnya'].totalValue += loan.loanAmount
      }
    })

    // Calculate total items
    const totalItems = Object.values(categoryCounts).reduce((sum, cat) => sum + cat.count, 0)

    // Convert to percentage format
    const distribution = Object.entries(categoryCounts).map(([name, data]) => ({
      name,
      value: totalItems > 0 ? Math.round((data.count / totalItems) * 100) : 0,
      count: data.count,
      totalValue: data.totalValue,
      percentage: totalItems > 0 ? Math.round((data.count / totalItems) * 100) : 0
    }))

    // Sort by value (descending)
    distribution.sort((a, b) => b.value - a.value)

    return NextResponse.json({
      success: true,
      data: distribution,
      totalItems,
      summary: {
        totalLoans: loans.length,
        categorizedItems: totalItems,
        uncategorizedItems: loans.length - totalItems
      }
    })

  } catch (error) {
    console.error('Error fetching item distribution:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch item distribution data',
        data: [
          { name: 'Logam Mulia', value: 35, count: 0, totalValue: 0, percentage: 35 },
          { name: 'Kendaraan', value: 28, count: 0, totalValue: 0, percentage: 28 },
          { name: 'Elektronik', value: 18, count: 0, totalValue: 0, percentage: 18 },
          { name: 'Perhiasan', value: 12, count: 0, totalValue: 0, percentage: 12 },
          { name: 'Lainnya', value: 7, count: 0, totalValue: 0, percentage: 7 }
        ]
      },
      { status: 500 }
    )
  }
}