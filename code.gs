/**
 * Google Apps Script Web App – Wedding RSVP + Wishes
 *
 * Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1f0fspnaIlEYEXDUNpPaMA5bfOPp2VY8rGAkrVRdMqxs/edit
 *
 * The "RSVP" and "Wishes" sheets (with headers) are created automatically
 * the first time data arrives, or when you run setup() once from the editor.
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * Then paste the /exec URL into src/config.ts (GOOGLE_SCRIPT_URL).
 */

const SPREADSHEET_ID = "1f0fspnaIlEYEXDUNpPaMA5bfOPp2VY8rGAkrVRdMqxs";
const TIME_ZONE = "Asia/Colombo";

const SHEETS = {
  rsvp: {
    name: "RSVP",
    headers: ["Timestamp", "Name", "Phone", "Attendance", "Guests", "Invited As"],
    widths: [170, 200, 140, 120, 80, 200],
    color: "#4a5741",
  },
  wish: {
    name: "Wishes",
    headers: ["Timestamp", "Name", "Wish", "Invited As"],
    widths: [170, 200, 480, 200],
    color: "#b7563c",
  },
};

/* ---------------------------------------------------------------- */
/* Entry points                                                      */
/* ---------------------------------------------------------------- */

function doPost(e) {
  return handleRequest_(e);
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  if (!params.action) {
    return jsonResponse_({ ok: true, message: "Wedding RSVP API is running" });
  }
  return handleRequest_(e);
}

/** Run once from the Apps Script editor to create both sheets with headers. */
function setup() {
  Object.keys(SHEETS).forEach(function (key) {
    getSheet_(SHEETS[key]);
  });
}

/* ---------------------------------------------------------------- */
/* Request handling                                                  */
/* ---------------------------------------------------------------- */

function handleRequest_(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(20000);

    const params = parseParams_(e);
    const action = String(params.action || "").trim().toLowerCase();

    if (action === "rsvp") return jsonResponse_(saveRsvp_(params));
    if (action === "wish" || action === "wishes") return jsonResponse_(saveWish_(params));

    return jsonResponse_({ ok: false, message: action ? "Invalid action" : "Missing action" });
  } catch (error) {
    return jsonResponse_({
      ok: false,
      message: error && error.message ? error.message : "Unexpected error",
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignored) {}
  }
}

function saveRsvp_(params) {
  const name = clean_(params.name, 120);
  if (!name) return { ok: false, message: "Name is required" };

  const phone = clean_(params.phone, 30);
  const rawAttendance = String(params.attendance || "").trim().toLowerCase();
  let guests = parseInt(params.guests, 10);
  if (isNaN(guests) || guests < 0) guests = 1;
  if (guests > 50) guests = 50;

  const declined = rawAttendance === "declined" || rawAttendance === "no" || guests === 0;
  const attendance = declined ? "Not Attending" : "Attending";
  if (declined) guests = 0;

  const sheet = getSheet_(SHEETS.rsvp);
  sheet.appendRow([
    timestamp_(),
    name,
    phone,
    attendance,
    guests,
    clean_(params.invitedAs, 150),
  ]);

  return { ok: true, message: "RSVP saved" };
}

function saveWish_(params) {
  const name = clean_(params.name, 120);
  const message = clean_(params.message, 1000);
  if (!name || !message) return { ok: false, message: "Name and message are required" };

  const sheet = getSheet_(SHEETS.wish);
  sheet.appendRow([timestamp_(), name, message, clean_(params.invitedAs, 150)]);

  return { ok: true, message: "Wish saved" };
}

/* ---------------------------------------------------------------- */
/* Sheet helpers                                                     */
/* ---------------------------------------------------------------- */

function getSheet_(config) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(config.name);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(config.name);
  }

  ensureHeaders_(sheet, config);
  return sheet;
}

function ensureHeaders_(sheet, config) {
  const headers = config.headers;
  const firstRow =
    sheet.getLastRow() === 0
      ? []
      : sheet.getRange(1, 1, 1, headers.length).getValues()[0];

  const hasHeaders = firstRow.length > 0 && String(firstRow[0]).trim() === headers[0];
  if (hasHeaders) return;

  if (sheet.getLastRow() > 0) {
    // Existing data without headers: push it down and add the header row on top.
    sheet.insertRowBefore(1);
  }

  sheet
    .getRange(1, 1, 1, headers.length)
    .setValues([headers])
    .setFontWeight("bold")
    .setFontColor("#ffffff")
    .setBackground(config.color)
    .setHorizontalAlignment("center");

  sheet.setFrozenRows(1);

  for (let i = 0; i < config.widths.length; i++) {
    sheet.setColumnWidth(i + 1, config.widths[i]);
  }

  if (config.name === SHEETS.wish.name) {
    sheet.getRange("C:C").setWrap(true);
  }
}

/* ---------------------------------------------------------------- */
/* Utilities                                                         */
/* ---------------------------------------------------------------- */

function timestamp_() {
  return Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd HH:mm:ss");
}

/** Trim, limit length and stop values being interpreted as spreadsheet formulas. */
function clean_(value, maxLength) {
  let text = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  if (maxLength && text.length > maxLength) text = text.slice(0, maxLength);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return text;
}

function parseParams_(e) {
  const params = Object.assign({}, (e && e.parameter) || {});
  const contents = e && e.postData && e.postData.contents ? String(e.postData.contents).trim() : "";

  if (!contents) return params;

  if (contents.charAt(0) === "{") {
    try {
      return Object.assign(params, JSON.parse(contents));
    } catch (ignored) {
      return params;
    }
  }

  return Object.assign(params, parseFormEncoded_(contents));
}

function parseFormEncoded_(raw) {
  const result = {};
  const pairs = String(raw || "").split("&");

  for (let i = 0; i < pairs.length; i++) {
    if (!pairs[i]) continue;
    const parts = pairs[i].split("=");
    const key = decodeURIComponent((parts[0] || "").replace(/\+/g, " "));
    const value = decodeURIComponent((parts.slice(1).join("=") || "").replace(/\+/g, " "));
    if (key) result[key] = value;
  }

  return result;
}

function jsonResponse_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON
  );
}
