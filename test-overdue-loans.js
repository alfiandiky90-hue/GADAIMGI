// Test script to check overdue loan functionality
// You can run this in browser console or use it for testing

async function testOverdueLoanUpdate() {
  try {
    console.log('Testing overdue loan update...')
    
    // Check current overdue loans
    const checkResponse = await fetch('/api/loans/update-overdue')
    const checkData = await checkResponse.json()
    
    console.log('Overdue loan check result:', checkData)
    
    if (checkData.overdueLoans && checkData.overdueLoans.length > 0) {
      console.log('Found overdue loans:', checkData.overdueLoans.length)
      
      // Update overdue loans
      const updateResponse = await fetch('/api/loans/update-overdue', {
        method: 'POST'
      })
      const updateData = await updateResponse.json()
      
      console.log('Update result:', updateData)
    } else {
      console.log('No overdue loans found')
    }
    
  } catch (error) {
    console.error('Test failed:', error)
  }
}

// Run test
testOverdueLoanUpdate()