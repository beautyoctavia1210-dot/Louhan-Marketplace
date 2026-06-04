/**
 * Louhan Marketing — Google Apps Script
 * Endpoint 1: Upload file ke Drive → return link
 * Endpoint 2: Simpan data pesanan ke Spreadsheet
 */

const DRIVE_FOLDER_ID = "1Oaoa0kxRAKHLkGL5uwrU31UCOGdN-H4v";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Mode 1: Upload file ke Drive
    if (data.mode === "upload") {
      const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
      const blob = Utilities.newBlob(
        Utilities.base64Decode(data.fileBase64),
        data.fileMime,
        data.fileName
      );
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return ContentService
        .createTextOutput(JSON.stringify({ status: "success", url: file.getUrl() }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Mode 2: Simpan data ke Spreadsheet
    if (data.mode === "save") {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
      const no = sheet.getLastRow();
      sheet.appendRow([
        no,
        data.timestamp,
        data.namaPembeli,
        data.nomorTelepon,
        data.alamat,
        data.metodePengiriman,
        data.metodePembayaran,
        data.buktiTfUrl || "COD / Tidak Ada",
        data.jenisLouhan,
        data.ukuran,
        data.jumlah,
        data.budget || "-",
        data.catatan || "-",
        "", // Harga Satuan — diisi admin
        "", // Total — diisi admin
      ]);
      return ContentService
        .createTextOutput(JSON.stringify({ status: "success" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: "Mode tidak dikenal" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Test doPost dengan data dummy
function testDoPost() {
  const testUpload = {
    postData: {
      contents: JSON.stringify({
        mode: "upload",
        fileBase64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        fileMime: "image/png",
        fileName: "test.png"
      })
    }
  };
  const result = doPost(testUpload);
  Logger.log(result.getContent());
}

// Jalankan fungsi ini untuk test akses Drive
function testDrive() {
  const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  Logger.log("Folder name: " + folder.getName());
}

function setupHeader() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "No", "Timestamp", "Nama Pembeli", "Nomor Telepon",
      "Alamat", "Diambil/Dikirim", "Metode Pembayaran",
      "Link Bukti Transfer", "Jenis Louhan", "Ukuran", "Jumlah",
      "Budget Customer", "Catatan", "Harga Satuan (Admin)", "Total (Admin)"
    ]);
  }
}
