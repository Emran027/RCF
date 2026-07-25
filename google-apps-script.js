/**
 * Google Apps Script to handle POST requests from the Vercel app.
 * Paste this code in Extensions > Apps Script of your Google Sheet.
 * Then Deploy as Web App -> Execute as 'Me', Access: 'Anyone'.
 */

// Handle direct browser visits (GET requests)
function doGet(e) {
  return ContentService.createTextOutput("RD Field Force API is active and running. Please submit data through the web form.")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  try {
    // Parse the incoming JSON data
    var data = JSON.parse(e.postData.contents);
    
    var region = data.region || "";
    var srName = data.sr_name || "";
    var dbName = data.db_name || "";
    var routes = data.routes || []; // Array of routes
    
    // Open the active spreadsheet
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Try to find the sheet named "ff route plan". If not found, use the first sheet or create it
    var sheet = ss.getSheetByName("ff route plan");
    if (!sheet) {
      sheet = ss.insertSheet("ff route plan");
      // Add default headers if sheet is new
      sheet.appendRow(["Region", "SR Status", "SR Name", "DB Name", "route 1", "route 2", "route 3", "route 4", "route 5", "route 6"]);
    }
    
    // Prepare the row data
    // Format: [Region, "SR", SR Name, DB Name, route 1, route 2, ...]
    var rowData = [
      region,
      "SR", // Default SR Status
      srName,
      dbName
    ];
    
    // Add routes to the row data
    for (var i = 0; i < routes.length; i++) {
      rowData.push(routes[i]);
    }
    
    // Append the row to the sheet
    sheet.appendRow(rowData);
    
    // Return success response with CORS headers allowed
    return ContentService.createTextOutput(JSON.stringify({
      "status": "success",
      "message": "Data successfully added to Google Sheet."
    }))
    .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      "status": "error",
      "message": error.toString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
  }
}

// Handle preflight OPTIONS requests for CORS
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT);
}
