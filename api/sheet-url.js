const {
  getYearlySpreadsheets,
  setYearlySpreadsheet,
  getSpreadsheetIdForYear,
  getZonedTodayDate,
} = require("../storage");
const { hasOAuthConfig } = require("../sheet-helper");

module.exports = async (req, res) => {
  try {
    if (req.method === "GET") {
      const currentYear = getZonedTodayDate().slice(0, 4);
      let currentId = "";
      try {
        currentId = await getSpreadsheetIdForYear(currentYear, { autoCreate: true });
      } catch (err) {
        console.warn("Could not auto-create/resolve current year sheet:", err.message);
      }

      let sheets = [];
      try {
        sheets = await getYearlySpreadsheets();
      } catch {}

      // Ensure fallback if Redis is temporarily unavailable
      if (sheets.length === 0 && process.env.SPREADSHEET_ID) {
        const fallbackId = String(process.env.SPREADSHEET_ID).trim();
        currentId = currentId || fallbackId;
        sheets = [
          {
            year: "2026",
            spreadsheetId: fallbackId,
            url: `https://docs.google.com/spreadsheets/d/${fallbackId}`,
            isCurrent: currentYear === "2026",
          },
        ];
      }

      const url = currentId
        ? `https://docs.google.com/spreadsheets/d/${currentId}`
        : (sheets[0]?.url || "#");

      return res.status(200).json({
        url,
        currentYear,
        autoCreateEnabled: hasOAuthConfig(),
        sheets,
      });
    }

    if (req.method === "POST") {
      const { year, urlOrId, action } = req.body || {};
      const cleanYear = String(year || getZonedTodayDate().slice(0, 4)).trim();
      if (!/^\d{4}$/.test(cleanYear)) {
        return res.status(400).json({ error: "A valid 4-digit year is required." });
      }

      if (action === "create") {
        const createdId = await getSpreadsheetIdForYear(cleanYear, { autoCreate: true });
        const sheets = await getYearlySpreadsheets();
        return res.status(200).json({
          success: true,
          year: cleanYear,
          spreadsheetId: createdId,
          url: `https://docs.google.com/spreadsheets/d/${createdId}`,
          sheets,
          message: `Spreadsheet ready for ${cleanYear}.`,
        });
      }

      const sheets = await setYearlySpreadsheet(cleanYear, urlOrId);
      const saved = sheets.find((s) => s.year === cleanYear);
      return res.status(200).json({
        success: true,
        year: cleanYear,
        spreadsheetId: saved?.spreadsheetId || "",
        url: saved?.url || "",
        sheets,
        message: `Linked Google Sheet for ${cleanYear}.`,
      });
    }

    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    console.error("Sheet URL API error:", error);
    return res.status(500).json({ error: error.message || "Unable to manage yearly spreadsheets." });
  }
};
