/**
 * ============================================================================
 * AUDIMENT - COMPREHENSIVE DAILY SIGNUPS GOOGLE APPS SCRIPT WEBHOOK
 * ============================================================================
 * 
 * Instructions:
 * 1. Open your Google Sheet (or create a new blank one).
 * 2. Click "Extensions" > "Apps Script" in the top menu bar.
 * 3. Delete any default code in Code.gs, and paste this entire code.
 * 4. Click "Save" (disk icon or Cmd/Ctrl + S).
 * 5. Click "Deploy" (blue button at top right) > "New deployment".
 * 6. Click the gear icon next to "Select type" and choose "Web app".
 * 7. Configure:
 *    - Description: "Audiment Signup Logger"
 *    - Execute as: "Me (<your-email>)"
 *    - Who has access: "Anyone" (Required so your Next.js server can POST without OAuth prompt)
 * 8. Click "Deploy", approve permissions if prompted.
 * 9. Copy the "Web app URL" (looks like https://script.google.com/macros/s/AKfycb.../exec).
 * 10. Paste this URL into your .env.local as:
 *     GOOGLE_SHEET_SIGNUP_WEBHOOK_URL="https://script.google.com/macros/s/AKfycb.../exec"
 * ============================================================================
 */

const SHEET_NAME = "Daily Signups";

// Exact header columns specified by requirements:
// 1. Date, 2. Full Name, 3. Email, 4. UTM Source, 5. Time (my), 6. Device, then later on other things
const HEADERS = [
  "Date",
  "Full Name",
  "Email",
  "UTM Source",
  "Time (my)",
  "Device",
  "Company Name",
  "Country Code",
  "Phone",
  "Industry",
  "City",
  "Region / State",
  "Country",
  "Operating Countries",
  "UTM Medium",
  "UTM Campaign",
  "UTM Content",
  "UTM Term",
  "Referrer",
  "Landing Page",
  "IP Address",
  "Browser",
  "OS",
  "Screen Resolution",
  "Timezone",
  "Organization ID",
  "User UID",
  "Role",
  "Account Status",
  "User Agent",
  "Created At (ISO)"
];

function doPost(e) {
  // If run manually from Apps Script editor "Run" button without an event:
  if (!e || !e.postData) {
    Logger.log("doPost called without event data. To test in the editor, run testSignup().");
    return ContentService.createTextOutput(JSON.stringify({
      status: "warning",
      message: "doPost requires an HTTP POST request. Run testSignup() in the editor to test."
    })).setMimeType(ContentService.MimeType.JSON);
  }

  const lock = LockService.getScriptLock();
  // Wait up to 30 seconds for concurrent requests
  lock.tryLock(30000);

  try {
    const rawData = e.postData.contents;
    const data = JSON.parse(rawData);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);

    // Create the tab if it doesn't exist
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME, 0);
    }

    // Initialize headers and styling if row 1 is empty
    if (sheet.getLastRow() === 0 || sheet.getRange(1, 1).getValue() === "") {
      setupSheetFormatting(sheet);
    }

    // Check if user UID already exists to prevent duplicate entries
    const uid = data.uid || data.UserUID || "";
    if (uid && sheet.getLastRow() > 1) {
      const uidColIndex = HEADERS.indexOf("User UID") + 1;
      const existingUids = sheet.getRange(2, uidColIndex, sheet.getLastRow() - 1, 1).getValues();
      for (let i = 0; i < existingUids.length; i++) {
        if (existingUids[i][0] === uid) {
          return ContentService.createTextOutput(JSON.stringify({
            status: "duplicate",
            message: "User UID already recorded in Google Sheet",
            row: i + 2
          })).setMimeType(ContentService.MimeType.JSON);
        }
      }
    }

    // Split phone into Country Code (Col H) and Phone (Col I) if not already separated
    const splitPhone = splitPhoneParts(
      data.phone || data.Phone || "",
      data.countryCode || data.CountryCode || data["Country Code"] || ""
    );

    // Map incoming JSON properties to the exact columns:
    const rowValues = [
      data.date || data.Date || "",
      data.fullName || data.name || data["Full Name"] || "",
      data.email || data.Email || "",
      data.utmSource || data.UTMSource || "direct",
      data.time || data.Time || "",
      data.device || data.Device || "",
      data.companyName || data.company || data["Company Name"] || "",
      splitPhone.countryCode,
      splitPhone.phoneNumber,
      data.industry || data.Industry || "",
      data.city || data.City || "",
      data.region || data.state || data["Region / State"] || "",
      data.country || data.Country || "IN",
      data.operatingCountries || (Array.isArray(data.countries) ? data.countries.join(", ") : data.countries) || "",
      data.utmMedium || data.UTMMedium || "",
      data.utmCampaign || data.UTMCampaign || "",
      data.utmContent || data.UTMContent || "",
      data.utmTerm || data.UTMTerm || "",
      data.referrer || data.Referrer || "",
      data.landingPage || data.LandingPage || "",
      data.ip || data.IPAddress || "",
      data.browser || data.Browser || "",
      data.os || data.OS || "",
      data.screenResolution || data.ScreenResolution || "",
      data.timezone || data.Timezone || "",
      data.organizationId || data.orgId || data["Organization ID"] || "",
      uid,
      data.role || data.Role || "ADMIN",
      data.accountStatus || data.Status || "Active",
      data.userAgent || data.UserAgent || "",
      data.rawTimestamp || data.createdAt || new Date().toISOString()
    ];

    // Insert new signup at the top (row 2, directly below the frozen header row)
    // and format Country Code (H) & Phone (I) as plain text so "+91" keeps its "+" sign.
    sheet.insertRowAfter(1);
    const newRowIndex = 2;
    const rowRange = sheet.getRange(newRowIndex, 1, 1, HEADERS.length);
    sheet.getRange(newRowIndex, 8, 1, 2).setNumberFormat("@");
    rowRange.setValues([rowValues]);

    // Reset inherited header styling from row 1 and apply clean data row styling
    rowRange.setFontFamily("Inter");
    rowRange.setFontSize(10);
    rowRange.setFontWeight("normal");
    rowRange.setFontColor("#000000");
    rowRange.setHorizontalAlignment("left");
    rowRange.setVerticalAlignment("middle");
    sheet.setRowHeight(newRowIndex, 28);

    // Subtle alternating zebra shading based on total row count so adjacent rows alternate
    if (sheet.getLastRow() % 2 === 0) {
      rowRange.setBackground("#F8FAFC");
    } else {
      rowRange.setBackground("#FFFFFF");
    }

    // Center-align key short columns: Date(1), UTM Source(4), Time(5), Country Code(8), Country(13), Role(28), Status(29)
    [1, 4, 5, 8, 13, 28, 29].forEach(function (col) {
      sheet.getRange(newRowIndex, col).setHorizontalAlignment("center");
    });

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Signup logged successfully",
      row: newRowIndex
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Health check endpoint for GET requests
 */
function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "active",
    message: "Audiment Google Sheets Webhook is active and listening for signups!",
    configuredColumns: HEADERS
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Applies header styling, frozen top row, and column formatting
 */
function setupSheetFormatting(sheet) {
  sheet.clear();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);

  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange.setBackground("#0F172A"); // Audiment Navy Slate
  headerRange.setFontColor("#FFFFFF");
  headerRange.setFontFamily("Inter");
  headerRange.setFontSize(11);
  headerRange.setFontWeight("bold");
  headerRange.setHorizontalAlignment("center");
  headerRange.setVerticalAlignment("middle");
  sheet.setRowHeight(1, 38);

  // Freeze top row so headers remain visible when scrolling
  sheet.setFrozenRows(1);

  // Set initial clean column widths
  const widths = {
    1: 110, // Date
    2: 170, // Full Name
    3: 230, // Email
    4: 130, // UTM Source
    5: 220, // Time (my)
    6: 220, // Device
    7: 180, // Company Name
    8: 115, // Country Code
    9: 150, // Phone
    10: 150, // Industry
    11: 120, // City
    12: 130, // Region / State
    13: 90,  // Country
    14: 140, // Operating Countries
    15: 120, // UTM Medium
    16: 150, // UTM Campaign
    17: 140, // UTM Content
    18: 140, // UTM Term
    19: 200, // Referrer
    20: 240, // Landing Page
    21: 130, // IP Address
    22: 110, // Browser
    23: 110, // OS
    24: 130, // Screen Resolution
    25: 130, // Timezone
    26: 180, // Organization ID
    27: 240, // User UID
    28: 100, // Role
    29: 110, // Account Status
    30: 250, // User Agent
    31: 220  // Created At (ISO)
  };

  for (const colIndex in widths) {
    sheet.setColumnWidth(parseInt(colIndex), widths[colIndex]);
  }

  // Ensure Country Code (H) and Phone (I) remain plain text
  sheet.getRange("H:I").setNumberFormat("@");
}

/**
 * Splits a combined phone string (e.g. "+91 8962630567" or "+918962630567")
 * into { countryCode, phoneNumber }.
 */
function splitPhoneParts(rawPhone, explicitCountryCode) {
  const trimmed = String(rawPhone || "").trim();
  const cleanExplicit = String(explicitCountryCode || "").trim();

  if (!trimmed) {
    return { countryCode: cleanExplicit, phoneNumber: "" };
  }

  const spaceMatch = trimmed.match(/^(\+\d{1,4})\s+(.+)$/);
  if (spaceMatch) {
    return {
      countryCode: cleanExplicit || spaceMatch[1],
      phoneNumber: spaceMatch[2].trim()
    };
  }

  const knownCodes = ["+971", "+966", "+91", "+65", "+61", "+49", "+44", "+1"];
  if (trimmed.indexOf("+") === 0) {
    for (let i = 0; i < knownCodes.length; i++) {
      if (trimmed.indexOf(knownCodes[i]) === 0) {
        return {
          countryCode: cleanExplicit || knownCodes[i],
          phoneNumber: trimmed.slice(knownCodes[i].length).trim()
        };
      }
    }
    const digitsOnly = trimmed.slice(1).replace(/\D/g, "");
    if (digitsOnly.length > 10) {
      const codeLen = digitsOnly.length - 10;
      return {
        countryCode: cleanExplicit || ("+" + digitsOnly.slice(0, codeLen)),
        phoneNumber: digitsOnly.slice(codeLen)
      };
    }
  }

  return {
    countryCode: cleanExplicit,
    phoneNumber: trimmed
  };
}

/**
 * One-time helper to migrate an existing sheet that still has combined "Phone" in Col H.
 * Run "migrateSplitPhoneColumn" from the Apps Script editor if you already have existing rows.
 */
function migrateSplitPhoneColumn() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() === 0) {
    Logger.log("Sheet not found or empty.");
    return;
  }

  const colHHeader = String(sheet.getRange(1, 8).getValue()).trim();
  if (colHHeader === "Country Code") {
    Logger.log("Already migrated: Column H is already 'Country Code'.");
    return;
  }

  // Insert new column after H (becomes new Col I), then rename H -> Country Code, I -> Phone
  sheet.insertColumnAfter(8);
  sheet.getRange(1, 8).setValue("Country Code");
  sheet.getRange(1, 9).setValue("Phone");
  sheet.getRange(1, 8).copyFormatToRange(sheet, 9, 9, 1, 1);
  sheet.setColumnWidth(8, 115);
  sheet.setColumnWidth(9, 150);

  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const existingValues = sheet.getRange(2, 8, lastRow - 1, 1).getDisplayValues();
    const countryCodes = [];
    const phoneNumbers = [];

    for (let i = 0; i < existingValues.length; i++) {
      const parsed = splitPhoneParts(existingValues[i][0], "");
      countryCodes.push([parsed.countryCode]);
      phoneNumbers.push([parsed.phoneNumber]);
    }

    sheet.getRange(2, 8, lastRow - 1, 2).setNumberFormat("@");
    sheet.getRange(2, 8, lastRow - 1, 1).setValues(countryCodes).setHorizontalAlignment("center");
    sheet.getRange(2, 9, lastRow - 1, 1).setValues(phoneNumbers).setHorizontalAlignment("left");
  }

  Logger.log("Migration complete: split Col H into Country Code (H) and Phone (I).");
}

/**
 * Manual test function you can run directly inside the Google Apps Script editor.
 * Select "testSignup" from the function dropdown and click "Run".
 */
function testSignup() {
  const mockEvent = {
    postData: {
      contents: JSON.stringify({
        date: Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd"),
        fullName: "Test Apps Script User",
        email: "test.manual@example.com",
        utmSource: "manual_test",
        time: Utilities.formatDate(new Date(), "Asia/Kolkata", "hh:mm:ss a") + " (IST / UTC+5:30)",
        device: "Desktop (macOS / Chrome)",
        companyName: "Audiment Test Org",
        countryCode: "+91",
        phone: "9876543210",
        industry: "Testing",
        city: "Mumbai",
        region: "Maharashtra",
        country: "IN",
        operatingCountries: "IN",
        utmMedium: "editor_test",
        referrer: "https://script.google.com/",
        landingPage: "/signup",
        ip: "127.0.0.1",
        browser: "Chrome",
        os: "macOS",
        screenResolution: "1920x1080",
        timezone: "Asia/Kolkata",
        organizationId: "test_org_id",
        uid: "test_uid_" + new Date().getTime(),
        role: "ADMIN",
        accountStatus: "Active",
        userAgent: "AppsScript/1.0",
        rawTimestamp: new Date().toISOString()
      })
    }
  };

  const result = doPost(mockEvent);
  Logger.log("Result: " + result.getContent());
}
