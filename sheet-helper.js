const path = require("path");
const fs = require("fs");
const { google } = require("googleapis");

const TIME_ZONE = process.env.APP_TIME_ZONE || "Asia/Kolkata";

// Google Sheets Auth Setup (Service Account for day-to-day reads/writes)
const authOptions = {
  scopes: [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive",
  ],
};

let serviceAccountEmail = process.env.GOOGLE_CLIENT_EMAIL || "";
if (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
  authOptions.credentials = {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  };
} else {
  const keyFilePath = path.join(__dirname, "service_account.json");
  authOptions.keyFile = keyFilePath;
  try {
    if (fs.existsSync(keyFilePath)) {
      const saJson = JSON.parse(fs.readFileSync(keyFilePath, "utf8"));
      serviceAccountEmail = saJson.client_email || "";
    }
  } catch {}
}

const auth = new google.auth.GoogleAuth(authOptions);
const sheets = google.sheets({ version: "v4", auth });

function hasOAuthConfig() {
  return Boolean(
    process.env.GOOGLE_OAUTH_CLIENT_ID &&
      process.env.GOOGLE_OAUTH_CLIENT_SECRET &&
      process.env.GOOGLE_OAUTH_REFRESH_TOKEN
  );
}

function getOAuthClient() {
  if (!hasOAuthConfig()) {
    throw new Error(
      "OAuth credentials (GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REFRESH_TOKEN) are not configured."
    );
  }
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_OAUTH_CLIENT_ID,
    process.env.GOOGLE_OAUTH_CLIENT_SECRET
  );
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_OAUTH_REFRESH_TOKEN,
  });
  return oauth2Client;
}

/**
 * Extracts a Google Spreadsheet ID from either a full URL or raw ID.
 */
function extractSpreadsheetId(urlOrId) {
  const raw = String(urlOrId || "").trim();
  if (!raw) return "";
  const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(raw)) return raw;
  return "";
}

/**
 * Auto-creates a new yearly Google Spreadsheet using the owner's OAuth2 quota.
 * Places it inside GOOGLE_DRIVE_FOLDER_ID if configured and ensures the service account has editor access.
 */
async function createYearlySpreadsheet(year) {
  const cleanYear = String(year || "").trim();
  if (!/^\d{4}$/.test(cleanYear)) {
    throw new Error(`Invalid year for spreadsheet creation: ${cleanYear}`);
  }

  const oauthClient = getOAuthClient();
  const userDrive = google.drive({ version: "v3", auth: oauthClient });
  const folderId = String(process.env.GOOGLE_DRIVE_FOLDER_ID || "").trim();
  const title = `DailyCatchup - ${cleanYear}`;

  const fileMetadata = {
    name: title,
    mimeType: "application/vnd.google-apps.spreadsheet",
  };
  if (folderId) {
    fileMetadata.parents = [folderId];
  }

  const created = await userDrive.files.create({
    requestBody: fileMetadata,
    fields: "id,name,webViewLink",
    supportsAllDrives: true,
  });

  const spreadsheetId = created.data.id;
  if (!spreadsheetId) {
    throw new Error(`Google Drive did not return a spreadsheet ID for year ${cleanYear}.`);
  }

  // Explicitly ensure the service account has Editor permission (in case folder inheritance is absent)
  if (serviceAccountEmail) {
    try {
      await userDrive.permissions.create({
        fileId: spreadsheetId,
        sendNotificationEmail: false,
        supportsAllDrives: true,
        requestBody: {
          type: "user",
          role: "writer",
          emailAddress: serviceAccountEmail,
        },
      });
    } catch (permErr) {
      console.warn(
        `Could not explicitly share ${title} with service account (may already inherit folder access):`,
        permErr.message
      );
    }
  }

  console.log(`✅ Created yearly spreadsheet '${title}' (${spreadsheetId})`);
  return {
    spreadsheetId,
    title,
    url: created.data.webViewLink || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
  };
}

/**
 * Returns date parts normalized to the application timezone (Asia/Kolkata by default)
 */
function getZonedDate(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const monthFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    month: "short",
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(d).map(({ type, value }) => [type, value])
  );

  const year = parseInt(parts.year, 10);
  const month = parseInt(parts.month, 10) - 1; // 0-indexed
  const day = parseInt(parts.day, 10);

  const monthStr = monthFormatter.format(d); // e.g. "Oct"
  const dayPadded = String(day).padStart(2, "0");
  const monthNum = String(month + 1).padStart(2, "0");
  const shortYear = String(year).slice(-2);
  const fullYear = year;

  return {
    year,
    month,
    day,
    dayPadded,
    monthNum,
    monthStr,
    shortYear,
    fullYear,
  };
}

function getCurrentSheetName(dateInput) {
  const zoned = getZonedDate(dateInput);
  return `${zoned.monthStr}-${zoned.shortYear}`;
}

function getColumnLetter(colIndex) {
  let temp = "";
  let letter = "";
  let idx = colIndex;
  while (idx >= 0) {
    temp = idx % 26;
    letter = String.fromCharCode(temp + 65) + letter;
    idx = Math.floor(idx / 26) - 1;
  }
  return letter;
}

function getValidTodayKeys(dateInput) {
  const { day, dayPadded, monthStr, monthNum, shortYear, fullYear } = getZonedDate(dateInput);

  return [
    `${day}-${monthStr}-${shortYear}`,
    `${dayPadded}-${monthStr}-${shortYear}`,
    `${day}/${monthNum}/${fullYear}`,
    `${dayPadded}/${monthNum}/${fullYear}`,
    `${monthNum}/${dayPadded}/${fullYear}`,
    `${day}-${monthNum}-${fullYear}`,
    `${dayPadded}-${monthNum}-${fullYear}`,
  ].map(k => k.toLowerCase());
}

function generateMonthDates(dateInput) {
  const zoned = getZonedDate(dateInput);
  const daysInMonth = new Date(zoned.year, zoned.month + 1, 0).getDate();
  const dateRows = [];

  for (let day = 1; day <= daysInMonth; day++) {
    // Create Date object in UTC/local to check day of week for that specific month/year/day
    const date = new Date(zoned.year, zoned.month, day);
    const dayOfWeek = date.getDay();

    // Saturday (6) and Sunday (0) are standard weekly holidays.
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      continue;
    }

    dateRows.push([`${day}-${zoned.monthStr}-${zoned.shortYear}`]);
  }
  return dateRows;
}

function getTargetDateFromSheetName(sheetName) {
  if (typeof sheetName === "string") {
    const parts = sheetName.split("-");
    if (parts.length === 2) {
      const monthStr = parts[0].toLowerCase();
      const yr = parseInt(parts[1], 10);
      const fullYr = yr < 100 ? 2000 + yr : yr;
      const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
      const mIdx = months.indexOf(monthStr);
      if (mIdx >= 0) {
        return new Date(fullYr, mIdx, 1);
      }
    }
  }
  return new Date();
}

async function ensureSheetExists(spreadsheetId, sheetName) {
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
  const sheetExists = spreadsheet.data.sheets.some(
    (s) => s.properties.title === sheetName
  );

  if (!sheetExists) {
    console.log(`📌 Tab '${sheetName}' missing. Creating new sheet...`);

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: sheetName } } }],
      },
    });

    const { getOrderedNames } = require("./storage");
    const orderedNames = await getOrderedNames();
    const headers = ["Date", ...orderedNames, "__PowerAppsId__"];
    const targetDate = getTargetDateFromSheetName(sheetName);
    const dates = generateMonthDates(targetDate);
    const fullRows = [headers];

    dates.forEach((dateArr) => {
      fullRows.push([dateArr[0]]);
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A1`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: fullRows },
    });

    console.log(`✅ Created tab '${sheetName}' with headers in canonical order and dates.`);
  }
}

module.exports = {
  sheets,
  getZonedDate,
  getCurrentSheetName,
  getColumnLetter,
  getValidTodayKeys,
  generateMonthDates,
  ensureSheetExists,
  getTargetDateFromSheetName,
  hasOAuthConfig,
  getOAuthClient,
  extractSpreadsheetId,
  createYearlySpreadsheet,
};
