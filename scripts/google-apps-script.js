/**
 * GOOGLE APPS SCRIPT CODE
 *
 * 1. Open Google Sheets
 * 2. Extensions > Apps Script
 * 3. Paste this code and Save
 * 4. Click 'Deploy' > 'New Deployment'
 * 5. Select 'Web App'
 * 6. Set 'Execute As' to 'Me'
 * 7. Set 'Who has access' to 'Anyone'
 * 8. Copy the Web App URL to ProductionForm.tsx
 */

/**
 * Added doGet to allow fetching data for Dashboard and Reports
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = ss.getActiveSheet()
    const rows = sheet.getDataRange().getValues()

    // Convert sheet data to array of objects
    const data = rows.slice(1).map((row) => ({
      date: row[0],
      productName: row[1],
      rawMaterial: row[2],
      totalPptFeed: row[3],
      totalPowerConsumption: row[4],
      tgOilConsumption: row[5],
      totalKilnOilConsumption: row[6],
      totalOilConsumption: row[7],
      totalProduction: row[8],
      timestamp: row[12],
    }))

    return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON)
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.toString() })).setMimeType(
      ContentService.MimeType.JSON,
    )
  }
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents)
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = ss.getActiveSheet()

    // Fixed Costs (Hidden in UI but saved in Sheet)
    const HR_COST = 216000
    const EMI_COST = 163500
    const ASSET_COST = 1000

    // Append to sheet
    sheet.appendRow([
      data.date,
      data.productName,
      data.rawMaterial,
      data.totalPptFeed,
      data.totalPowerConsumption,
      data.tgOilConsumption,
      data.totalKilnOilConsumption,
      data.totalOilConsumption,
      data.totalProduction,
      HR_COST,
      EMI_COST,
      ASSET_COST,
      new Date(), // Timestamp
    ])

    return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT)
  } catch (error) {
    return ContentService.createTextOutput("Error: " + error.toString()).setMimeType(ContentService.MimeType.TEXT)
  }
}

// Declare SpreadsheetApp and ContentService as they are built-in objects in Google Apps Script
var SpreadsheetApp
var ContentService
