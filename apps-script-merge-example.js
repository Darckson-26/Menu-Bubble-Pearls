/**
 * Shared Google Apps Script endpoint for Menu-Bubble-Pearls events.
 */

// Optional: set a fixed tab name for Menu-Bubble events.
// If empty, script falls back to second tab (index 1).
var MENU_BUBBLE_SHEET_NAME = 'MenuBubbleData';

function doPost(e) {
  var payload = parseRequestPayload(e);

  if (payload.body.source === 'menu-bubble-pearls') {
    return handleMenuBubblePearls(payload.body);
  }

  return jsonResponse({
    ok: false,
    route: 'unsupported-source',
    message: 'Expected source=menu-bubble-pearls'
  });
}

function parseRequestPayload(e) {
  var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '';
  var body = {};

  if (rawBody) {
    try {
      body = JSON.parse(rawBody);
    } catch (error) {
      body = {};
    }
  }

  return {
    body: body
  };
}

function getMenuBubbleSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetByName = MENU_BUBBLE_SHEET_NAME ? ss.getSheetByName(MENU_BUBBLE_SHEET_NAME) : null;

  if (sheetByName) {
    return sheetByName;
  }

  var sheets = ss.getSheets();
  if (sheets.length < 2) {
    throw new Error('Spreadsheet needs at least 2 tabs or a valid MENU_BUBBLE_SHEET_NAME.');
  }

  return sheets[1]; // fallback: second tab
}



/**
 * Custom function for Google Sheets cells.
 * Usage in sheet: =LETTER_FROM_CELL(A2)
 * Returns A for 1, B for 2, ..., Z for 26, AA for 27, etc.
 */
function LETTER_FROM_CELL(cellValue) {
  return numberToLetter_(cellValue);
}

function numberToLetter_(value) {
  var number = Number(value);
  if (!Number.isFinite(number) || number < 1) {
    return '';
  }

  var n = Math.floor(number);
  var result = '';
  while (n > 0) {
    var remainder = (n - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    n = Math.floor((n - 1) / 26);
  }

  return result;
}


function toUsDate_(value) {
  if (!value) {
    return '';
  }

  var date = new Date(value);
  if (isNaN(date.getTime())) {
    return '';
  }

  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'MM/dd/yyyy');
}

function handleMenuBubblePearls(data) {
  var menuSheet = getMenuBubbleSheet_();
  var option1Count = Number(data.option1Count) || '';
  var option2Count = Number(data.option2Count) || '';
  var option3Count = Number(data.option3Count) || '';

  // Columns suggestion:
  // timestamp | orderDate | source | event | cycle | step | option | option1Count | option1Letter | option2Count | option2Letter | option3Count | option3Letter | totalCount | nextCycle | batchId | requestId | clientRequestId
  menuSheet.appendRow([
    data.timestamp || new Date().toISOString(),
    data.orderDate || toUsDate_(data.timestamp) || toUsDate_(new Date().toISOString()),
    data.source || 'menu-bubble-pearls',
    data.event || '',
    data.cycle || '',
    data.step || '',
    data.option || '',
    option1Count,
    numberToLetter_(option1Count),
    option2Count,
    numberToLetter_(option2Count),
    option3Count,
    numberToLetter_(option3Count),
    data.totalCount || '',
    data.nextCycle || '',
    data.batchId || '',
    data.requestId || '',
    data.clientRequestId || ''
  ]);

  return jsonResponse({ ok: true, route: 'menu-bubble-pearls', sheet: menuSheet.getName() });
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function testDoPostMenuBubbleFlow() {
  var mockEvent = {
    postData: {
      contents: JSON.stringify({
        source: 'menu-bubble-pearls',
        timestamp: new Date().toISOString(),
        event: 'selection',
        cycle: 1,
        step: 3,
        option1Count: 2,
        option3Count: 1,
        totalCount: 3,
        batchId: 'batch-test-1',
        requestId: 'req-test-1',
        clientRequestId: 'sel-test-1'
      })
    }
  };

  Logger.log(doPost(mockEvent).getContent());
}
